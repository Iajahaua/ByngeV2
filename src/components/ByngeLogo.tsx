import React, { useState } from 'react';

export const BYNGE_BRAND_MARK_SRC =
  '/assets/aistudio/Glossy_Glass_Play_Ribbon_Emblem_8d273b27.png';
export const SKYE_STAR_MARK_SRC =
  '/assets/aistudio/ai-technology_18a693e3.png';

interface ByngeLogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ByngeLogo: React.FC<ByngeLogoProps> = ({
  compact = false,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const boxSize =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  return (
    <span
      className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}
    >
      <span
        className={`relative ${boxSize} rounded-2xl overflow-hidden shrink-0 border border-white/[0.16] bg-[#05070B] shadow-[0_8px_22px_rgba(0,0,0,0.75)] flex items-center justify-center`}
      >
        {!imgFailed ? (
          <>
            <img
              src={BYNGE_BRAND_MARK_SRC}
              alt="BYNGE emblem"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center scale-[1.52] brightness-105 contrast-110"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_10px_2px_rgba(5,7,11,0.92)]"
            />
          </>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path d="M7 5L19 12L7 19V5Z" fill="#F1F3F6" />
          </svg>
        )}
      </span>
      {!compact && (
        <span className="font-display text-[17px] font-bold tracking-[0.26em] bg-gradient-to-b from-[#FFFFFF] via-[#E3E7EE] to-[#9DA5B4] bg-clip-text text-transparent">
          BYNGE
        </span>
      )}
    </span>
  );
};

interface SkyeEmblemProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  alt?: string;
  className?: string;
}

export const SkyeEmblem: React.FC<SkyeEmblemProps> = ({
  size = 'md',
  alt = 'Skye AI',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'xl'
      ? 'w-14 h-14 p-3'
      : size === 'lg'
      ? 'w-12 h-12 p-2.5'
      : size === 'sm'
      ? 'w-8 h-8 p-1.5'
      : size === 'xs'
      ? 'w-6 h-6 p-1'
      : 'w-10 h-10 p-2';

  return (
    <span
      className={`relative inline-flex items-center justify-center ${dims} rounded-full overflow-hidden shrink-0 bg-gradient-to-b from-[#171C26]/95 to-[#090C12]/95 border border-white/[0.18] shadow-[0_6px_20px_rgba(0,0,0,0.75)] ${className}`}
    >
      {!imgFailed ? (
        <img
          src={SKYE_STAR_MARK_SRC}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain invert brightness-[0.95] drop-shadow-[0_0_8px_rgba(241,243,246,0.22)]"
        />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
            fill="#F1F3F6"
          />
        </svg>
      )}
    </span>
  );
};
