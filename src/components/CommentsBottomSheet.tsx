import React, { useEffect, useState } from 'react';
import { Mic, Send, X } from 'lucide-react';
import { CommentItem } from '../types';

interface CommentsBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  poemTitle: string;
  poetName: string;
  comments: CommentItem[];
  onAddComment: (author: string, text: string) => void;
}

export const CommentsBottomSheet: React.FC<CommentsBottomSheetProps> = ({
  isOpen,
  onClose,
  poemTitle,
  poetName,
  comments,
  onAddComment,
}) => {
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(author.trim() || 'Stage Listener', text.trim());
    setText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Stage comments for ${poemTitle}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)] text-[var(--stage-ink)] shadow-2xl flex flex-col max-h-[82vh]"
      >
        {/* Drag handle affordance */}
        <div className="pt-3 pb-1 flex justify-center sm:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-[var(--stage-ink)]/25" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-3 pb-4 border-b border-[var(--stage-border)]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#C9431C] dark:text-[#F5B83D]">
              Stage Notes · {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </p>
            <h3 className="font-display text-xl font-bold truncate">{poemTitle}</h3>
            <p className="text-xs text-[var(--stage-muted)]">By {poetName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments sheet"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--stage-border)] hover:border-[#F5B83D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Comments List */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-3">
          {comments.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--stage-gold-border)] bg-[#F5B83D]/10">
                <Mic className="h-5 w-5 text-[#F5B83D]" />
              </div>
              <p className="font-display text-lg font-semibold">The room is quiet</p>
              <p className="mt-1 text-xs text-[var(--stage-muted)]">
                Be the first listener to leave encouragement for {poetName}.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="rounded-2xl border border-[var(--stage-border)] bg-[var(--stage-surface-elevated)] p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--stage-muted)]">
                    <span className="font-semibold text-[var(--stage-ink)]">
                      {c.author}{' '}
                      <span className="font-normal text-[var(--stage-muted)]">{c.handle}</span>
                    </span>
                    <span>{c.createdAt}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[var(--stage-ink)]/95">{c.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sticky Bottom Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[var(--stage-border)] p-4 sm:px-6 bg-[var(--stage-surface-elevated)] rounded-b-none sm:rounded-b-3xl space-y-2.5"
        >
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name or @handle (optional)"
            aria-label="Your name"
            className="w-full rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2 text-sm text-[var(--stage-ink)]"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share what line landed with you..."
              aria-label="Write a comment"
              className="flex-1 min-h-[44px] rounded-xl border border-[var(--stage-border)] bg-[var(--stage-bg)] px-3.5 py-2 text-sm text-[var(--stage-ink)]"
            />
            <button
              type="submit"
              aria-label="Post comment"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#F5B83D] px-4 py-2 text-sm font-bold text-[#131129] hover:bg-[#f7c456] shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Post</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
