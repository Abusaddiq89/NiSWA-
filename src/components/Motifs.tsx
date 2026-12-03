import React from 'react';

export const NupeCornerPattern: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 120 120"
    className={`pointer-events-none select-none opacity-[0.055] dark:opacity-[0.06] ${className}`}
    fill="none"
  >
    {/* Nupe-inspired interlocking diamonds & triangles */}
    <path
      d="M60 8L112 60L60 112L8 60L60 8Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M60 24L96 60L60 96L24 60L60 24Z"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M60 8V40M60 80V112M8 60H40M80 60H112"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M34 34L48 48M72 72L86 86M86 34L72 48M48 72L34 86"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <polygon points="60,46 74,60 60,74 46,60" fill="currentColor" fillOpacity="0.35" />
  </svg>
);

export const NupeSectionDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`relative flex items-center justify-center py-6 opacity-[0.06] dark:opacity-[0.075] select-none pointer-events-none ${className}`}
  >
    <svg viewBox="0 0 800 36" className="w-full max-w-4xl h-8" fill="none">
      <line x1="0" y1="18" x2="340" y2="18" stroke="currentColor" strokeWidth="1" />
      <line x1="460" y1="18" x2="800" y2="18" stroke="currentColor" strokeWidth="1" />
      {/* Interlocking geometric diamond & chevron motif */}
      <polygon points="362,18 376,6 390,18 376,30" stroke="currentColor" strokeWidth="1.4" />
      <polygon points="386,18 400,4 414,18 400,32" stroke="currentColor" strokeWidth="1.4" />
      <polygon points="410,18 424,6 438,18 424,30" stroke="currentColor" strokeWidth="1.4" />
      <polygon points="396,18 400,13 404,18 400,23" fill="currentColor" />
      {/* Flanking subtle soundwave ticks */}
      <path
        d="M312 18v-5M320 18v-9M328 18v-4M472 18v-4M480 18v-9M488 18v-5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

export const SoundwaveLine: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 320 36"
    className={`pointer-events-none select-none opacity-25 ${className}`}
    fill="none"
  >
    {[
      6, 12, 20, 14, 28, 18, 32, 22, 14, 26, 30, 18, 12, 24, 34, 20, 15, 28, 18, 12, 22, 14, 8,
    ].map((h, idx) => {
      const x = 14 + idx * 13;
      const y1 = 18 - h / 2;
      const y2 = 18 + h / 2;
      return (
        <line
          key={idx}
          x1={x}
          y1={y1}
          x2={x}
          y2={y2}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);
