import React, { useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Layers, Star } from 'lucide-react';
import type { CollectionSummary } from '../types/media';

interface FranchiseCarouselProps {
  collections: CollectionSummary[];
  onSelectCollection: (collection: CollectionSummary) => void;
  onOpenUniverses?: () => void;
}

function cleanSagaTitle(name: string): string {
  return name.replace(/\s+Collection$/i, '').trim() || name;
}

export const FranchiseCarousel: React.FC<FranchiseCarouselProps> = ({
  collections,
  onSelectCollection,
  onOpenUniverses,
}) => {
  const railRef = useRef<HTMLDivElement>(null);

  if (!collections || collections.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section aria-label="Iconic Franchises and Sagas" className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-tight">
              Iconic Franchises &amp; Sagas
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5">
            Complete cinematic universes arranged in chronological watch order.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenUniverses && (
            <button
              type="button"
              onClick={onOpenUniverses}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#E2E6ED] hover:text-white bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.1] hover:border-white/[0.22] transition-colors cursor-pointer"
            >
              <span>Complete Watchlists</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll franchises left"
              className="w-8 h-8 rounded-full glass-surface flex items-center justify-center text-[#C9CFD8] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll franchises right"
              className="w-8 h-8 rounded-full glass-surface flex items-center justify-center text-[#C9CFD8] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1 snap-x snap-mandatory"
      >
        {collections.map((col) => {
          const displayTitle = cleanSagaTitle(col.name);
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col)}
              className="group relative shrink-0 snap-start w-[275px] sm:w-[325px] aspect-[16/10] rounded-2xl overflow-hidden text-left bg-[#0F131A] border border-white/[0.11] hover:border-white/[0.3] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 shadow-[0_14px_32px_-16px_rgba(0,0,0,0.85)]"
            >
              {col.backdropPath ? (
                <img
                  src={col.backdropPath}
                  alt={displayTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-[1.06] transition-all duration-500"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#1C222D] via-[#11151E] to-[#080B10]" />
              )}

              {/* Deep cinematic bottom & left legibility scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/55 to-[#07090D]/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#07090D]/75 via-transparent to-transparent" />

              {/* Top row: subtle saga icon + arrow pinned cleanly to top edge */}
              <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between p-3.5 sm:p-4">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#D7DCE4]/90">
                  <Layers className="w-3 h-3 text-[#C9CFD8]" />
                  <span>Saga Collection</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#9199A6] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              {/* Bottom editorial lockup */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4 space-y-1">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#F1F3F6] tracking-tight line-clamp-1">
                  {displayTitle}
                </h3>

                {col.tagline && (
                  <p className="text-[11px] sm:text-xs text-[#C9CFD8]/85 line-clamp-1">
                    {col.tagline}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-[#9199A6] font-mono-num pt-0.5">
                  {typeof col.filmCount === 'number' && col.filmCount > 0 && (
                    <span>
                      {col.filmCount} {col.filmCount === 1 ? 'Film' : 'Films'}
                    </span>
                  )}
                  {col.yearSpan && (
                    <>
                      <span className="text-[#5C6470]">·</span>
                      <span>{col.yearSpan}</span>
                    </>
                  )}
                  {typeof col.averageRating === 'number' && col.averageRating > 0 && (
                    <>
                      <span className="text-[#5C6470]">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#E2E6ED]">
                        <Star className="w-2.5 h-2.5 fill-current text-[#E2E6ED]" />
                        {col.averageRating.toFixed(1)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
