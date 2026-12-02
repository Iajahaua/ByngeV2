import React, { useEffect, useState } from 'react';
import type { StreamingProvider } from '../types/media';

interface ProviderCardProps {
  provider: StreamingProvider;
  compact?: boolean;
}

export const BUILTIN_PROVIDER_LOGOS: Record<string, { src: string; sizeClass: string }> = {
  vidbox: {
    src: '/assets/providers/vidbox.png',
    sizeClass: 'max-h-[42%] max-w-[74%]',
  },
  bingr: {
    src: '/assets/providers/bingr.png',
    sizeClass: 'max-h-[58%] max-w-[58%]',
  },
  net77: {
    src: '/assets/providers/net77.png',
    sizeClass: 'max-h-[56%] max-w-[56%]',
  },
};

export function resolveProviderLogoSrc(
  provider: Pick<StreamingProvider, 'id' | 'url' | 'logoUrl'>
): { primary: string | null; fallback: string | null; sizeClass: string } {
  const builtIn = BUILTIN_PROVIDER_LOGOS[provider.id];

  let autoDetected: string | null = null;
  try {
    const parsed = new URL(provider.url);
    const hostname = parsed.hostname.replace(/^www\./, '');
    if (hostname) {
      autoDetected = `/api/provider-logo?domain=${encodeURIComponent(hostname)}&url=${encodeURIComponent(parsed.toString())}`;
    }
  } catch {
    autoDetected = null;
  }

  if (provider.logoUrl && provider.logoUrl.trim()) {
    return {
      primary: provider.logoUrl.trim(),
      fallback: builtIn?.src ?? autoDetected,
      sizeClass: 'max-h-[56%] max-w-[74%]',
    };
  }

  if (builtIn) {
    return {
      primary: builtIn.src,
      fallback: autoDetected,
      sizeClass: builtIn.sizeClass,
    };
  }

  return {
    primary: autoDetected,
    fallback: null,
    sizeClass: 'max-h-[56%] max-w-[72%]',
  };
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  compact = false,
}) => {
  const { primary, fallback, sizeClass } = resolveProviderLogoSrc(provider);
  const [activeSrc, setActiveSrc] = useState<string | null>(primary);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(primary);
    setImgFailed(false);
  }, [primary]);

  const handleImgError = () => {
    if (activeSrc === primary && fallback) {
      setActiveSrc(fallback);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <a
      href={provider.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${provider.name} externally (opens in a new tab)`}
      title={provider.name}
      className={`group relative aspect-[16/9] rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-b from-[#171C26]/95 to-[#10141C]/95 border border-white/[0.07] hover:border-white/[0.22] shadow-[0_12px_32px_-16px_rgba(0,0,0,0.9)] transition-all duration-300 hover:scale-[1.03] hover:from-[#1E2532] hover:to-[#141923] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45 ${
        compact ? 'p-4' : 'p-6 sm:p-7'
      }`}
    >
      {/* Subtle silver studio top sheen on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.09),transparent_68%)]"
      />

      {activeSrc && !imgFailed ? (
        <img
          src={activeSrc}
          alt={provider.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={handleImgError}
          className={`relative z-10 w-auto h-auto ${sizeClass} object-contain rounded-md select-none drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-105`}
        />
      ) : (
        <span className="relative z-10 font-display text-xl sm:text-2xl font-bold tracking-[0.1em] text-[#E2E6ED] group-hover:text-white transition-colors select-none text-center line-clamp-1 px-2">
          {provider.name}
        </span>
      )}
    </a>
  );
};
