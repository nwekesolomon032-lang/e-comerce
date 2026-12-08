import React from 'react';

interface BrandMarkProps {
  tone?: 'dark' | 'light';
  brandName?: string;
  compact?: boolean;
}

export function BrandMark({
  tone = 'dark',
  brandName = 'VEYORA',
  compact = false,
}: BrandMarkProps) {
  const strokeMain = tone === 'light' ? '#F8F6F2' : '#161513';
  const accent = '#8B5E34';
  const textMain = tone === 'light' ? 'text-[#F8F6F2]' : 'text-[#161513]';
  const textSub = tone === 'light' ? 'text-[#AFA99E]' : 'text-[#8B5E34]';

  const parts = brandName.trim().split(/\s+/).filter(Boolean);
  const primaryWord = parts[0] || 'VEYORA';
  const secondaryWord = parts.slice(1).join(' ');

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={compact ? 26 : 32}
        height={compact ? 26 : 32}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer Architectural Frame */}
        <rect x="1.25" y="1.25" width="33.5" height="33.5" stroke={strokeMain} strokeWidth="1.5" />
        {/* Inner Precision Corner Accent */}
        <path d="M5.5 9V5.5H9" stroke={accent} strokeWidth="1.5" />
        <path d="M27 30.5H30.5V27" stroke={accent} strokeWidth="1.5" />
        {/* Sculpted V Geometric Monogram */}
        <path
          d="M10.5 9.5H13.9L18 21.8L22.1 9.5H25.5L19.7 26.5H16.3L10.5 9.5Z"
          fill={strokeMain}
        />
        <circle cx="26" cy="10" r="1.5" fill={accent} />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[19px] sm:text-[21px] font-semibold tracking-[0.2em] whitespace-nowrap ${textMain}`}
        >
          {primaryWord}
        </span>
        {!compact && secondaryWord && (
          <span
            className={`mt-0.5 text-[9px] font-medium uppercase tracking-[0.34em] whitespace-nowrap ${textSub}`}
          >
            {secondaryWord}
          </span>
        )}
      </span>
    </span>
  );
}
