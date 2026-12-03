import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Compass,
  Flame,
  Home,
  Lock,
  MapPin,
  Mic,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import {
  INITIAL_BRANCHES,
  INITIAL_EVENTS,
  INITIAL_MEMBERS,
  INITIAL_PENDING_MEMBERS,
  INITIAL_PERFORMANCES,
  INITIAL_ROUNDS,
  INITIAL_SCHOOLS,
  INITIAL_SCORES,
  INITIAL_WEEKLY_PROMPT,
} from './data/seedData';
import {
  AppTab,
  BranchNode,
  CommunityEvent,
  CompetitionRound,
  CompetitionSchool,
  JudgeScoreEntry,
  MemberProfile,
  MeSubView,
  PendingMember,
  Performance,
  WeeklyPrompt,
} from './types';
import { launchStageConfetti } from './utils/confetti';
import { HeroSection } from './components/HeroSection';
import { PerformanceCard } from './components/PerformanceCard';
import { ChallengeView } from './components/ChallengeView';
import { VoiceWallView } from './components/VoiceWallView';
import { DzukogiHubView } from './components/DzukogiHubView';
import { MembersView } from './components/MembersView';
import { BranchesView } from './components/BranchesView';
import { EventsView } from './components/EventsView';
import { VerseCoachView } from './components/VerseCoachView';
import { AdminView } from './components/AdminView';

