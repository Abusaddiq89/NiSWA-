import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Mic, Moon, Sparkles, Sun, Trophy } from 'lucide-react';
import { HERO_STAGE_IMAGE } from '../data/seedData';
import { AppTab, CommunityEvent, MeSubView, WeeklyPrompt } from '../types';
import { NupeSectionDivider, SoundwaveLine } from './Motifs';

interface HeroSectionProps {
  weeklyPrompt: WeeklyPrompt;
  nextEvent?: CommunityEvent;
  topSchoolName: string;
  topSchoolScore: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onOpenCoach: () => void;
  onOpenMeSubView: (sub: MeSubView) => void;
}

const LIVE_WAVE_HEIGHTS = [24, 48, 32, 68, 42, 84, 56, 92, 62, 78, 46, 86, 54, 70, 38, 60, 30, 44];

export const HeroSection: React.FC<HeroSectionProps> = ({
  weeklyPrompt,
  nextEvent,
  topSchoolName,
  topSchoolScore,
  isDark,
  onToggleTheme,
  onNavigateTab,
  onOpenCoach,
  onOpenMeSubView,
}) => {
  const [imgError, setImgError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 320);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative pt-4 pb-8 sm:pt-8 sm:pb-12">
      {/* Subtle hero toolbar (theme + studio shortcuts kept out of 3-zone top bar) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-medium text-[var(--stage-muted)]">
          Minna, Niger State · <span className="text-[#C9431C] dark:text-[#F5B83D]">@Nigerlite_NiSWA</span>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCoach}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--stage-gold-border)] bg-[var(--stage-surface-elevated)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--stage-ink)] hover:border-[#F5B83D] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4 text-[#F5B83D]" />
            <span>Verse Coach</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Cream light theme' : 'Switch to Stage Night dark theme'}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--stage-ink)] hover:border-[#F5B83D] transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4 text-[#F5B83D]" /> : <Moon className="h-4 w-4 text-[#131129]" />}
            <span>{isDark ? 'Cream Day' : 'Stage Night'}</span>
          </button>
        </div>
      </div>

      {/* Split Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
          <div className="space-y-5">
            <p className="text-sm font-semibold tracking-wide text-[#C9431C] dark:text-[#F5B83D]">
              Nigerlites Spoken Word Artistes
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.06] tracking-tight text-[var(--stage-ink)]">
              Every voice deserves a stage.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--stage-muted)]">
              A nocturnal home for young poets, school chapters, and listeners across Minna, Bida, Suleja,
              and Kontagora—elevating spoken word in English, Hausa, and Nupe for community advocacy.
            </p>

            {/* Live Animated Waveform Bar */}
            <div
              aria-hidden="true"
              className="flex items-center gap-1.5 h-10 max-w-md pt-1"
            >
              {LIVE_WAVE_HEIGHTS.map((baseH, idx) => {
                const waveOffset = Math.sin((tick + idx) * 0.65) * 0.25 + 0.85;
                const scaled = Math.min(100, Math.max(18, Math.round(baseH * waveOffset)));
                return (
                  <span
                    key={idx}
                    style={{ height: `${scaled}%` }}
                    className="w-1.5 rounded-full bg-gradient-to-t from-[#E4572E] to-[#F5B83D] transition-all duration-300"
                  />
                );
              })}
              <span className="ml-3 text-xs font-medium text-[var(--stage-muted)]">
                Week {weeklyPrompt.weekNumber} Open Mic Active
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigateTab(AppTab.Challenge)}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#F5B83D] px-6 py-3 text-sm sm:text-base font-bold text-[#131129] shadow-lg shadow-[#F5B83D]/20 hover:bg-[#f8c456] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Mic className="h-5 w-5" />
              <span>Join the Challenge</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab(AppTab.Wall)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--stage-gold-border)] bg-[var(--stage-surface-elevated)] px-5 py-3 text-sm sm:text-base font-semibold text-[var(--stage-ink)] hover:border-[#F5B83D] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Voice Wall</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full overflow-hidden rounded-[20px] border border-[var(--stage-gold-border)] active-gold-glow">
          {!imgError ? (
            <img
              src={HERO_STAGE_IMAGE}
              alt="Young Nigerian spoken word poet under a warm gold spotlight on stage in Minna"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B1742] via-[#0B0A1F] to-[#2C1810] p-8 text-center">
              <Mic className="h-12 w-12 text-[#F5B83D] mb-3" />
              <p className="font-display text-xl text-[#FFF6E5]">Minna Poetry Stage</p>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A1F]/85 via-[#0B0A1F]/25 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-[#FFF6E5]">
            <div>
              <p className="text-xs text-[#F5B83D] font-semibold">Live Stage Spotlight</p>
              <p className="font-display text-lg font-semibold leading-snug">
                {weeklyPrompt.title}
              </p>
            </div>
            <SoundwaveLine className="h-6 w-24 text-[#F5B83D] shrink-0" />
          </div>
        </div>
      </div>

      {/* Full-width 3-column Stage Pulse strip below hero */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab(AppTab.Challenge)}
          className="stage-card p-5 text-left group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--stage-muted)]">
            <span>Weekly Prompt · Week {weeklyPrompt.weekNumber}</span>
            <Mic className="h-4 w-4 text-[#F5B83D]" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-[var(--stage-ink)] group-hover:text-[#B6770A] dark:group-hover:text-[#F5B83D] transition-colors">
            {weeklyPrompt.title}
          </p>
          <p className="mt-1 text-xs text-[var(--stage-muted)]">
            {weeklyPrompt.theme} · Record audio or video
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab(AppTab.Compete)}
          className="stage-card p-5 text-left group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--stage-muted)]">
            <span>Dzukogi Competition #1</span>
            <Trophy className="h-4 w-4 text-[#E4572E]" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-[var(--stage-ink)] truncate group-hover:text-[#B6770A] dark:group-hover:text-[#F5B83D] transition-colors">
            {topSchoolName}
          </p>
          <p className="mt-1 text-xs text-[var(--stage-muted)] tabular-nums">
            Leading average {topSchoolScore}/100 · View leaderboard
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenMeSubView(MeSubView.Events)}
          className="stage-card p-5 text-left group"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[var(--stage-muted)]">
            <span>Next Gathering</span>
            <Calendar className="h-4 w-4 text-[#F5B83D]" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-[var(--stage-ink)] truncate group-hover:text-[#B6770A] dark:group-hover:text-[#F5B83D] transition-colors">
            {nextEvent ? nextEvent.title : 'Minna Open Mic'}
          </p>
          <p className="mt-1 text-xs text-[var(--stage-muted)]">
            {nextEvent ? `${nextEvent.venue} · ${nextEvent.timeLabel}` : 'RSVP & Countdown'}
          </p>
        </button>
      </div>

      <NupeSectionDivider />
    </section>
  );
};
