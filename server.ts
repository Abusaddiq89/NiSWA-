import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC signing key for server-issued admin bearer tokens
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// First-run claimed admin PIN hash (used only when process.env.ADMIN_PIN is unset)
let claimedAdminCredential: { salt: string; hash: string } | null = null;

function hashPin(pin: string, salt: string): Buffer {
  return crypto.scryptSync(pin, salt, 64);
}

function isEnvPinConfigured(): boolean {
  return Boolean(process.env.ADMIN_PIN && process.env.ADMIN_PIN.trim().length > 0);
}

function isAdminConfigured(): boolean {
  return isEnvPinConfigured() || claimedAdminCredential !== null;
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Admin authentication endpoints
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    res.json({
      configured: isAdminConfigured(),
      envManaged: isEnvPinConfigured(),
    });
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin PIN is already configured.' });
      return;
    }
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!/^\d{4,8}$/.test(pin)) {
      res.status(400).json({ error: 'Please choose a 4 to 8 digit numeric PIN.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPin(pin, salt).toString('hex');
    claimedAdminCredential = { salt, hash };
    const token = signAdminToken();
    res.json({ token, configured: true });
  });

  app.post('/api/admin/verify', (req: Request, res: Response) => {
    if (!isAdminConfigured()) {
      res.status(400).json({ error: 'Admin PIN has not been set up yet.' });
      return;
    }
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!pin) {
      res.status(400).json({ error: 'PIN is required.' });
      return;
    }

    let valid = false;
    if (isEnvPinConfigured()) {
      const expected = process.env.ADMIN_PIN!.trim();
      const a = Buffer.from(pin, 'utf8');
      const b = Buffer.from(expected, 'utf8');
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (claimedAdminCredential) {
      const derived = hashPin(pin, claimedAdminCredential.salt);
      const expected = Buffer.from(claimedAdminCredential.hash, 'hex');
      valid = derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect Admin PIN.' });
      return;
    }
    const token = signAdminToken();
    res.json({ token });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    const authenticated = verifyAdminToken(req.headers.authorization);
    if (!authenticated) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  app.post('/api/admin/change-pin', (req: Request, res: Response) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Admin session required to change PIN.' });
      return;
    }
    if (isEnvPinConfigured()) {
      res.status(400).json({
        error: 'Admin PIN is managed via ADMIN_PIN in Settings > Secrets. Update it there.',
      });
      return;
    }
    const newPin = typeof req.body?.newPin === 'string' ? req.body.newPin.trim() : '';
    if (!/^\d{4,8}$/.test(newPin)) {
      res.status(400).json({ error: 'Please choose a 4 to 8 digit numeric PIN.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPin(newPin, salt).toString('hex');
    claimedAdminCredential = { salt, hash };
    const token = signAdminToken();
    res.json({ token, updated: true });
  });

  // Verse Coach (Gemini API)
  app.post('/api/verse-coach', async (req: Request, res: Response) => {
    const draft = typeof req.body?.draft === 'string' ? req.body.draft.trim() : '';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'English';
    const stageFocus =
      typeof req.body?.stageFocus === 'string' ? req.body.stageFocus.trim() : 'General Craft';

    if (draft.length < 20) {
      res.status(400).json({
        error: 'Please paste at least a couple of lines (20+ characters) so Verse Coach can study your craft.',
      });
      return;
    }
    if (draft.length > 6000) {
      res.status(400).json({
        error: 'Draft is too long (maximum 6,000 characters). Try coaching one section or piece at a time.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const systemInstruction = [
        'You are Verse Coach for NiSWA Stage (Nigerlites Spoken Word Artistes) in Minna, Niger State, Nigeria.',
        'Your sole purpose is to strengthen the poet’s own craft through thoughtful questions and targeted suggestions.',
        'CRITICAL RULE: You must NEVER write, rewrite, complete, extend, or offer replacement lines, rhymes, stanzas, or verses for the poem.',
        'Never include rewritten sample lines in quotes. Only ask reflective questions and suggest structural, sonic, or stage techniques.',
        'Evaluate four pillars: Imagery, Rhythm, Structure, and Stage Delivery.',
        'Respect English, Hausa, Nupe, and Nigerian Pidgin idioms naturally without flattening or translating away cultural texture.',
        'Keep each bullet concise, warm, specific to the poet’s actual lines (reference their concepts without rewriting their verse), and grounded in live spoken word performance.',
      ].join(' ');

      const prompt = [
        `Language context: ${language}`,
        `Performance focus: ${stageFocus}`,
        '',
        'Poet’s draft:',
        draft,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              craftObservation: {
                type: Type.STRING,
                description:
                  'A warm 1-2 sentence observation on the strongest spark already alive in the draft (no rewritten lines).',
              },
              imagery: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 probing questions to sharpen sensory detail and metaphor.',
                  },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 concrete suggestions without writing any verse lines.',
                  },
                },
                required: ['questions', 'suggestions'],
              },
              rhythm: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 questions about cadence, breath, internal echo, or pace.',
                  },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 suggestions on sonic flow and repetition without writing verse.',
                  },
                },
                required: ['questions', 'suggestions'],
              },
              structure: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 questions about opening hook, turn/volta, and closing landing.',
                  },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 structural suggestions without writing any lines.',
                  },
                },
                required: ['questions', 'suggestions'],
              },
              stageDelivery: {
                type: Type.OBJECT,
                properties: {
                  questions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 questions about vocal projection, silence, eye contact, or tempo shifts.',
                  },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '2 actionable stage-craft suggestions.',
                  },
                },
                required: ['questions', 'suggestions'],
              },
              breathCue: {
                type: Type.STRING,
                description: 'One reflective stage rehearsal prompt asking where a 2-second silence belongs.',
              },
            },
            required: [
              'craftObservation',
              'imagery',
              'rhythm',
              'structure',
              'stageDelivery',
              'breathCue',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Verse Coach returned an empty response. Please try again.' });
        return;
      }

      const feedback = JSON.parse(rawText);
      res.json({ feedback });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach Verse Coach right now.';
      const statusCode =
        message.includes('403') || message.includes('API_KEY')
          ? 403
          : message.includes('429')
            ? 429
            : 500;
      res.status(statusCode).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NiSWA Stage server listening on http://localhost:${PORT}`);
  });
}

startServer();
