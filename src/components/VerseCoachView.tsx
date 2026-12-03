import React, { useState } from 'react';
import { AlertCircle, BookOpenCheck, Mic } from 'lucide-react';
import { VerseCoachFeedback } from '../types';
import { PoetryEditor } from './PoetryEditor';

const SAMPLE_DRAFT = `We walk past the dry gutter on **Keteren Gwari** every morning,
counting posters that promise water before the next election.
_My sister carries two yellow jerrycans like twin bells,_ [pause 2s]
and still the tap speaks only dust.

If a city forgets the thirst of its daughters,
^^who will teach the river to return?^^`;

export const VerseCoachView: React.FC = () => {
  const [draft, setDraft] = useState('');
  const [language, setLanguage] = useState('English');
  const [stageFocus, setStageFocus] = useState('Advocacy & Urgency');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<VerseCoachFeedback | null>(null);

  const requestFeedback = async () => {
    setError(null);
    if (draft.trim().length < 20) {
      setError('Write or paste at least two lines of your draft (20+ characters) for Verse Coach.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/verse-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft, language, stageFocus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verse Coach could not process your draft.');
      }
      setFeedback(data.feedback);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Verse Coach right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-8">
      <div className="max-w-3xl space-y-2">
        <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
          Craft & Stage Rehearsal Studio
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
          Verse Coach & Poetry Editor
        </h2>
        <p className="text-sm sm:text-base text-[var(--stage-muted)] leading-relaxed">
          Shape your manual line breaks, mark performance pauses or vocal emphasis, and tap
          <span className="font-semibold text-[var(--stage-ink)]"> Get Feedback</span> for coaching
          on imagery, rhythm, structure, and delivery. Verse Coach never writes lines for you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 stage-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1">
                Language Context
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="English">English</option>
                <option value="Hausa">Hausa</option>
                <option value="Nupe">Nupe</option>
                <option value="Multilingual (English + Hausa/Nupe)">Multilingual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1">
                Stage Focus
              </label>
              <select
                value={stageFocus}
                onChange={(e) => setStageFocus(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="Advocacy & Urgency">Advocacy & Urgency</option>
                <option value="General Craft">General Craft</option>
                <option value="Intimate & Lyrical">Intimate & Lyrical</option>
                <option value="Dzukogi Competition (3-Min)">Dzukogi Competition</option>
              </select>
            </div>
          </div>

          <PoetryEditor
            id="verse-coach-editor"
            label="Your Poem Draft"
            value={draft}
            onChange={setDraft}
            rows={10}
            onLoadSample={() => setDraft(SAMPLE_DRAFT)}
            onGetFeedback={requestFeedback}
            feedbackLoading={loading}
            feedbackButtonLabel="Get Feedback"
          />

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E4572E]/40 bg-[#E4572E]/10 p-3 text-xs text-[#E4572E] dark:text-[#ffb49e]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-4">
          {!feedback && !loading && (
            <div className="stage-card p-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--stage-gold-border)] bg-[#F5B83D]/10">
                <Mic className="h-7 w-7 text-[#F5B83D]" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[var(--stage-ink)]">
                Ready for rehearsal notes
              </h3>
              <p className="mt-2 max-w-md mx-auto text-sm text-[var(--stage-muted)]">
                Draft your piece with line breaks and pause cues on the left, then click Get Feedback
                to receive guidance on rhythm, imagery, and stage presence.
              </p>
            </div>
          )}

          {loading && (
            <div className="stage-card p-8 space-y-4 animate-pulse">
              <div className="h-5 w-44 rounded bg-[var(--stage-ink)]/10" />
              <div className="h-4 w-full rounded bg-[var(--stage-ink)]/10" />
              <div className="h-4 w-5/6 rounded bg-[var(--stage-ink)]/10" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                <div className="h-32 rounded-xl bg-[var(--stage-ink)]/10" />
                <div className="h-32 rounded-xl bg-[var(--stage-ink)]/10" />
              </div>
            </div>
          )}

          {feedback && !loading && (
            <div className="space-y-4">
              <div className="stage-card p-5 sm:p-6 active-gold-glow">
                <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D] mb-1.5">
                  First Impression from the Stage
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--stage-ink)]">
                  {feedback.craftObservation}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    { key: 'imagery', title: 'Imagery' },
                    { key: 'rhythm', title: 'Rhythm & Cadence' },
                    { key: 'structure', title: 'Structure & Arc' },
                    { key: 'stageDelivery', title: 'Stage Delivery' },
                  ] as const
                ).map((pillar) => {
                  const section = feedback[pillar.key];
                  return (
                    <article key={pillar.key} className="stage-card p-5 space-y-3">
                      <h3 className="font-display text-lg font-bold text-[var(--stage-ink)]">
                        {pillar.title}
                      </h3>
                      <div>
                        <p className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D] mb-1">
                          Questions to Ask Yourself
                        </p>
                        <ul className="space-y-1.5 text-sm text-[var(--stage-ink)]/90">
                          {section.questions.map((q, idx) => (
                            <li key={idx}>• {q}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-[var(--stage-border)]">
                        <p className="text-xs font-semibold text-[var(--stage-muted)] mb-1">
                          Craft Suggestions
                        </p>
                        <ul className="space-y-1.5 text-sm text-[var(--stage-muted)]">
                          {section.suggestions.map((s, idx) => (
                            <li key={idx}>— {s}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="stage-card p-5 flex items-start gap-3">
                <BookOpenCheck className="h-5 w-5 text-[#F5B83D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
                    Breath & Silence Rehearsal Cue
                  </p>
                  <p className="mt-1 text-sm text-[var(--stage-ink)]">{feedback.breathCue}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
