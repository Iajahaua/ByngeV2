import React, { memo, useRef } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { formatYear } from '../utils/catalogLogic';
import { GlassButton } from './GlassButton';
import { useHoverPreview } from './HoverPreviewContext';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface LandscapeCarouselProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onViewAll?: () => void;
}

const LandscapeCarouselComponent: React.FC<LandscapeCarouselProps> = ({
  title,
  subtitle,
  items,
  onSelect,
  onToggleWatchlist,
  isSaved,
  onViewAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { schedulePreview, cancelScheduledPreview, dismissPreview } = useHoverPreview();

  const validItems = items.filter((item) => item.backdropPath || item.posterPath);
  if (validItems.length === 0) return null;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(360, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section aria-label={title} className="w-full cv-auto">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-tight truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#9199A6] mt-1">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-medium text-[#C7CDD6] hover:text-white transition-colors px-2 py-1.5 cursor-pointer whitespace-nowrap"
            >
              View All
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <GlassButton
              variant="glass"
              size="icon"
              className="h-9 w-9"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </GlassButton>
            <GlassButton
              variant="glass"
              size="icon"
              className="h-9 w-9"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </GlassButton>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-2 -mx-1 px-1"
      >
        {validItems.map((item) => {
          const saved = isSaved(item);
          return (
            <article
              key={`landscape-${item.mediaType}-${item.id}`}
              onMouseEnter={(e) => schedulePreview(item, e.currentTarget)}
              onMouseLeave={cancelScheduledPreview}
              className="group relative w-[276px] sm:w-[324px] md:w-[352px] shrink-0"
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-[#0D1118] border border-white/[0.11] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:border-white/[0.26] group-hover:shadow-[0_24px_54px_-16px_rgba(0,0,0,0.92)]">
                <button
                  type="button"
                  onClick={() => {
                    dismissPreview();
                    onSelect(item);
                  }}
                  aria-label={`Explore ${item.title}`}
                  className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <MediaArtwork
                    src={item.backdropPath || item.posterPath}
                    alt={`${item.title} widescreen still`}
                    title={item.title}
                    aspect="backdrop"
                    className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                  {/* Measured cinematic bottom scrim for crisp typography legibility */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090D]/95 via-[#07090D]/35 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-4 pr-12">
                    <h3 className="font-display text-sm sm:text-[15px] font-semibold text-[#F1F3F6] leading-snug truncate group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#C7CDD6]">
                      <span className="font-mono-num">{formatYear(item.releaseDate)}</span>
                      <span aria-hidden="true" className="text-white/30">·</span>
                      <RatingBadge rating={item.voteAverage} size="sm" />
                      {item.genres[0] && (
                        <>
                          <span aria-hidden="true" className="text-white/30">·</span>
                          <span className="text-[#9199A6] truncate">{item.genres[0]}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>

                {/* Quick Watchlist Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchlist(item);
                  }}
                  aria-label={
                    saved
                      ? `Remove ${item.title} from My List`
                      : `Add ${item.title} to My List`
                  }
                  aria-pressed={saved}
                  className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xl border transition-all duration-200 cursor-pointer ${
                    saved
                      ? 'bg-[#F1F3F6] text-[#07090D] border-white opacity-100'
                      : 'bg-[#07090D]/70 text-[#E2E6ED] border-white/15 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#07090D]/95 hover:text-white'
                  }`}
                >
                  {saved ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export const LandscapeCarousel = memo(LandscapeCarouselComponent);
