import React from 'react';

export const IslamicStarMark: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer Rub el Hizb rotated squares */}
    <rect
      x="14"
      y="14"
      width="36"
      height="36"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.75"
      opacity="0.9"
    />
    <rect
      x="14"
      y="14"
      width="36"
      height="36"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.75"
      transform="rotate(45 32 32)"
      opacity="0.9"
    />
    {/* Inner octagon frame */}
    <circle cx="32" cy="32" r="14" stroke="currentColor" strokeWidth="1.25" opacity="0.55" />
    {/* Minimalist open Mushaf motif */}
    <path
      d="M23 36.5C25.5 34.8 29 34.8 32 36.8C35 34.8 38.5 34.8 41 36.5V27.5C38.5 25.8 35 25.8 32 27.8C29 25.8 25.5 25.8 23 27.5V36.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M32 27.8V36.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const IslamicDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-l from-[#B88A2E]/60 to-transparent" />
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#B88A2E] shrink-0" fill="none">
      <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth="1.4" />
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        stroke="currentColor"
        strokeWidth="1.4"
        transform="rotate(45 12 12)"
      />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-r from-[#B88A2E]/60 to-transparent" />
  </div>
);

export const AyahMedallion: React.FC<{ number: number }> = ({ number }) => (
  <span className="inline-flex items-center justify-center align-middle mx-1.5 relative w-8 h-8 select-none">
    <svg viewBox="0 0 36 36" className="w-8 h-8 text-[#B88A2E] dark:text-[#D4AF59]" fill="none" aria-hidden="true">
      <rect x="7" y="7" width="22" height="22" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
      <rect
        x="7"
        y="7"
        width="22"
        height="22"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.2"
        transform="rotate(45 18 18)"
        opacity="0.65"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono font-semibold text-[#0C5E44] dark:text-[#E8C97A] tabular-nums pt-0.5">
      {number}
    </span>
  </span>
);
