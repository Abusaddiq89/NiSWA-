import React, { useState } from 'react';
import { BookOpen, MessageSquare, X } from 'lucide-react';
import { Performance } from '../types';
import { ClapButton } from './ClapButton';
import { CommentsBottomSheet } from './CommentsBottomSheet';
import { FormattedVerse } from './FormattedVerse';
import { NupeCornerPattern } from './Motifs';
import { WaveformPlayer } from './WaveformPlayer';

interface PerformanceCardProps {
  performance: Performance;
  activePlayerId: string | null;
  onActivatePlayer: (id: string | null) => void;
  onClap: (id: string) => void;
  onAddComment: (performanceId: string, author: string, text: string) => void;
}

export const PerformanceCard: React.FC<PerformanceCardProps> = ({
  performance,
  activePlayerId,
  onActivatePlayer,
  onClap,
  onAddComment,
}) => {
  const [showCommentsSheet, setShowCommentsSheet] = useState(false);
  const [showFullPoemModal, setShowFullPoemModal] = useState(false);

  const lines = performance.poemLines.split('\n');
  const isLongPoem = lines.length > 5;
  const previewLines = isLongPoem ? lines.slice(0, 5).join('\n') : performance.poemLines;

  return (
    <>
      <article className="stage-card relative overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-5">
        <NupeCornerPattern className="absolute -top-3 -right-3 h-24 w-24 text-[#F5B83D]" />

        <div className="relative z-10 space-y-4">
          {/* Clean unboxed metadata (zero-pill rule) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--stage-muted)]">
            <span className="text-[#C9431C] dark:text-[#F5B83D] font-semibold">
              {performance.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{performance.language}</span>
            <span aria-hidden="true">·</span>
            <span>{performance.lga}</span>
            <span aria-hidden="true">·</span>
            <span>{performance.createdAt}</span>
          </div>

          <div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[var(--stage-ink)]">
              {performance.title}
            </h3>
            <p className="mt-1 text-sm text-[var(--stage-muted)]">
              <span className="font-semibold text-[var(--stage-ink)]">{performance.poetName}</span>{' '}
              <span>{performance.poetHandle}</span> · <span>{performance.branchOrSchool}</span>
            </p>
          </div>

          {/* Printed-page verse excerpt */}
          <div className="py-3 px-2 sm:px-4 border-y border-[var(--stage-border)]">
            <FormattedVerse
              text={previewLines}
              className="text-center text-[15px] sm:text-base text-[var(--stage-ink)]/95"
            />
            {isLongPoem && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => setShowFullPoemModal(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D] hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read Full Printed Verse</span>
                </button>
              </div>
            )}
          </div>

          <WaveformPlayer
            id={performance.id}
            peaks={performance.waveformPeaks}
            durationSec={performance.durationSec}
            synthSeed={performance.synthSeed}
            audioDataUrl={performance.audioDataUrl}
            videoDataUrl={performance.videoDataUrl}
            activePlayerId={activePlayerId}
            onActivate={onActivatePlayer}
            title={performance.title}
          />
        </div>

        {/* Social Interaction Bar: Clap with Gold Sparks + Comments Bottom Sheet Trigger */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <ClapButton count={performance.claps} onClap={() => onClap(performance.id)} />

          <button
            type="button"
            onClick={() => setShowCommentsSheet(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--stage-border)] px-3.5 py-2 text-sm font-medium text-[var(--stage-ink)] hover:border-[#F5B83D]/50 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="h-4 w-4 text-[var(--stage-muted)]" />
            <span>Comments</span>
            <span className="tabular-nums text-[var(--stage-muted)]">
              ({performance.comments.length})
            </span>
          </button>
        </div>
      </article>

      <CommentsBottomSheet
        isOpen={showCommentsSheet}
        onClose={() => setShowCommentsSheet(false)}
        poemTitle={performance.title}
        poetName={performance.poetName}
        comments={performance.comments}
        onAddComment={(author, text) => onAddComment(performance.id, author, text)}
      />

      {showFullPoemModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`poem-title-${performance.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="stage-card relative w-full max-w-xl max-h-[85vh] overflow-y-auto p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setShowFullPoemModal(false)}
              aria-label="Close printed poem"
              className="absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--stage-border)] text-[var(--stage-ink)] hover:border-[#F5B83D]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-xs font-medium text-[var(--stage-muted)] mb-2">
              {performance.category} · {performance.language} · {performance.lga}
            </div>
            <h3
              id={`poem-title-${performance.id}`}
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--stage-ink)] pr-10"
            >
              {performance.title}
            </h3>
            <p className="mt-1 text-sm text-[var(--stage-muted)]">
              By {performance.poetName} ({performance.poetHandle}) · {performance.branchOrSchool}
            </p>

            <div className="my-6 py-6 border-y border-[var(--stage-border)]">
              <FormattedVerse
                text={performance.poemLines}
                className="text-center text-base sm:text-lg text-[var(--stage-ink)]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowFullPoemModal(false)}
                className="min-h-[44px] rounded-xl bg-[#F5B83D] px-5 py-2.5 text-sm font-semibold text-[#131129]"
              >
                Return to Stage
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
