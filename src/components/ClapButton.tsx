import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ClapButtonProps {
  count: number;
  onClap: () => void;
  label?: string;
}

const SPARK_VECTORS = [
  { tx: '-20px', ty: '-22px' },
  { tx: '0px', ty: '-30px' },
  { tx: '21px', ty: '-22px' },
  { tx: '-26px', ty: '-4px' },
  { tx: '26px', ty: '-5px' },
  { tx: '12px', ty: '-28px' },
  { tx: '-13px', ty: '-27px' },
  { tx: '15px', ty: '14px' },
];

export const ClapButton: React.FC<ClapButtonProps> = ({ count, onClap, label = 'Clap' }) => {
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = () => {
    setBurstKey((k) => k + 1);
    onClap();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="relative inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--stage-gold-border)] bg-[var(--stage-bg)]/60 px-3.5 py-2 text-sm font-medium text-[var(--stage-ink)] transition-transform duration-150 hover:border-[#F5B83D] active:scale-95 whitespace-nowrap shrink-0"
      aria-label={`${label} (${count} claps)`}
    >
      {burstKey > 0 && (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {SPARK_VECTORS.map((vec, i) => (
            <span
              key={i}
              style={
                {
                  '--tx': vec.tx,
                  '--ty': vec.ty,
                } as React.CSSProperties
              }
              className="clap-spark absolute h-1.5 w-1.5 rounded-full bg-[#F5B83D] shadow-[0_0_6px_#F5B83D]"
            />
          ))}
        </span>
      )}
      <Sparkles className="h-4 w-4 text-[#F5B83D]" />
      <span>{label}</span>
      <span className="tabular-nums font-semibold text-[#B6770A] dark:text-[#F5B83D]">{count}</span>
    </button>
  );
};
