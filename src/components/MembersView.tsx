import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Share2, UserPlus, X } from 'lucide-react';
import { MemberProfile, PendingMember, PoemLanguage } from '../types';
import { NupeCornerPattern } from './Motifs';

interface MembersViewProps {
  members: MemberProfile[];
  pendingCount: number;
  onSubmitApplication: (app: PendingMember) => void;
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  pendingCount,
  onSubmitApplication,
}) => {
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [exportMember, setExportMember] = useState<MemberProfile | null>(null);
  const [exportDataUrl, setExportDataUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Join NiSWA form state
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [branchOrSchool, setBranchOrSchool] = useState('');
  const [lga, setLga] = useState('Chanchaga');
  const [primaryLanguage, setPrimaryLanguage] = useState<PoemLanguage>('English');
  const [bio, setBio] = useState('');
  const [samplePoemTitle, setSamplePoemTitle] = useState('');
  const [samplePoem, setSamplePoem] = useState('');
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // Generate high-res 1080x1350 shareable Voice Card PNG
  useEffect(() => {
    if (!exportMember) {
      setExportDataUrl(null);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;

    const drawCard = (portraitImg?: HTMLImageElement) => {
      // Deep midnight indigo background
      ctx.fillStyle = '#0B0A1F';
      ctx.fillRect(0, 0, W, H);

      // Spotlight glow behind portrait
      const glow = ctx.createRadialGradient(W / 2, 300, 30, W / 2, 300, 420);
      glow.addColorStop(0, 'rgba(245, 184, 61, 0.32)');
      glow.addColorStop(0.55, 'rgba(228, 87, 46, 0.08)');
      glow.addColorStop(1, 'rgba(11, 10, 31, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Gold outer border
      ctx.strokeStyle = 'rgba(245, 184, 61, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, W - 96, H - 96);

      // Subtle Nupe geometric diamond accents at corners
      ctx.strokeStyle = 'rgba(245, 184, 61, 0.16)';
      ctx.lineWidth = 2;
      const drawDiamond = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r);
        ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.stroke();
      };
      drawDiamond(112, 112, 36);
      drawDiamond(W - 112, 112, 36);
      drawDiamond(112, H - 112, 36);
      drawDiamond(W - 112, H - 112, 36);

      // Top brand label
      ctx.fillStyle = '#F5B83D';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NiSWA STAGE · VOICE CARD', W / 2, 122);

      // Circular portrait or monogram
      const avatarR = 135;
      const avatarY = 305;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, avatarY, avatarR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (portraitImg) {
        ctx.drawImage(portraitImg, W / 2 - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
      } else {
        ctx.fillStyle = '#19173B';
        ctx.fillRect(W / 2 - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
        const initials = exportMember.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('');
        ctx.fillStyle = '#F5B83D';
        ctx.font = '700 84px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initials, W / 2, avatarY);
      }
      ctx.restore();

      // Portrait ring
      ctx.strokeStyle = '#F5B83D';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, avatarY, avatarR + 6, 0, Math.PI * 2);
      ctx.stroke();

      // Poet name & handle
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#FFF6E5';
      ctx.font = '700 54px Georgia, serif';
      ctx.fillText(exportMember.name, W / 2, 520);

      ctx.fillStyle = '#F5B83D';
      ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${exportMember.handle} · ${exportMember.branch} · ${exportMember.lga}`,
        W / 2,
        568
      );

      // Hairline divider
      ctx.strokeStyle = 'rgba(255, 246, 229, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(180, 620);
      ctx.lineTo(W - 180, 620);
      ctx.stroke();

      // Signature Poem Title
      ctx.fillStyle = '#C8BFA8';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`“${exportMember.signaturePoemTitle}”`, W / 2, 682);

      // Signature Poem lines
      ctx.fillStyle = '#FFF6E5';
      ctx.font = 'italic 36px Georgia, serif';
      const rawLines = exportMember.signaturePoem.split('\n').slice(0, 6);
      rawLines.forEach((line, idx) => {
        ctx.fillText(line.trim(), W / 2, 765 + idx * 62);
      });

      // Footer
      ctx.fillStyle = '#E4572E';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Nigerlites Spoken Word Artistes · Minna, Niger State', W / 2, 1210);
      ctx.fillStyle = '#C8BFA8';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('@Nigerlite_NiSWA · Every voice deserves a stage.', W / 2, 1252);

      setExportDataUrl(canvas.toDataURL('image/png'));
    };

    if (exportMember.avatarUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawCard(img);
      img.onerror = () => drawCard(undefined);
      img.src = exportMember.avatarUrl;
    } else {
      drawCard(undefined);
    }
  }, [exportMember]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !samplePoem.trim()) return;
    const cleanHandle = handle.trim()
      ? handle.trim().startsWith('@')
        ? handle.trim()
        : `@${handle.trim()}`
      : `@${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

    onSubmitApplication({
      id: `pend-${Date.now()}`,
      name: name.trim(),
      handle: cleanHandle,
      branchOrSchool: branchOrSchool.trim() || 'Minna Central Circle',
      lga,
      primaryLanguage,
      bio: bio.trim() || 'Spoken word poet joining the NiSWA community.',
      samplePoemTitle: samplePoemTitle.trim() || 'First Light on the Stage',
      samplePoem: samplePoem.trim(),
      submittedAt: 'Just now',
    });

    setName('');
    setHandle('');
    setBranchOrSchool('');
    setBio('');
    setSamplePoemTitle('');
    setSamplePoem('');
    setAppliedSuccess(true);
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
            Community Roster · {members.length} Active Voices
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
            Member Voice Cards
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[var(--stage-muted)]">
            Meet our poets across Niger State or export any Voice Card to share on social media.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowJoinForm((s) => !s);
            setAppliedSuccess(false);
          }}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F5B83D] px-5 py-2.5 text-sm font-bold text-[#131129] hover:bg-[#f7c456] whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>{showJoinForm ? 'Hide Application' : 'Join NiSWA'}</span>
        </button>
      </div>

      {showJoinForm && (
        <form onSubmit={handleJoinSubmit} className="stage-card p-6 sm:p-8 space-y-5 active-gold-glow">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
                Join NiSWA Application
              </h3>
              <p className="text-sm text-[var(--stage-muted)]">
                Applications are reviewed by branch coordinators in Admin mode ({pendingCount} currently pending).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowJoinForm(false)}
              aria-label="Close application form"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--stage-border)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Stage Handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@poet_handle"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                School or Collective
              </label>
              <input
                type="text"
                value={branchOrSchool}
                onChange={(e) => setBranchOrSchool(e.target.value)}
                placeholder="e.g., Minna Central Circle"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                LGA
              </label>
              <select
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                {['Chanchaga', 'Bosso', 'Bida', 'Suleja', 'Kontagora', 'Lapai', 'Mokwa', 'Borgu'].map(
                  (l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Primary Language
              </label>
              <select
                value={primaryLanguage}
                onChange={(e) => setPrimaryLanguage(e.target.value as PoemLanguage)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="English">English</option>
                <option value="Hausa">Hausa</option>
                <option value="Nupe">Nupe</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Signature Piece Title
              </label>
              <input
                type="text"
                value={samplePoemTitle}
                onChange={(e) => setSamplePoemTitle(e.target.value)}
                placeholder="Title of your 4-line piece"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Short Poet Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about your voice and advocacy focus..."
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Signature 3–4 Line Verse *
              </label>
              <textarea
                required
                rows={3}
                value={samplePoem}
                onChange={(e) => setSamplePoem(e.target.value)}
                placeholder="Paste a short stanza that introduces your voice..."
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)] font-poem"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {appliedSuccess ? (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#B6770A] dark:text-[#F5B83D]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Application received! Coordinators can approve it inside Admin mode.</span>
              </p>
            ) : (
              <span className="text-xs text-[var(--stage-muted)]">
                Open to youth poets across all 25 LGAs in Niger State.
              </span>
            )}

            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#E4572E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#cf4c26]"
            >
              Submit Membership Form
            </button>
          </div>
        </form>
      )}

      {/* Voice Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {members.map((member) => {
          const initials = member.name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('');

          return (
            <article
              key={member.id}
              className="stage-card relative overflow-hidden p-6 flex flex-col justify-between gap-5"
            >
              <NupeCornerPattern className="absolute -bottom-3 -right-3 h-24 w-24 text-[#F5B83D]" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-4">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 rounded-2xl object-cover border border-[#F5B83D]/40 shrink-0"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#F5B83D]/40 bg-gradient-to-br from-[#1B1842] to-[#0B0A1F] font-display text-2xl font-bold text-[#F5B83D]">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-bold text-[var(--stage-ink)] truncate">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
                      {member.handle}
                    </p>
                    <p className="mt-1 text-xs text-[var(--stage-muted)]">
                      {member.branch} · {member.lga} · {member.primaryLanguage}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--stage-muted)]">{member.bio}</p>

                <div className="rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-4">
                  <p className="text-[11px] font-semibold text-[var(--stage-muted)] mb-1.5 text-center">
                    Signature Piece · {member.signaturePoemTitle}
                  </p>
                  <p className="font-poem text-center text-sm whitespace-pre-line text-[var(--stage-ink)]">
                    {member.signaturePoem}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-2 border-t border-[var(--stage-border)]">
                <span className="text-xs text-[var(--stage-muted)]">
                  Member since {member.joinedYear}
                </span>

                <button
                  type="button"
                  onClick={() => setExportMember(member)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--stage-gold-border)] px-3.5 py-2 text-xs font-semibold text-[var(--stage-ink)] hover:border-[#F5B83D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#F5B83D]" />
                  <span>Export Voice Card</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Hidden Canvas for PNG Export */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Shareable Voice Card Export Modal */}
      {exportMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Export Voice Card for ${exportMember.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="stage-card relative w-full max-w-md p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
                Shareable Voice Card
              </h3>
              <button
                type="button"
                onClick={() => setExportMember(null)}
                aria-label="Close Voice Card export"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--stage-border)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {exportDataUrl ? (
              <img
                src={exportDataUrl}
                alt={`Generated Voice Card for ${exportMember.name}`}
                className="w-full rounded-xl border border-[var(--stage-gold-border)]"
              />
            ) : (
              <div className="h-80 flex items-center justify-center text-sm text-[var(--stage-muted)]">
                Rendering Voice Card poster...
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setExportMember(null)}
                className="min-h-[44px] rounded-xl border border-[var(--stage-border)] px-4 py-2 text-sm font-medium"
              >
                Close
              </button>
              {exportDataUrl && (
                <a
                  href={exportDataUrl}
                  download={`niswa-voice-card-${exportMember.handle.replace('@', '')}.png`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B83D] px-5 py-2 text-sm font-bold text-[#131129]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PNG</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
