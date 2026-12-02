import React from 'react';
import { Bookmark, Check, Compass } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface EditorialSpotlightBannerProps {
  item: MediaItem | null;
  eyebrow?: string;
  onExplore: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye?: (item: MediaItem) => void;
}

export const EditorialSpotlightBanner: React.FC<EditorialSpotlightBannerProps> = ({
  item,
  eyebrow = 'Editors’ Spotlight',
  onExplore,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
}) => {
  if (!item) return null;
  const saved = isSaved(item);

  return (
    <section
      aria-label={`${eyebrow}: ${item.title}`}
      className="relative w-full rounded-3xl overflow-hidden bg-[#0B0E14] border border-white/[0.12] shadow-[0_28px_72px_-22px_rgba(0,0,0,0.92)]"
    >
      <div className="relative min-h-[340px] sm:min-h-[380px] flex items-end">
        {/* Full-bleed cinema still */}
        <div className="absolute inset-0">
          <MediaArtwork
            src={item.backdropPath || item.posterPath}
            alt={`${item.title} editorial spotlight backdrop`}
            title={item.title}
            aspect="backdrop"
            className="w-full h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07090D] via-[#07090D]/80 to-[#07090D]/20" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090D]/95 via-transparent to-[#07090D]/25" />
        </div>

        {/* Editorial Content */}
        <div className="relative z-10 w-full p-6 sm:p-10 md:p-12 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C7CDD6] mb-3 tracking-wide">
            <span className="font-medium text-[#F1F3F6]">{eyebrow}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="font-mono-num">{formatYear(item.releaseDate)}</span>
            {item.genres.slice(0, 2).map((genre) => (
              <React.Fragment key={genre}>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span>{genre}</span>
              </React.Fragment>
            ))}
            <span aria-hidden="true" className="text-white/30">·</span>
            <RatingBadge rating={item.voteAverage} size="sm" />
          </div>

          <h2
            className="font-display text-2xl sm:text-4xl font-bold text-[#F1F3F6] tracking-[-0.02em] leading-[1.1] mb-3.5"
            style={{ textWrap: 'balance' }}
          >
            {item.title}
          </h2>

          {item.overview && (
            <p className="text-sm sm:text-[15px] text-[#C7CDD6]/90 leading-relaxed line-clamp-3 mb-6 max-w-xl">
              {item.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <GlassButton variant="primary" size="md" onClick={() => onExplore(item)}>
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Explore Title</span>
            </GlassButton>
            <GlassButton
              variant="glass"
              size="md"
              onClick={() => onToggleWatchlist(item)}
              aria-pressed={saved}
            >
              {saved ? (
                <Check className="w-4 h-4 shrink-0 text-[#F1F3F6]" aria-hidden="true" />
              ) : (
                <Bookmark className="w-4 h-4 shrink-0 text-[#C7CDD6]" aria-hidden="true" />
              )}
              <span>{saved ? 'In My List' : 'My List'}</span>
            </GlassButton>
            {onAskSkye && (
              <GlassButton
                variant="glass"
                size="icon"
                className="h-10 w-10 rounded-full p-0"
                onClick={() => onAskSkye(item)}
                aria-label={`Ask Skye about ${item.title}`}
                title={`Skye AI · ${item.title}`}
              >
                <SkyeEmblem size="sm" alt="" className="border-white/25" />
              </GlassButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
