import React from 'react';

interface FormattedVerseProps {
  text: string;
  className?: string;
}

/**
 * Safely parses lightweight spoken-word performance markup into React nodes:
 * - **text** -> bold pause/emphasis
 * - _text_   -> whispered/soft italic
 * - ^^text^^ -> terracotta vocal surge
 * - [pause]  -> subtle gold breath cue
 */
function renderInlineTokens(line: string, lineIdx: number): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|_[^_]+_|\^\^[^^]+\^\^|\[pause(?:\s*\d*s?)?\])/gi;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${lineIdx}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-[#B6770A] dark:text-[#F5B83D]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return (
        <em key={key} className="italic opacity-80">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('^^') && part.endsWith('^^') && part.length > 4) {
      return (
        <span
          key={key}
          className="font-semibold underline decoration-[#E4572E] decoration-2 underline-offset-4 text-[#C9431C] dark:text-[#ff9c7d]"
        >
          {part.slice(2, -2)}
        </span>
      );
    }
    if (/^\[pause(?:\s*\d*s?)?\]$/i.test(part)) {
      return (
        <span
          key={key}
          className="mx-1 inline-block font-mono text-[11px] uppercase tracking-wider text-[#B6770A] dark:text-[#F5B83D]"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const FormattedVerse: React.FC<FormattedVerseProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');
  return (
    <div className={`font-poem space-y-1 ${className}`}>
      {lines.map((line, i) =>
        line.trim() === '' ? (
          <div key={i} className="h-3" aria-hidden="true" />
        ) : (
          <p key={i}>{renderInlineTokens(line, i)}</p>
        )
      )}
    </div>
  );
};