const STORAGE_KEYS = {
  theme: 'niswa_theme_v1',
  prompt: 'niswa_prompt_v1',
  performances: 'niswa_performances_v1',
  schools: 'niswa_schools_v1',
  scores: 'niswa_scores_v1',
  rounds: 'niswa_rounds_v1',
  members: 'niswa_members_v1',
  pending: 'niswa_pending_v1',
  branches: 'niswa_branches_v1',
  events: 'niswa_events_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getTopSchoolId(
  schools: CompetitionSchool[],
  scores: JudgeScoreEntry[]
): { id: string | null; name: string; score: number } {
  if (schools.length === 0) return { id: null, name: 'No schools yet', score: 0 };
  let bestId: string | null = null;
  let bestName = schools[0].schoolName;
  let bestAvg = -1;

  for (const school of schools) {
    const list = scores.filter((s) => s.schoolId === school.id);
    const avg =
      list.length > 0
        ? Math.round((list.reduce((a, b) => a + b.total, 0) / list.length) * 10) / 10
        : 0;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestId = school.id;
      bestName = school.schoolName;
    }
  }
  return { id: bestId, name: bestName, score: Math.max(0, bestAvg) };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Home);
  const [meSubView, setMeSubView] = useState<MeSubView>(MeSubView.Members);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [leaderToast, setLeaderToast] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = loadState<string>(STORAGE_KEYS.theme, 'dark');
    return saved !== 'light';
  });

  const [weeklyPrompt, setWeeklyPrompt] = useState<WeeklyPrompt>(() =>
    loadState(STORAGE_KEYS.prompt, INITIAL_WEEKLY_PROMPT)
  );
  const [performances, setPerformances] = useState<Performance[]>(() =>
    loadState(STORAGE_KEYS.performances, INITIAL_PERFORMANCES)
  );
  const [schools, setSchools] = useState<CompetitionSchool[]>(() =>
    loadState(STORAGE_KEYS.schools, INITIAL_SCHOOLS)
  );
  const [scores, setScores] = useState<JudgeScoreEntry[]>(() =>
    loadState(STORAGE_KEYS.scores, INITIAL_SCORES)
  );
  const [rounds, setRounds] = useState<CompetitionRound[]>(() =>
    loadState(STORAGE_KEYS.rounds, INITIAL_ROUNDS)
  );
  const [members, setMembers] = useState<MemberProfile[]>(() =>
    loadState(STORAGE_KEYS.members, INITIAL_MEMBERS)
  );
  const [pendingMembers, setPendingMembers] = useState<PendingMember[]>(() =>
    loadState(STORAGE_KEYS.pending, INITIAL_PENDING_MEMBERS)
  );
  const [branches] = useState<BranchNode[]>(() =>
    loadState(STORAGE_KEYS.branches, INITIAL_BRANCHES)
  );
  const [events, setEvents] = useState<CommunityEvent[]>(() =>
    loadState(STORAGE_KEYS.events, INITIAL_EVENTS)
  );

  // Cursor spotlight ref (compositor transform only)
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark ? 'dark' : 'light'));
  }, [isDark]);

  // Persist domain state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.prompt, JSON.stringify(weeklyPrompt));
      localStorage.setItem(STORAGE_KEYS.performances, JSON.stringify(performances));
      localStorage.setItem(STORAGE_KEYS.schools, JSON.stringify(schools));
      localStorage.setItem(STORAGE_KEYS.scores, JSON.stringify(scores));
      localStorage.setItem(STORAGE_KEYS.rounds, JSON.stringify(rounds));
      localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(members));
      localStorage.setItem(STORAGE_KEYS.pending, JSON.stringify(pendingMembers));
      localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    } catch {
      // Ignore quota errors if very large local audio clips were recorded
    }
  }, [weeklyPrompt, performances, schools, scores, rounds, members, pendingMembers, events]);

  // Desktop cursor-following spotlight
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !spotlightRef.current) return;
      spotlightRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const topLeader = useMemo(() => getTopSchoolId(schools, scores), [schools, scores]);
  const prevLeaderIdRef = useRef<string | null>(topLeader.id);

  // Confetti when a school hits #1
  useEffect(() => {
    if (
      prevLeaderIdRef.current &&
      topLeader.id &&
      prevLeaderIdRef.current !== topLeader.id
    ) {
      launchStageConfetti();
      setLeaderToast(`${topLeader.name} just claimed #1 on the Dzukogi Leaderboard!`);
      const t = window.setTimeout(() => setLeaderToast(null), 6000);
      prevLeaderIdRef.current = topLeader.id;
      return () => window.clearTimeout(t);
    }
    prevLeaderIdRef.current = topLeader.id;
  }, [topLeader]);

  const handleClap = (id: string) => {
    setPerformances((prev) =>
      prev.map((p) => (p.id === id ? { ...p, claps: p.claps + 1 } : p))
    );
  };

  const handleAddComment = (performanceId: string, author: string, text: string) => {
    const cleanHandle = `@${author.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    setPerformances((prev) =>
      prev.map((p) =>
        p.id === performanceId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author,
                  handle: cleanHandle,
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      )
    );
  };

  const handleSubmitPerformance = (perf: Performance) => {
    setPerformances((prev) => [perf, ...prev]);
  };

  const handleAddSchool = (school: CompetitionSchool) => {
    setSchools((prev) => [...prev, school]);
  };

  const handleAddScore = (score: JudgeScoreEntry) => {
    setScores((prev) => [score, ...prev]);
  };

  const handleApproveMember = (pendId: string) => {
    const target = pendingMembers.find((p) => p.id === pendId);
    if (!target) return;
    const approved: MemberProfile = {
      id: `mem-${Date.now()}`,
      name: target.name,
      handle: target.handle,
      role: 'NiSWA Member',
      branch: target.branchOrSchool,
      lga: target.lga,
      primaryLanguage: target.primaryLanguage,
      bio: target.bio,
      signaturePoemTitle: target.samplePoemTitle,
      signaturePoem: target.samplePoem,
      joinedYear: String(new Date().getFullYear()),
    };
    setMembers((prev) => [approved, ...prev]);
    setPendingMembers((prev) => prev.filter((p) => p.id !== pendId));
  };

  const handleDeclineMember = (pendId: string) => {
    setPendingMembers((prev) => prev.filter((p) => p.id !== pendId));
  };

  const handleToggleRsvp = (eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              userRsvped: !ev.userRsvped,
              rsvpCount: ev.userRsvped ? Math.max(0, ev.rsvpCount - 1) : ev.rsvpCount + 1,
            }
          : ev
      )
    );
  };

  const handleResetSampleData = () => {
    setWeeklyPrompt(INITIAL_WEEKLY_PROMPT);
    setPerformances(INITIAL_PERFORMANCES);
    setSchools(INITIAL_SCHOOLS);
    setScores(INITIAL_SCORES);
    setRounds(INITIAL_ROUNDS);
    setMembers(INITIAL_MEMBERS);
    setPendingMembers(INITIAL_PENDING_MEMBERS);
    setEvents(INITIAL_EVENTS);
  };

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMeSubView = (sub: MeSubView) => {
    setMeSubView(sub);
    setActiveTab(AppTab.Me);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const weeklyEntries = useMemo(
    () => performances.filter((p) => p.isWeeklyEntry),
    [performances]
  );

  const nextUpcomingEvent = useMemo(
    () =>
      [...events].sort(
        (a, b) => new Date(a.dateIso).getTime() - new Date(b.dateIso).getTime()
      )[0],
    [events]
  );

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--stage-bg)] text-[var(--stage-ink)]">
      {/* Ambient Stage Spotlight Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="spotlight-breathe absolute -top-40 left-1/2 h-[520px] w-[760px] rounded-full bg-[radial-gradient(circle,rgba(245,184,61,0.16)_0%,rgba(228,87,46,0.05)_45%,transparent_72%)] blur-2xl" />
        <div
          ref={spotlightRef}
          className="hidden lg:block absolute top-0 left-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(245,184,61,0.09)_0%,transparent_68%)] transition-transform duration-300 ease-out"
        />
      </div>

      {/* Top Bar (Strict 3-Zone Contract: Wordmark — 5 Nav Links — 1 Primary CTA) */}
      <header className="sticky top-0 z-30 border-b border-[var(--stage-border)] bg-[var(--stage-bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
          <button
            type="button"
            onClick={() => navigateTab(AppTab.Home)}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--stage-ink)] whitespace-nowrap shrink-0"
          >
            NiSWA Stage
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--stage-muted)]"
          >
            {[
              { id: AppTab.Home, label: 'Home' },
              { id: AppTab.Challenge, label: 'Challenge' },
              { id: AppTab.Wall, label: 'Voice Wall' },
              { id: AppTab.Compete, label: 'Compete' },
              { id: AppTab.Me, label: 'Community' },
            ].map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#F5B83D] text-[var(--stage-ink)] font-semibold'
                      : 'border-transparent hover:text-[var(--stage-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => navigateTab(AppTab.Challenge)}
              className="min-h-[40px] rounded-xl bg-[#F5B83D] px-4 py-2 text-xs sm:text-sm font-bold text-[#131129] hover:bg-[#f7c456] transition-colors whitespace-nowrap shrink-0"
            >
              Join Challenge
            </button>
          </div>
        </div>
      </header>

      {/* #1 Leaderboard Celebration Toast */}
      {leaderToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-2xl border border-[#F5B83D] bg-[#13112E] px-5 py-3 text-sm font-semibold text-[#FFF6E5] shadow-xl active-gold-glow"
        >
          {leaderToast}
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 pb-28 md:pb-16">
        {activeTab === AppTab.Home && (
          <div className="space-y-12">
            <HeroSection
              weeklyPrompt={weeklyPrompt}
              nextEvent={nextUpcomingEvent}
              topSchoolName={topLeader.name}
              topSchoolScore={topLeader.score}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              onNavigateTab={navigateTab}
              onOpenCoach={() => openMeSubView(MeSubView.Coach)}
              onOpenMeSubView={openMeSubView}
            />

            {/* Spotlight Featured Voices */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
                    On the Stage Tonight
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--stage-ink)]">
                    Featured Voices from Niger State
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab(AppTab.Wall)}
                  className="text-sm font-semibold text-[#B6770A] dark:text-[#F5B83D] hover:underline"
                >
                  Open Full Voice Wall
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {performances.slice(0, 2).map((perf) => (
                  <PerformanceCard
                    key={perf.id}
                    performance={perf}
                    activePlayerId={activePlayerId}
                    onActivatePlayer={setActivePlayerId}
                    onClap={handleClap}
                    onAddComment={handleAddComment}
                  />
                ))}
              </div>
            </section>

            {/* Quick Studio & Community Doors */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: 'Verse Coach',
                  desc: 'Get craft questions on imagery, rhythm, and stage delivery without losing your voice.',
                  icon: Sparkles,
                  sub: MeSubView.Coach,
                },
                {
                  title: 'Voice Cards & Join',
                  desc: 'Explore member profiles, export shareable PNG cards, or apply to join NiSWA.',
                  icon: Users,
                  sub: MeSubView.Members,
                },
                {
                  title: 'Niger State Branches',
                  desc: 'Interactive map of school, LGA, and zonal hubs from Bida to Kontagora.',
                  icon: MapPin,
                  sub: MeSubView.Branches,
                },
                {
                  title: 'Events & Workshops',
                  desc: 'RSVP for Minna open mics, advocacy slams, and rehearsal clinics.',
                  icon: Calendar,
                  sub: MeSubView.Events,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => openMeSubView(card.sub)}
                    className="stage-card p-5 text-left flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5B83D]/15 text-[#B6770A] dark:text-[#F5B83D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--stage-ink)] group-hover:text-[#B6770A] dark:group-hover:text-[#F5B83D] transition-colors">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--stage-muted)]">
                        {card.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </section>
          </div>
        )}

        {activeTab === AppTab.Challenge && (
          <ChallengeView
            weeklyPrompt={weeklyPrompt}
            entries={weeklyEntries}
            activePlayerId={activePlayerId}
            onActivatePlayer={setActivePlayerId}
            onClap={handleClap}
            onAddComment={handleAddComment}
            onSubmitPerformance={handleSubmitPerformance}
          />
        )}

        {activeTab === AppTab.Wall && (
          <VoiceWallView
            performances={performances}
            activePlayerId={activePlayerId}
            onActivatePlayer={setActivePlayerId}
            onClap={handleClap}
            onAddComment={handleAddComment}
            onGoToChallenge={() => navigateTab(AppTab.Challenge)}
          />
        )}

        {activeTab === AppTab.Compete && (
          <DzukogiHubView
            schools={schools}
            scores={scores}
            rounds={rounds}
            onAddSchool={handleAddSchool}
            onAddScore={handleAddScore}
          />
        )}

        {activeTab === AppTab.Me && (
          <div className="space-y-6">
            {/* Community / Me Sub-navigation */}
            <div
              role="tablist"
              aria-label="Community and Studio sections"
              className="flex items-center gap-2 overflow-x-auto pb-2"
            >
              {(
                [
                  { id: MeSubView.Members, label: 'Voice Cards & Join', icon: Users },
                  { id: MeSubView.Branches, label: 'Branches Map', icon: Compass },
                  { id: MeSubView.Events, label: 'Events & RSVP', icon: Calendar },
                  { id: MeSubView.Coach, label: 'Verse Coach', icon: Sparkles },
                  { id: MeSubView.Admin, label: 'Admin Mode', icon: Lock },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = meSubView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMeSubView(tab.id)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                        : 'border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {meSubView === MeSubView.Members && (
              <MembersView
                members={members}
                pendingCount={pendingMembers.length}
                onSubmitApplication={(app) => setPendingMembers((prev) => [app, ...prev])}
              />
            )}
            {meSubView === MeSubView.Branches && <BranchesView branches={branches} />}
            {meSubView === MeSubView.Events && (
              <EventsView events={events} onToggleRsvp={handleToggleRsvp} />
            )}
            {meSubView === MeSubView.Coach && <VerseCoachView />}
            {meSubView === MeSubView.Admin && (
              <AdminView
                adminToken={adminToken}
                onSetAdminToken={setAdminToken}
                weeklyPrompt={weeklyPrompt}
                onUpdatePrompt={setWeeklyPrompt}
                pendingMembers={pendingMembers}
                onApproveMember={handleApproveMember}
                onDeclineMember={handleDeclineMember}
                schools={schools}
                onAddScore={handleAddScore}
                onResetSampleData={handleResetSampleData}
              />
            )}
          </div>
        )}
      </main>

      {/* Quiet Editorial Footer (Desktop) */}
      <footer className="relative z-10 hidden md:block border-t border-[var(--stage-border)] py-6 text-xs text-[var(--stage-muted)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
          <p>
            Nigerlites Spoken Word Artistes (NiSWA) · Minna, Niger State · @Nigerlite_NiSWA
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => openMeSubView(MeSubView.Coach)}
              className="hover:text-[var(--stage-ink)]"
            >
              Verse Coach
            </button>
            <button
              type="button"
              onClick={() => openMeSubView(MeSubView.Branches)}
              className="hover:text-[var(--stage-ink)]"
            >
              Branches
            </button>
            <button
              type="button"
              onClick={() => openMeSubView(MeSubView.Admin)}
              className="hover:text-[var(--stage-ink)]"
            >
              Admin Mode
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Glass Bottom Navigation Bar (Home, Challenge, Wall, Compete, Me) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-[var(--stage-gold-border)] bg-[var(--stage-surface-elevated)]/95 backdrop-blur-lg shadow-xl px-1.5 py-1"
      >
        <div className="grid grid-cols-5 items-center">
          {(
            [
              { id: AppTab.Home, label: 'Home', icon: Home },
              { id: AppTab.Challenge, label: 'Challenge', icon: Flame },
              { id: AppTab.Wall, label: 'Wall', icon: Mic },
              { id: AppTab.Compete, label: 'Compete', icon: Trophy },
              { id: AppTab.Me, label: 'Me', icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTab(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 transition-colors ${
                  active
                    ? 'text-[#B6770A] dark:text-[#F5B83D] font-semibold'
                    : 'text-[var(--stage-muted)]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] leading-none tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
