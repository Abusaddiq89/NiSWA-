import React, { useMemo, useRef, useState } from 'react';
import {
  Bold,
  CornerDownLeft,
  Eye,
  Italic,
  PauseCircle,
  PenLine,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { FormattedVerse } from './FormattedVerse';

interface PoetryEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  rows?: number;
  onGetFeedback?: () => void;
  feedbackLoading?: boolean;
  feedbackButtonLabel?: string;
  onLoadSample?: () => void;
  label?: string;
  id?: string;
}

export const PoetryEditor: React.FC<PoetryEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write your lines here...\nPress Enter for manual line breaks, or use the stage cue tools above.',
  rows = 9,
  onGetFeedback,
  feedbackLoading = false,
  feedbackButtonLabel = 'Get Feedback',
  onLoadSample,
  label = 'Poetry & Stage Script Editor',
  id = 'poetry-editor-textarea',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const stats = useMemo(() => {
    const trimmed = value.trim();
    const lines = value ? value.split('\n').filter((l) => l.trim().length > 0).length : 0;
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const estSeconds = Math.round((words / 125) * 60);
    return { lines, words, estSeconds };
  }, [value]);

  const applyMarkup = (prefix: string, suffix: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${value.endsWith('\n') || !value ? '' : ' '}${prefix}${fallbackText}${suffix}`);
      return;
    }

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const inner = selected || fallbackText;
    const next = `${value.slice(0, start)}${prefix}${inner}${suffix}${value.slice(end)}`;
    onChange(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + inner.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = `${value.slice(0, start)}${snippet}${value.slice(end)}`;
    onChange(next);

    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="space-y-3">
      {/* Label + Preview Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-[var(--stage-ink)]">
          {label}
        </label>

        <div className="flex items-center gap-2">
          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="text-xs font-semibold text-[#B6770A] dark:text-[#F5B83D] hover:underline px-2 py-1"
            >
              Load Sample
            </button>
          )}

          <div className="inline-flex rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                !previewMode
                  ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                  : 'text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                previewMode
                  ? 'bg-[#F5B83D] text-[#131129] font-semibold'
                  : 'text-[var(--stage-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Stage Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Formatting & Performance Cue Toolbar */}
      {!previewMode && (
        <div
          role="toolbar"
          aria-label="Poetry performance formatting tools"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)]/70 p-1.5"
        >
          <button
            type="button"
            onClick={() => applyMarkup('**', '**', 'emphasized word')}
            title="Bold for deliberate pause or weight"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--stage-ink)] hover:bg-[#F5B83D]/15 transition-colors"
          >
            <Bold className="h-3.5 w-3.5 text-[#F5B83D]" />
            <span>Bold Hold</span>
          </button>

          <button
            type="button"
            onClick={() => applyMarkup('_', '_', 'soft whisper')}
            title="Italic for soft whisper cadence"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--stage-ink)] hover:bg-[#F5B83D]/15 transition-colors"
          >
            <Italic className="h-3.5 w-3.5 text-[#F5B83D]" />
            <span>Whisper</span>
          </button>

          <button
            type="button"
            onClick={() => applyMarkup('^^', '^^', 'rising voice')}
            title="Mark vocal surge or projection"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--stage-ink)] hover:bg-[#E4572E]/15 transition-colors"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#E4572E]" />
            <span>Vocal Surge</span>
          </button>

          <button
            type="button"
            onClick={() => insertAtCursor(' [pause 2s] ')}
            title="Insert a 2-second breath pause marker"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--stage-ink)] hover:bg-[#F5B83D]/15 transition-colors"
          >
            <PauseCircle className="h-3.5 w-3.5 text-[#F5B83D]" />
            <span>[Pause 2s]</span>
          </button>

          <button
            type="button"
            onClick={() => insertAtCursor('\n\n')}
            title="Insert stanza line break"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--stage-ink)] hover:bg-[#F5B83D]/15 transition-colors"
          >
            <CornerDownLeft className="h-3.5 w-3.5 text-[var(--stage-muted)]" />
            <span>Stanza Break</span>
          </button>
        </div>
      )}

      {/* Editor Surface or Stage Preview */}
      {!previewMode ? (
        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] p-4 text-[15px] text-[var(--stage-ink)] font-poem focus:border-[#F5B83D]"
        />
      ) : (
        <div className="min-h-[220px] rounded-xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)]/80 p-6">
          {value.trim() ? (
            <FormattedVerse text={value} className="text-center text-base text-[var(--stage-ink)]" />
          ) : (
            <p className="text-center text-sm text-[var(--stage-muted)] py-12">
              Nothing on the page yet. Switch to Write to begin drafting your verse.
            </p>
          )}
        </div>
      )}

      {/* Live Stats + Optional Get Feedback CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3 text-xs text-[var(--stage-muted)] tabular-nums">
          <span>{stats.lines} lines</span>
          <span aria-hidden="true">·</span>
          <span>{stats.words} words</span>
          <span aria-hidden="true">·</span>
          <span>~{stats.estSeconds}s stage read</span>
        </div>

        {onGetFeedback && (
          <button
            type="button"
            disabled={feedbackLoading}
            onClick={onGetFeedback}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B83D] px-5 py-2.5 text-sm font-bold text-[#131129] hover:bg-[#f7c456] disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>{feedbackLoading ? 'Listening...' : feedbackButtonLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
