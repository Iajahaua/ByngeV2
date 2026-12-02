import React, { useRef } from 'react';
import { Bell, BellRing, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { GlassButton } from './GlassButton';
import { useHoverPreview } from './HoverPreviewContext';
import { MediaArtwork } from './MediaArtwork';

interface ComingSoonShowcaseProps {
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
}

function formatPremiereDate(rawDate: string): string {
  if (!rawDate) return 'Coming Soon';
  const parsed = new Date(`${rawDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return rawDate.slice(0, 4) || 'Coming Soon';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const ComingSoonShowcase: React.FC<ComingSoonShowcaseProps> = ({
  items,
  onSelect,
  onToggleWatchlist,
  isSaved,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { schedulePreview, cancelScheduledPreview, dismissPreview } = useHoverPreview();

  const upcomingWithArt = items.filter((i) => i.backdropPath || i.posterPath).slice(0, 10);
  if (upcomingWithArt.length === 0) return null;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(360, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section aria-label="Worth the Wait — Release Calendar" className="w-full">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-tight">
            Worth the Wait
          </h2>
          <p className="text-xs sm:text-sm text-[#9199A6] mt-1">
            Upcoming theatrical & streaming premieres—bookmark titles to track them in My List.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <GlassButton
            variant="glass"
            size="icon"
            className="h-9 w-9"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll Worth the Wait left"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </GlassButton>
          <GlassButton
            variant="glass"
            size="icon"
            className="h-9 w-9"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll Worth the Wait right"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </GlassButton>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-2 -mx-1 px-1"
      >
        {upcomingWithArt.map((item) => {
          const saved = isSaved(item);
          return (
            <article
              key={`premiere-${item.mediaType}-${item.id}`}
              onMouseEnter={(e) => schedulePreview(item, e.currentTarget)}
              onMouseLeave={cancelScheduledPreview}
              className="group w-[290px] sm:w-[340px] shrink-0 rounded-2xl overflow-hidden bg-[#0D1118]/90 border border-white/[0.1] hover:border-white/[0.24] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 flex flex-col"
            >
              <button
                type="button"
                onClick={() => {
                  dismissPreview();
                  onSelect(item);
                }}
                aria-label={`View premiere details for ${item.title}`}
                className="relative aspect-video w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <MediaArtwork
                  src={item.backdropPath || item.posterPath}
                  alt={`${item.title} upcoming premiere still`}
                  title={item.title}
                  aspect="backdrop"
                  className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1118] via-transparent to-transparent" />
              </button>

              <div className="p-4 pt-3 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono-num text-[#C7CDD6]">
                    <span>{formatPremiereDate(item.releaseDate)}</span>
                    {item.genres[0] && (
                      <>
                        <span aria-hidden="true" className="text-white/25">·</span>
                        <span className="font-sans text-[#9199A6] truncate">{item.genres[0]}</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      dismissPreview();
                      onSelect(item);
                    }}
                    className="mt-1 block w-full text-left cursor-pointer focus-visible:outline-none"
                  >
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#F1F3F6] group-hover:text-white transition-colors truncate">
                      {item.title}
                    </h3>
                  </button>
                  {item.overview && (
                    <p className="mt-1.5 text-xs text-[#9199A6] leading-relaxed line-clamp-2">
                      {item.overview}
                    </p>
                  )}
                </div>

                <div className="pt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(item)}
                    aria-pressed={saved}
                    className={`h-9 px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      saved
                        ? 'bg-[#F1F3F6] text-[#07090D] border-white'
                        : 'bg-white/[0.06] text-[#E2E6ED] border-white/[0.14] hover:bg-white/[0.14] hover:text-white'
                    }`}
                  >
                    {saved ? (
                      <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{saved ? 'Reminder Saved' : 'Remind Me'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      dismissPreview();
                      onSelect(item);
                    }}
                    className="text-xs text-[#9199A6] hover:text-[#F1F3F6] transition-colors px-2 py-1 cursor-pointer whitespace-nowrap"
                  >
                    Details
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
