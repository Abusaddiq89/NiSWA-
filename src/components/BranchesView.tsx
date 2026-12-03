import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import { BranchNode } from '../types';

interface BranchesViewProps {
  branches: BranchNode[];
}

export const BranchesView: React.FC<BranchesViewProps> = ({ branches }) => {
  const [typeFilter, setTypeFilter] = useState<'All' | 'School' | 'LGA' | 'Zonal'>('All');
  const [selectedId, setSelectedId] = useState<string>(branches[0]?.id ?? '');

  const visibleBranches = useMemo(
    () => (typeFilter === 'All' ? branches : branches.filter((b) => b.type === typeFilter)),
    [branches, typeFilter]
  );

  const selectedBranch =
    visibleBranches.find((b) => b.id === selectedId) ?? visibleBranches[0] ?? branches[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
            Across Niger State
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--stage-ink)]">
            Branches & School Chapters
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[var(--stage-muted)]">
            Select a pin on the Niger State map or filter by School, LGA, and Zonal hubs.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] p-1">
          {(['All', 'Zonal', 'LGA', 'School'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === t
                  ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                  : 'text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Stylized Interactive Niger State Map */}
        <div className="lg:col-span-7 stage-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[var(--stage-muted)] mb-3">
            <span>Niger State Spoken Word Network</span>
            <span>Zones A · B · C</span>
          </div>

          <div className="relative w-full aspect-[4/3] rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/80 overflow-hidden">
            <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Interactive map of NiSWA branches across Niger State">
              {/* Subtle Niger State silhouette */}
              <path
                d="M12,35 L25,22 L45,18 L68,26 L84,48 L82,72 L64,86 L42,84 L22,68 L10,50 Z"
                fill="currentColor"
                className="text-[#F5B83D]/[0.07]"
                stroke="currentColor"
                strokeWidth="0.6"
                strokeDasharray="1.5 1.5"
              />

              {/* River Niger & Kaduna River arcs */}
              <path
                d="M10,54 Q30,62 48,76 T78,86"
                fill="none"
                stroke="#F5B83D"
                strokeOpacity="0.28"
                strokeWidth="0.9"
              />
              <path
                d="M68,28 Q56,46 52,64"
                fill="none"
                stroke="#E4572E"
                strokeOpacity="0.25"
                strokeWidth="0.7"
              />

              {/* Zone labels */}
              <text x="30" y="21" fontSize="3.2" fill="currentColor" className="opacity-45 font-sans">
                ZONE C · NORTH
              </text>
              <text x="66" y="45" fontSize="3.2" fill="currentColor" className="opacity-45 font-sans">
                ZONE B · EAST
              </text>
              <text x="45" y="90" fontSize="3.2" fill="currentColor" className="opacity-45 font-sans">
                ZONE A · SOUTH
              </text>
            </svg>

            {/* Interactive HTML pin buttons overlaid on SVG coordinates for accessible >=44px touch targets */}
            {visibleBranches.map((branch) => {
              const isSelected = selectedBranch?.id === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setSelectedId(branch.id)}
                  style={{ left: `${branch.mapX}%`, top: `${branch.mapY}%` }}
                  aria-label={`Select ${branch.name} in ${branch.lga}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus-visible:outline-none`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform ${
                      isSelected
                        ? 'scale-110 border-[#FFF6E5] bg-[#F5B83D] text-[#131129] shadow-lg shadow-[#F5B83D]/50'
                        : 'border-[#F5B83D]/70 bg-[#13112E] text-[#F5B83D] hover:scale-110'
                    }`}
                  >
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span
                    className={`mt-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#F5B83D] text-[#131129]'
                        : 'bg-[#0B0A1F]/80 text-[#FFF6E5]'
                    }`}
                  >
                    {branch.lga}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedBranch && (
            <div className="mt-4 rounded-2xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
                  {selectedBranch.type} Branch · {selectedBranch.zone}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--stage-ink)]">
                  {selectedBranch.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--stage-muted)]">
                  {selectedBranch.venue} · Coordinator: {selectedBranch.coordinator}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-xs font-semibold text-[var(--stage-ink)]">
                  {selectedBranch.meetingSchedule}
                </p>
                <p className="text-xs text-[var(--stage-muted)] tabular-nums">
                  {selectedBranch.memberCount} poets active
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Branch Directory List */}
        <div className="lg:col-span-5 space-y-3">
          {visibleBranches.map((branch) => {
            const isSelected = selectedBranch?.id === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => setSelectedId(branch.id)}
                className={`w-full text-left stage-card p-4 transition-all ${
                  isSelected ? 'active-gold-glow border-[#F5B83D]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--stage-muted)]">
                  <span className="font-semibold text-[#C9431C] dark:text-[#F5B83D]">
                    {branch.type} · {branch.lga}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="h-3.5 w-3.5" />
                    <span>{branch.memberCount}</span>
                  </span>
                </div>
                <h4 className="mt-1 font-display text-lg font-bold text-[var(--stage-ink)]">
                  {branch.name}
                </h4>
                <p className="mt-1 text-xs text-[var(--stage-muted)] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#F5B83D]" />
                  <span>{branch.meetingSchedule}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{branch.venue}</span>
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
