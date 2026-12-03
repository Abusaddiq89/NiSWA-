import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, PlusCircle, Trophy } from 'lucide-react';
import { DZUKOGI_TROPHY_IMAGE } from '../data/seedData';
import {
  CompetitionRound,
  CompetitionSchool,
  JudgeScoreEntry,
  NigerZone,
} from '../types';

interface DzukogiHubViewProps {
  schools: CompetitionSchool[];
  scores: JudgeScoreEntry[];
  rounds: CompetitionRound[];
  onAddSchool: (school: CompetitionSchool) => void;
  onAddScore: (score: JudgeScoreEntry) => void;
}

type HubSubTab = 'leaderboard' | 'rounds' | 'scoring' | 'register';
type GroupMode = 'school' | 'lga' | 'zone';

export const DzukogiHubView: React.FC<DzukogiHubViewProps> = ({
  schools,
  scores,
  rounds,
  onAddSchool,
  onAddScore,
}) => {
  const [subTab, setSubTab] = useState<HubSubTab>('leaderboard');
  const [groupMode, setGroupMode] = useState<GroupMode>('school');
  const [zoneFilter, setZoneFilter] = useState<'All' | NigerZone>('All');
  const [imgError, setImgError] = useState(false);

  // Judge Scoring state
  const [judgeSchoolId, setJudgeSchoolId] = useState(schools[0]?.id ?? '');
  const [judgeRound, setJudgeRound] = useState<'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale'>('Semi-Finals');
  const [judgeName, setJudgeName] = useState('Dr. M. Aliyu');
  const [voice, setVoice] = useState(22);
  const [content, setContent] = useState(22);
  const [delivery, setDelivery] = useState(22);
  const [originality, setOriginality] = useState(22);
  const [judgeNote, setJudgeNote] = useState('');
  const [scoreSavedMsg, setScoreSavedMsg] = useState<string | null>(null);

  // School Registration state
  const [regName, setRegName] = useState('');
  const [regLga, setRegLga] = useState('Chanchaga');
  const [regZone, setRegZone] = useState<NigerZone>('Zone B (East)');
  const [regCoordinator, setRegCoordinator] = useState('');
  const [regPoets, setRegPoets] = useState('');
  const [regCategory, setRegCategory] = useState<'Senior Secondary' | 'Tertiary & Youth'>('Senior Secondary');
  const [regSuccess, setRegSuccess] = useState(false);

  const schoolLeaderboard = useMemo(() => {
    const filteredSchools =
      zoneFilter === 'All' ? schools : schools.filter((s) => s.zone === zoneFilter);

    return filteredSchools
      .map((school) => {
        const schoolScores = scores.filter((sc) => sc.schoolId === school.id);
        const count = schoolScores.length;
        const avgTotal =
          count > 0
            ? Math.round((schoolScores.reduce((acc, s) => acc + s.total, 0) / count) * 10) / 10
            : 0;
        const avgVoice =
          count > 0
            ? Math.round((schoolScores.reduce((acc, s) => acc + s.voice, 0) / count) * 10) / 10
            : 0;
        const avgContent =
          count > 0
            ? Math.round((schoolScores.reduce((acc, s) => acc + s.content, 0) / count) * 10) / 10
            : 0;
        const avgDelivery =
          count > 0
            ? Math.round((schoolScores.reduce((acc, s) => acc + s.delivery, 0) / count) * 10) / 10
            : 0;
        const avgOriginality =
          count > 0
            ? Math.round((schoolScores.reduce((acc, s) => acc + s.originality, 0) / count) * 10) / 10
            : 0;

        return {
          school,
          count,
          avgTotal,
          avgVoice,
          avgContent,
          avgDelivery,
          avgOriginality,
        };
      })
      .sort((a, b) => b.avgTotal - a.avgTotal);
  }, [schools, scores, zoneFilter]);

  const lgaLeaderboard = useMemo(() => {
    const map = new Map<string, { lga: string; zone: NigerZone; totals: number[]; schoolsCount: number }>();
    for (const row of schoolLeaderboard) {
      const existing = map.get(row.school.lga) ?? {
        lga: row.school.lga,
        zone: row.school.zone,
        totals: [],
        schoolsCount: 0,
      };
      existing.schoolsCount += 1;
      if (row.count > 0) existing.totals.push(row.avgTotal);
      map.set(row.school.lga, existing);
    }
    return Array.from(map.values())
      .map((entry) => ({
        lga: entry.lga,
        zone: entry.zone,
        schoolsCount: entry.schoolsCount,
        avgTotal:
          entry.totals.length > 0
            ? Math.round((entry.totals.reduce((a, b) => a + b, 0) / entry.totals.length) * 10) / 10
            : 0,
      }))
      .sort((a, b) => b.avgTotal - a.avgTotal);
  }, [schoolLeaderboard]);

  const zoneLeaderboard = useMemo(() => {
    const map = new Map<NigerZone, { zone: NigerZone; totals: number[]; schoolsCount: number }>();
    for (const row of schoolLeaderboard) {
      const existing = map.get(row.school.zone) ?? {
        zone: row.school.zone,
        totals: [],
        schoolsCount: 0,
      };
      existing.schoolsCount += 1;
      if (row.count > 0) existing.totals.push(row.avgTotal);
      map.set(row.school.zone, existing);
    }
    return Array.from(map.values())
      .map((entry) => ({
        zone: entry.zone,
        schoolsCount: entry.schoolsCount,
        avgTotal:
          entry.totals.length > 0
            ? Math.round((entry.totals.reduce((a, b) => a + b, 0) / entry.totals.length) * 10) / 10
            : 0,
      }))
      .sort((a, b) => b.avgTotal - a.avgTotal);
  }, [schoolLeaderboard]);

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = judgeSchoolId || schools[0]?.id;
    if (!targetId) return;
    const total = voice + content + delivery + originality;
    const newEntry: JudgeScoreEntry = {
      id: `sc-${Date.now()}`,
      schoolId: targetId,
      round: judgeRound,
      judgeName: judgeName.trim() || 'Guest Adjudicator',
      voice,
      content,
      delivery,
      originality,
      total,
      note: judgeNote.trim() || 'Recorded at adjudicators’ desk.',
      createdAt: 'Just now',
    };
    onAddScore(newEntry);
    const schoolLabel = schools.find((s) => s.id === targetId)?.schoolName ?? 'School';
    setScoreSavedMsg(`Recorded ${total}/100 for ${schoolLabel}.`);
    setJudgeNote('');
  };

  const handleSchoolRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regCoordinator.trim()) return;
    const newSchool: CompetitionSchool = {
      id: `sch-${Date.now()}`,
      schoolName: regName.trim(),
      lga: regLga,
      zone: regZone,
      coordinator: regCoordinator.trim(),
      leadPoets: regPoets
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean),
      category: regCategory,
      roundReached: 'Zonal Qualifiers',
    };
    onAddSchool(newSchool);
    setRegName('');
    setRegCoordinator('');
    setRegPoets('');
    setRegSuccess(true);
  };

  const totalScorePreview = voice + content + delivery + originality;

  return (
    <section className="space-y-8">
      {/* Banner */}
      <div className="stage-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
              Niger State Inter-School & Youth Championship
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
              Dzukogi Competition Hub
            </h2>
            <p className="text-sm sm:text-base text-[var(--stage-muted)] leading-relaxed">
              Celebrating young spoken word voices across Niger State’s three zones—scored live on
              Voice, Content, Delivery, and Originality.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {(
              [
                { id: 'leaderboard', label: 'Live Leaderboard', icon: Trophy },
                { id: 'rounds', label: 'Rounds & Schedule', icon: Award },
                { id: 'scoring', label: "Judges' Scoring", icon: ClipboardCheck },
                { id: 'register', label: 'Register School', icon: PlusCircle },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSubTab(tab.id);
                    setScoreSavedMsg(null);
                    setRegSuccess(false);
                  }}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                      : 'border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 text-[var(--stage-ink)] hover:border-[#F5B83D]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full">
          {!imgError ? (
            <img
              src={DZUKOGI_TROPHY_IMAGE}
              alt="Brass stage microphone and poetry notebook under warm spotlight"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#13112E] p-8">
              <Trophy className="h-12 w-12 text-[#F5B83D]" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A1F]/80 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-[#FFF6E5]">
            <p className="text-xs text-[#F5B83D] font-semibold">Current #1 School</p>
            <p className="font-display text-xl font-bold truncate">
              {schoolLeaderboard[0]?.school.schoolName ?? 'Awaiting Scores'}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-view 1: Live Leaderboard */}
      {subTab === 'leaderboard' && (
        <div className="stage-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="inline-flex rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] p-1">
              {(
                [
                  { id: 'school', label: 'By School' },
                  { id: 'lga', label: 'By LGA' },
                  { id: 'zone', label: 'By Zone' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setGroupMode(mode.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    groupMode === mode.id
                      ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                      : 'text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['All', 'Zone A (South)', 'Zone B (East)', 'Zone C (North)'] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    zoneFilter === z
                      ? 'bg-[#E4572E] text-white font-semibold'
                      : 'border border-[var(--stage-border)] text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
                  }`}
                >
                  {z === 'All' ? 'All Zones' : z}
                </button>
              ))}
            </div>
          </div>

          {groupMode === 'school' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--stage-border)] text-xs text-[var(--stage-muted)]">
                    <th className="py-3 pr-3 font-medium">Rank</th>
                    <th className="py-3 px-3 font-medium">School / Collective</th>
                    <th className="py-3 px-3 font-medium">LGA · Zone</th>
                    <th className="py-3 px-3 font-medium text-right">Voice</th>
                    <th className="py-3 px-3 font-medium text-right">Content</th>
                    <th className="py-3 px-3 font-medium text-right">Delivery</th>
                    <th className="py-3 px-3 font-medium text-right">Orig.</th>
                    <th className="py-3 pl-3 font-medium text-right">Avg /100</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--stage-border)] text-sm">
                  {schoolLeaderboard.map((row, idx) => {
                    const isFirst = idx === 0 && row.avgTotal > 0;
                    return (
                      <tr
                        key={row.school.id}
                        className={isFirst ? 'bg-[#F5B83D]/10' : ''}
                      >
                        <td className="py-3.5 pr-3 tabular-nums font-bold">
                          <span className={isFirst ? 'text-[#B6770A] dark:text-[#F5B83D]' : ''}>
                            #{idx + 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-[var(--stage-ink)]">
                            {row.school.schoolName}
                          </div>
                          <div className="text-xs text-[var(--stage-muted)]">
                            {row.school.category} · {row.school.roundReached}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-xs text-[var(--stage-muted)]">
                          {row.school.lga} · {row.school.zone}
                        </td>
                        <td className="py-3.5 px-3 text-right tabular-nums">{row.avgVoice}</td>
                        <td className="py-3.5 px-3 text-right tabular-nums">{row.avgContent}</td>
                        <td className="py-3.5 px-3 text-right tabular-nums">{row.avgDelivery}</td>
                        <td className="py-3.5 px-3 text-right tabular-nums">{row.avgOriginality}</td>
                        <td className="py-3.5 pl-3 text-right tabular-nums font-bold text-[#B6770A] dark:text-[#F5B83D]">
                          {row.count > 0 ? row.avgTotal : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {groupMode === 'lga' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lgaLeaderboard.map((item, idx) => (
                <div
                  key={item.lga}
                  className={`rounded-2xl border p-4 ${
                    idx === 0
                      ? 'border-[#F5B83D] bg-[#F5B83D]/10'
                      : 'border-[var(--stage-border)] bg-[var(--stage-bg)]/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[var(--stage-muted)]">
                    <span className="tabular-nums font-bold text-[#B6770A] dark:text-[#F5B83D]">
                      Rank #{idx + 1}
                    </span>
                    <span>{item.zone}</span>
                  </div>
                  <h4 className="mt-2 font-display text-xl font-bold text-[var(--stage-ink)]">
                    {item.lga} LGA
                  </h4>
                  <div className="mt-2 flex items-baseline justify-between text-sm">
                    <span className="text-[var(--stage-muted)] tabular-nums">
                      {item.schoolsCount} {item.schoolsCount === 1 ? 'school' : 'schools'}
                    </span>
                    <span className="font-bold tabular-nums text-[var(--stage-ink)]">
                      {item.avgTotal > 0 ? `${item.avgTotal}/100` : 'Unscored'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {groupMode === 'zone' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {zoneLeaderboard.map((item, idx) => (
                <div
                  key={item.zone}
                  className={`rounded-2xl border p-5 ${
                    idx === 0
                      ? 'border-[#F5B83D] bg-[#F5B83D]/10'
                      : 'border-[var(--stage-border)] bg-[var(--stage-bg)]/60'
                  }`}
                >
                  <p className="text-xs font-bold text-[#B6770A] dark:text-[#F5B83D] tabular-nums">
                    Zone Standing #{idx + 1}
                  </p>
                  <h4 className="mt-2 font-display text-2xl font-bold text-[var(--stage-ink)]">
                    {item.zone}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--stage-muted)] tabular-nums">
                    {item.schoolsCount} registered teams
                  </p>
                  <p className="mt-3 font-display text-3xl font-bold tabular-nums text-[var(--stage-ink)]">
                    {item.avgTotal > 0 ? `${item.avgTotal}` : '—'}
                    <span className="text-sm font-normal text-[var(--stage-muted)]"> /100 avg</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-view 2: Rounds & Schedule */}
      {subTab === 'rounds' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {rounds.map((rnd, idx) => (
            <article key={rnd.id} className="stage-card p-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="tabular-nums text-[var(--stage-muted)]">0{idx + 1}. Stage Round</span>
                <span
                  className={
                    rnd.status === 'Live Now'
                      ? 'font-bold text-[#E4572E] dark:text-[#F5B83D]'
                      : 'text-[var(--stage-muted)]'
                  }
                >
                  {rnd.status}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">{rnd.name}</h3>
              <p className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D]">
                {rnd.dateLabel} · {rnd.venue}
              </p>
              <p className="text-sm leading-relaxed text-[var(--stage-muted)]">{rnd.summary}</p>
            </article>
          ))}
        </div>
      )}

      {/* Sub-view 3: Judges' Scoring Screen */}
      {subTab === 'scoring' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleScoreSubmit} className="lg:col-span-7 stage-card p-6 space-y-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
                Adjudicator’s Scoring Sheet
              </h3>
              <p className="text-sm text-[var(--stage-muted)]">
                Score each criterion out of 25 points. Submitting immediately updates the live leaderboard.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                  School / Collective
                </label>
                <select
                  value={judgeSchoolId}
                  onChange={(e) => setJudgeSchoolId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.schoolName} ({s.lga})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                  Round
                </label>
                <select
                  value={judgeRound}
                  onChange={(e) =>
                    setJudgeRound(
                      e.target.value as 'Zonal Qualifiers' | 'Semi-Finals' | 'Grand Finale'
                    )
                  }
                  className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
                >
                  <option value="Zonal Qualifiers">Zonal Qualifiers</option>
                  <option value="Semi-Finals">Semi-Finals</option>
                  <option value="Grand Finale">Grand Finale</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Judge Name
              </label>
              <input
                type="text"
                value={judgeName}
                onChange={(e) => setJudgeName(e.target.value)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {[
                { label: 'Voice & Projection', val: voice, set: setVoice },
                { label: 'Content & Depth', val: content, set: setContent },
                { label: 'Stage Delivery', val: delivery, set: setDelivery },
                { label: 'Originality', val: originality, set: setOriginality },
              ].map((crit) => (
                <div
                  key={crit.label}
                  className="rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-3.5"
                >
                  <div className="flex items-center justify-between text-sm font-medium mb-2">
                    <span>{crit.label}</span>
                    <span className="tabular-nums font-bold text-[#B6770A] dark:text-[#F5B83D]">
                      {crit.val}/25
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    value={crit.val}
                    onChange={(e) => crit.set(Number(e.target.value))}
                    aria-label={crit.label}
                    className="w-full accent-[#F5B83D]"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Judge Feedback Note
              </label>
              <input
                type="text"
                value={judgeNote}
                onChange={(e) => setJudgeNote(e.target.value)}
                placeholder="Brief note on cadence, imagery, or stage presence..."
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div>
                <span className="text-xs text-[var(--stage-muted)]">Calculated Total</span>
                <p className="font-display text-3xl font-bold tabular-nums text-[#B6770A] dark:text-[#F5B83D]">
                  {totalScorePreview}
                  <span className="text-sm font-normal text-[var(--stage-muted)]"> /100</span>
                </p>
              </div>

              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-[#F5B83D] px-6 py-2.5 text-sm font-bold text-[#131129] hover:bg-[#f7c456]"
              >
                Record Judge Score
              </button>
            </div>

            {scoreSavedMsg && (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#B6770A] dark:text-[#F5B83D]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{scoreSavedMsg}</span>
              </p>
            )}
          </form>

          <div className="lg:col-span-5 stage-card p-6 space-y-4">
            <h4 className="font-display text-xl font-bold text-[var(--stage-ink)]">
              Recent Score Sheets
            </h4>
            <ul className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {scores.slice(0, 8).map((sc) => {
                const school = schools.find((s) => s.id === sc.schoolId);
                return (
                  <li
                    key={sc.id}
                    className="rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/60 p-3.5 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--stage-ink)] truncate">
                        {school?.schoolName ?? 'Registered School'}
                      </span>
                      <span className="tabular-nums font-bold text-[#B6770A] dark:text-[#F5B83D] shrink-0">
                        {sc.total}/100
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--stage-muted)]">
                      {sc.round} · Judge: {sc.judgeName} · {sc.createdAt}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--stage-ink)]/90">{sc.note}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Sub-view 4: School Registration */}
      {subTab === 'register' && (
        <form onSubmit={handleSchoolRegister} className="stage-card p-6 sm:p-8 max-w-3xl space-y-5">
          <div>
            <h3 className="font-display text-2xl font-bold text-[var(--stage-ink)]">
              Register a School or Youth Chapter
            </h3>
            <p className="text-sm text-[var(--stage-muted)]">
              Enter your secondary school or tertiary collective into the Dzukogi Spoken Word Championship.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                School or Chapter Name *
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="e.g., Zarumai Model School Minna"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Category
              </label>
              <select
                value={regCategory}
                onChange={(e) =>
                  setRegCategory(e.target.value as 'Senior Secondary' | 'Tertiary & Youth')
                }
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="Senior Secondary">Senior Secondary</option>
                <option value="Tertiary & Youth">Tertiary & Youth</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                LGA
              </label>
              <select
                value={regLga}
                onChange={(e) => setRegLga(e.target.value)}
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
                Senatorial Zone
              </label>
              <select
                value={regZone}
                onChange={(e) => setRegZone(e.target.value as NigerZone)}
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              >
                <option value="Zone A (South)">Zone A (South)</option>
                <option value="Zone B (East)">Zone B (East)</option>
                <option value="Zone C (North)">Zone C (North)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Teacher / Coach Coordinator *
              </label>
              <input
                type="text"
                required
                value={regCoordinator}
                onChange={(e) => setRegCoordinator(e.target.value)}
                placeholder="Coordinator full name"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--stage-muted)] mb-1.5">
                Lead Poets (comma-separated)
              </label>
              <input
                type="text"
                value={regPoets}
                onChange={(e) => setRegPoets(e.target.value)}
                placeholder="e.g., Musa Jiya, Zainab Bala"
                className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2.5 text-sm text-[var(--stage-ink)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {regSuccess ? (
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#B6770A] dark:text-[#F5B83D]">
                <CheckCircle2 className="h-4 w-4" />
                <span>School registered! They now appear in the leaderboard and scoring roster.</span>
              </p>
            ) : (
              <span className="text-xs text-[var(--stage-muted)]">
                Open to all Niger State schools and youth circles.
              </span>
            )}

            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#F5B83D] px-6 py-2.5 text-sm font-bold text-[#131129]"
            >
              Complete Registration
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
