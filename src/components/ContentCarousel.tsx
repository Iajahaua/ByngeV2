import React, { memo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem, PosterDensity } from '../types/media';
import { GlassButton } from './GlassButton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';

interface ContentCarouselProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onViewAll?: () => void;
  density?: PosterDensity;
}

const ContentCarouselComponent: React.FC<ContentCarouselProps> = ({
  title,
  subtitle,
  items,
  onSelect,
  onToggleWatchlist,
  isSaved,
  onViewAll,
  density = 'comfortable',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const cardWidthClass =
    density === 'compact'
      ? 'w-[144px] sm:w-[162px] md:w-[176px]'
      : 'w-[158px] sm:w-[184px] md:w-[204px]';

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
        {items.map((item) => (
          <div key={`${item.mediaType}-${item.id}`} className={`${cardWidthClass} shrink-0`}>
            {item.mediaType === 'tv' ? (
              <TVShowCard
                item={item}
                onSelect={onSelect}
                onToggleWatchlist={onToggleWatchlist}
                saved={isSaved(item)}
                compact={density === 'compact'}
              />
            ) : (
              <MovieCard
                item={item}
                onSelect={onSelect}
                onToggleWatchlist={onToggleWatchlist}
                saved={isSaved(item)}
                compact={density === 'compact'}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export const ContentCarousel = memo(ContentCarouselComponent);
