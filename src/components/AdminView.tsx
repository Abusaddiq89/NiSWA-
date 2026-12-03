import React, { useEffect, useState } from 'react';
import { Check, Lock, ShieldCheck, Trash2, Trophy, Unlock } from 'lucide-react';
import {
  CompetitionSchool,
  JudgeScoreEntry,
  PendingMember,
  PoemCategory,
  WeeklyPrompt,
} from '../types';

interface AdminViewProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  weeklyPrompt: WeeklyPrompt;
  onUpdatePrompt: (prompt: WeeklyPrompt) => void;
  pendingMembers: PendingMember[];
  onApproveMember: (id: string) => void;
  onDeclineMember: (id: string) => void;
  schools: CompetitionSchool[];
  onAddScore: (score: JudgeScoreEntry) => void;
  onResetSampleData: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  adminToken,
  onSetAdminToken,
  weeklyPrompt,
  onUpdatePrompt,
  pendingMembers,
  onApproveMember,
  onDeclineMember,
  schools,
  onAddScore,
  onResetSampleData,
}) => {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [envManaged, setEnvManaged] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Change PIN state (when unlocked)
  const [newPin, setNewPin] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState<string | null>(null);
  const [pinChangeErr, setPinChangeErr] = useState<string | null>(null);

  // Weekly prompt editor state
  const [weekNumber, setWeekNumber] = useState(weeklyPrompt.weekNumber + 1);
  const [promptTitle, setPromptTitle] = useState(weeklyPrompt.title);
  const [promptTheme, setPromptTheme] = useState<PoemCategory>(weeklyPrompt.theme);
  const [promptText, setPromptText] = useState(weeklyPrompt.promptText);
  const [daysOpen, setDaysOpen] = useState(7);
  const [promptSaved, setPromptSaved] = useState(false);

  // Quick score entry state
  const [scoreSchoolId, setScoreSchoolId] = useState(schools[0]?.id ?? '');
  const [scoreRound, setScoreRound] = useState<'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale'>('Grand Finale');
  const [voice, setVoice] = useState(23);
  const [content, setContent] = useState(23);
  const [delivery, setDelivery] = useState(23);
  const [originality, setOriginality] = useState(23);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => {
        setConfigured(Boolean(d.configured));
        setEnvManaged(Boolean(d.envManaged));
      })
      .catch(() => setConfigured(false));
  }, []);

  const handleClaimOrVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const endpoint = configured ? '/api/admin/verify' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setConfigured(true);
      onSetAdminToken(data.token);
      setPinInput('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to verify Admin PIN.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePublishPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptTitle.trim() || !promptText.trim()) return;
    onUpdatePrompt({
      id: `week-${weekNumber}`,
      weekNumber,
      title: promptTitle.trim(),
      theme: promptTheme,
      promptText: promptText.trim(),
      guidelines: weeklyPrompt.guidelines,
      deadlineIso: new Date(Date.now() + daysOpen * 86_400_000).toISOString(),
    });
    setPromptSaved(true);
  };

  const handleAdminScore = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = scoreSchoolId || schools[0]?.id;
    if (!targetId) return;
    const total = voice + content + delivery + originality;
    onAddScore({
      id: `sc-${Date.now()}`,
      schoolId: targetId,
      round: scoreRound,
      judgeName: 'NiSWA Admin Desk',
      voice,
      content,
      delivery,
      originality,
      total,
      note: 'Verified official score entry.',
      createdAt: 'Just now',
    });
    setScoreSaved(true);
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeMsg(null);
    setPinChangeErr(null);
    try {
      const res = await fetch('/api/admin/change-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not update Admin PIN.');
      }
      if (data.token) onSetAdminToken(data.token);
      setNewPin('');
      setPinChangeMsg('Admin PIN updated for this server session.');
    } catch (err: unknown) {
      setPinChangeErr(err instanceof Error ? err.message : 'Unable to update Admin PIN.');
    }
  };

  if (!adminToken) {
    return (
      <section className="max-w-md mx-auto py-6">
        <form onSubmit={handleClaimOrVerify} className="stage-card p-6 sm:p-8 space-y-5 active-gold-glow">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5B83D]/15 text-[#F5B83D]">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
                {configured === false ? 'Set Up Admin PIN' : 'NiSWA Admin Mode'}
              </h2>
              <p className="text-xs text-[var(--stage-muted)]">
                {configured === false
                  ? 'Choose a 4–8 digit PIN to protect weekly prompts, approvals, and scoring.'
                  : 'Enter your 4–8 digit coordinator PIN to unlock stage controls.'}
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="admin-pin-input" className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
              {configured === false ? 'Create Coordinator PIN (4–8 digits)' : 'Admin PIN'}
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{4,8}"
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-4 py-3 text-center text-lg tracking-[0.35em] text-[var(--stage-ink)] tabular-nums"
            />
          </div>

          {authError && (
            <p className="text-xs font-medium text-[#E4572E] dark:text-[#ffb49e]">{authError}</p>
          )}

          <button
            type="submit"
            disabled={authBusy || configured === null}
            className="w-full min-h-[48px] rounded-xl bg-[#F5B83D] px-5 py-3 text-sm font-bold text-[#131129] hover:bg-[#f7c456] disabled:opacity-60"
          >
            {authBusy
              ? 'Verifying...'
              : configured === false
                ? 'Save PIN & Unlock'
                : 'Unlock Admin Desk'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D] inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            <span>Coordinator Desk Unlocked</span>
          </p>
          <h2 className="font-display text-3xl font-bold text-[var(--stage-ink)]">
            Admin Controls
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetSampleData}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--stage-border)] px-3.5 py-2 text-xs font-medium text-[var(--stage-muted)] hover:text-[var(--stage-ink)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Reset Sample Data</span>
          </button>
          <button
            type="button"
            onClick={() => onSetAdminToken(null)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#E4572E] px-4 py-2 text-xs font-semibold text-white"
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>Lock Admin</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Post Weekly Challenge */}
        <form onSubmit={handlePublishPrompt} className="stage-card p-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
            1. Post New Weekly Challenge
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--stage-muted)] mb-1">Week #</label>
              <input
                type="number"
                min={1}
                value={weekNumber}
                onChange={(e) => setWeekNumber(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--stage-muted)] mb-1">Theme</label>
              <select
                value={promptTheme}
                onChange={(e) => setPromptTheme(e.target.value as PoemCategory)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm"
              >
                <option value="Advocacy">Advocacy</option>
                <option value="Society">Society</option>
                <option value="Love">Love</option>
                <option value="Faith">Faith</option>
                <option value="Weekly Challenge">Weekly Challenge</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[var(--stage-muted)] mb-1">Prompt Title</label>
              <input
                type="text"
                value={promptTitle}
                onChange={(e) => setPromptTitle(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--stage-muted)] mb-1">Days Open</label>
              <input
                type="number"
                min={1}
                max={30}
                value={daysOpen}
                onChange={(e) => setDaysOpen(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--stage-muted)] mb-1">Prompt Brief</label>
            <textarea
              rows={3}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center justify-between">
            {promptSaved ? (
              <span className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D]">
                Week {weekNumber} prompt published!
              </span>
            ) : (
              <span className="text-xs text-[var(--stage-muted)]">Updates Challenge tab live</span>
            )}
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#F5B83D] px-5 py-2 text-sm font-bold text-[#131129]"
            >
              Publish Prompt
            </button>
          </div>
        </form>

        {/* 2. Enter Official Dzukogi Score */}
        <form onSubmit={handleAdminScore} className="stage-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
              2. Enter Dzukogi Score
            </h3>
            <Trophy className="h-5 w-5 text-[#F5B83D]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--stage-muted)] mb-1">School</label>
              <select
                value={scoreSchoolId}
                onChange={(e) => setScoreSchoolId(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.schoolName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--stage-muted)] mb-1">Round</label>
              <select
                value={scoreRound}
                onChange={(e) =>
                  setScoreRound(
                    e.target.value as 'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale'
                  )
                }
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm"
              >
                <option value="Zonal Qualifiers">Zonal Qualifiers</option>
                <option value="Semi-Finals">Semi-Finals</option>
                <option value="Grand Finale">Grand Finale</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Voice', val: voice, set: setVoice },
              { label: 'Content', val: content, set: setContent },
              { label: 'Delivery', val: delivery, set: setDelivery },
              { label: 'Originality', val: originality, set: setOriginality },
            ].map((item) => (
              <div key={item.label}>
                <label className="block text-xs text-[var(--stage-muted)] mb-1">
                  {item.label} (/25)
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={item.val}
                  onChange={(e) =>
                    item.set(Math.min(25, Math.max(0, Number(e.target.value))))
                  }
                  className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold tabular-nums">
              Total: <span className="text-[#B6770A] dark:text-[#F5B83D]">{voice + content + delivery + originality}/100</span>
            </span>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#F5B83D] px-5 py-2 text-sm font-bold text-[#131129]"
            >
              Submit Score
            </button>
          </div>
          {scoreSaved && (
            <p className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D]">
              Score recorded on live leaderboard.
            </p>
          )}
        </form>
      </div>

      {/* 3. Pending Member Applications */}
      <div className="stage-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
            3. Pending Member Applications
          </h3>
          <span className="text-xs text-[var(--stage-muted)] tabular-nums">
            {pendingMembers.length} awaiting review
          </span>
        </div>

        {pendingMembers.length === 0 ? (
          <p className="text-sm text-[var(--stage-muted)] py-4">
            All membership applications have been reviewed.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingMembers.map((pend) => (
              <div
                key={pend.id}
                className="rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-lg font-bold text-[var(--stage-ink)]">
                      {pend.name}
                    </h4>
                    <p className="text-xs text-[var(--stage-muted)]">
                      {pend.handle} · {pend.branchOrSchool} · {pend.lga} · {pend.primaryLanguage}
                    </p>
                  </div>
                  <span className="text-xs text-[var(--stage-muted)]">{pend.submittedAt}</span>
                </div>

                <p className="text-xs text-[var(--stage-muted)]">{pend.bio}</p>

                <div className="rounded-xl border border-[var(--stage-border)] p-3">
                  <p className="text-[11px] font-semibold text-[var(--stage-muted)] mb-1">
                    Sample: {pend.samplePoemTitle}
                  </p>
                  <p className="font-poem text-xs whitespace-pre-line">{pend.samplePoem}</p>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onDeclineMember(pend.id)}
                    className="min-h-[40px] rounded-xl border border-[var(--stage-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--stage-muted)] hover:text-[#E4572E]"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveMember(pend.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F5B83D] px-4 py-1.5 text-xs font-bold text-[#131129]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve Voice Card</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Coordinator PIN Settings */}
      <div className="stage-card p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
          4. Coordinator PIN
        </h3>
        {envManaged ? (
          <p className="text-sm text-[var(--stage-muted)]">
            Your Admin PIN is currently managed via the <span className="font-semibold text-[var(--stage-ink)]">ADMIN_PIN</span> secret in{' '}
            <span className="font-semibold text-[var(--stage-ink)]">Settings &gt; Secrets</span>. Update it there to change the passcode.
          </p>
        ) : (
          <form onSubmit={handleChangePin} className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-md">
            <div className="flex-1">
              <label htmlFor="new-admin-pin" className="block text-xs text-[var(--stage-muted)] mb-1">
                New Coordinator PIN (4–8 digits)
              </label>
              <input
                id="new-admin-pin"
                type="password"
                inputMode="numeric"
                pattern="\d{4,8}"
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="••••"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm tracking-[0.25em] tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#F5B83D] px-5 py-2 text-sm font-bold text-[#131129]"
            >
              Update PIN
            </button>
          </form>
        )}
        {pinChangeMsg && (
          <p className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D]">{pinChangeMsg}</p>
        )}
        {pinChangeErr && (
          <p className="text-xs font-medium text-[#E4572E] dark:text-[#ffb49e]">{pinChangeErr}</p>
        )}
      </div>
    </section>
  );
};
