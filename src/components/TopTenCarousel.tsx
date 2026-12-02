import React, { memo, useMemo, useRef, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { formatYear } from '../utils/catalogLogic';
import { GlassButton } from './GlassButton';
import { useHoverPreview } from './HoverPreviewContext';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface TopTenCarouselProps {
  trending: MediaItem[];
  popularMovies: MediaItem[];
  popularTv: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
}

type TopTenTab = 'all' | 'movie' | 'tv';

const TopTenCarouselComponent: React.FC<TopTenCarouselProps> = ({
  trending,
  popularMovies,
  popularTv,
  onSelect,
  onToggleWatchlist,
  isSaved,
}) => {
  const [tab, setTab] = useState<TopTenTab>('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { schedulePreview, cancelScheduledPreview, dismissPreview } = useHoverPreview();

  const items = useMemo(() => {
    if (tab === 'movie') return popularMovies.slice(0, 10);
    if (tab === 'tv') return popularTv.slice(0, 10);
    return trending.slice(0, 10);
  }, [tab, trending, popularMovies, popularTv]);

  if (items.length === 0) return null;

  const scrollBy = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 340);
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-label="Top 10 Today" className="relative cv-auto">
      {/* Header Row with Region/Category Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-[26px] font-semibold text-[#F1F3F6] tracking-[-0.02em]">
              Top 10 Today
            </h2>
            <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5">
              Ranked by global momentum right now.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter Top 10 by format"
            className="glass-surface rounded-xl p-1 inline-flex items-center gap-1"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'movie', label: 'Movies' },
                { id: 'tv', label: 'TV Shows' },
              ] as Array<{ id: TopTenTab; label: string }>
            ).map((option) => {
              const active = tab === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(option.id);
                    scrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F1F3F6] text-[#07090D]'
                      : 'text-[#C7CDD6] hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5">
          <GlassButton
            variant="glass"
            size="icon"
            onClick={() => scrollBy('left')}
            aria-label="Scroll Top 10 left"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </GlassButton>
          <GlassButton
            variant="glass"
            size="icon"
            onClick={() => scrollBy('right')}
            aria-label="Scroll Top 10 right"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </GlassButton>
        </div>
      </div>

      {/* Horizontal Ranked Cards Track (Matching Screenshot 63 Giant Overlapping Numbers) */}
      <div
        ref={scrollRef}
        className="flex gap-5 sm:gap-7 overflow-x-auto no-scrollbar pb-4 pt-1 scroll-smooth snap-x snap-mandatory pl-2"
      >
        {items.map((item, idx) => {
          const rank = idx + 1;
          const saved = isSaved(item);
          const releaseYear = formatYear(item.releaseDate);
          const isNew = releaseYear === '2026' || releaseYear === '2025';

          return (
            <article
              key={`${tab}-${item.mediaType}-${item.id}`}
              onMouseEnter={(e) => schedulePreview(item, e.currentTarget)}
              onMouseLeave={cancelScheduledPreview}
              className="group relative shrink-0 snap-start w-[188px] sm:w-[214px] pl-6 sm:pl-8"
            >
              {/* Giant Metallic Brushed-Silver Rank Numeral overlapping bottom-left edge */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-0 bottom-[42px] z-20 font-display font-black text-[84px] sm:text-[98px] leading-[0.82] tracking-[-0.06em] bg-gradient-to-b from-[#FFFFFF] via-[#D2D7E0] to-[#4A5260] bg-clip-text text-transparent drop-shadow-[0_10px_24px_rgba(0,0,0,0.95)]"
              >
                {rank}
              </span>

              {/* Poster Card */}
              <div className="relative rounded-2xl overflow-hidden bg-[#0D1118] border border-white/[0.11] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:border-white/[0.26] group-hover:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.9)]">
                <button
                  type="button"
                  onClick={() => {
                    dismissPreview();
                    onSelect(item);
                  }}
                  aria-label={`Rank ${rank}: View details for ${item.title}`}
                  className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden">
                    <MediaArtwork
                      src={item.posterPath}
                      alt={`${item.title} poster`}
                      title={item.title}
                      aspect="poster"
                      className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07090D]/90 via-transparent to-transparent" />

                    {/* Subtle dark-silver bottom ribbon on new/acclaimed picks */}
                    {(isNew || item.voteAverage >= 8.2) && (
                      <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#07090D]/80 backdrop-blur-md border border-white/[0.16] text-[10px] font-semibold tracking-[0.08em] uppercase text-[#F1F3F6]">
                        {item.voteAverage >= 8.2 ? 'Top Pick' : 'Trending'}
                      </div>
                    )}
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
                  className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xl border transition-all duration-200 cursor-pointer ${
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

              {/* Clean Title & Rating Footer */}
              <button
                type="button"
                onClick={() => {
                  dismissPreview();
                  onSelect(item);
                }}
                className="mt-2.5 w-full text-left cursor-pointer focus-visible:outline-none"
              >
                <h3 className="font-display text-sm font-semibold text-[#F1F3F6] truncate group-hover:text-white transition-colors">
                  {item.title}
                </h3>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-[#9199A6]">
                  <span className="font-mono-num">{releaseYear}</span>
                  <span aria-hidden="true">·</span>
                  <RatingBadge rating={item.voteAverage} size="sm" />
                </div>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export const TopTenCarousel = memo(TopTenCarouselComponent);
