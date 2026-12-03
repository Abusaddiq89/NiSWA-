import React, { useMemo, useState } from 'react';
import { Mic, Search } from 'lucide-react';
import { Performance } from '../types';
import { PerformanceCard } from './PerformanceCard';

interface VoiceWallViewProps {
  performances: Performance[];
  activePlayerId: string | null;
  onActivatePlayer: (id: string | null) => void;
  onClap: (id: string) => void;
  onAddComment: (performanceId: string, author: string, text: string) => void;
  onGoToChallenge: () => void;
}

const WALL_FILTERS = [
  'All',
  'Weekly Challenge',
  'Advocacy',
  'Love',
  'Society',
  'Faith',
  'Hausa',
  'Nupe',
  'English',
] as const;

export const VoiceWallView: React.FC<VoiceWallViewProps> = ({
  performances,
  activePlayerId,
  onActivatePlayer,
  onClap,
  onAddComment,
  onGoToChallenge,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<(typeof WALL_FILTERS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return performances.filter((p) => {
      const matchesFilter =
        selectedFilter === 'All' ||
        p.category === selectedFilter ||
        p.language === selectedFilter ||
        (selectedFilter === 'Weekly Challenge' && p.isWeeklyEntry);

      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.poetName.toLowerCase().includes(q) ||
        p.lga.toLowerCase().includes(q) ||
        p.poemLines.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [performances, selectedFilter, searchQuery]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
            Niger State Spoken Word Archive
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
            The Voice Wall
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[var(--stage-muted)]">
            Listen to recorded performances and printed verse across Hausa, Nupe, and English.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--stage-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search poem, poet, or LGA..."
            aria-label="Search Voice Wall"
            className="w-full min-h-[44px] rounded-xl border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] pl-10 pr-4 py-2 text-sm text-[var(--stage-ink)] placeholder:text-[var(--stage-muted)]"
          />
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter Voice Wall performances"
        className="flex items-center gap-2 overflow-x-auto pb-2"
      >
        {WALL_FILTERS.map((filter) => {
          const active = selectedFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedFilter(filter)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                  : 'border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] text-[var(--stage-muted)] hover:text-[var(--stage-ink)] hover:border-[#F5B83D]/40'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="stage-card p-10 sm:p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--stage-gold-border)] bg-[#F5B83D]/10">
            <Mic className="h-7 w-7 text-[#F5B83D]" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-[var(--stage-ink)]">
            No verses under "{selectedFilter}" yet
          </h3>
          <p className="mt-2 max-w-md mx-auto text-sm text-[var(--stage-muted)]">
            The mic is warm and open. Be the first voice from your branch to perform in this category.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedFilter('All');
                setSearchQuery('');
              }}
              className="min-h-[44px] rounded-xl border border-[var(--stage-border)] px-4 py-2 text-sm font-medium text-[var(--stage-ink)]"
            >
              Show All Voices
            </button>
            <button
              type="button"
              onClick={onGoToChallenge}
              className="min-h-[44px] rounded-xl bg-[#F5B83D] px-5 py-2 text-sm font-bold text-[#131129]"
            >
              Record a Piece
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((perf) => (
            <PerformanceCard
              key={perf.id}
              performance={perf}
              activePlayerId={activePlayerId}
              onActivatePlayer={onActivatePlayer}
              onClap={onClap}
              onAddComment={onAddComment}
            />
          ))}
        </div>
      )}
    </section>
  );
};
