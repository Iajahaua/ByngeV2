import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  Check,
  ChevronRight,
  Layers,
  Star,
  X,
} from 'lucide-react';
import type { CollectionDetail, CollectionSummary, MediaItem } from '../types/media';
import { fetchCollectionDetails } from '../services/api';
import { formatRating, formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';
import { MediaArtwork } from './MediaArtwork';

interface CollectionModalProps {
  collection: CollectionSummary;
  onClose: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  onSaveEntireSaga: (items: MediaItem[], sagaName: string) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye?: (prompt: string) => void;
}

type SagaSortMode = 'chronological' | 'rating';

function cleanSagaTitle(name: string): string {
  return name.replace(/\s+Collection$/i, '').trim() || name;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  collection,
  onClose,
  onSelectMedia,
  onToggleWatchlist,
  onSaveEntireSaga,
  isSaved,
  onAskSkye,
}) => {
  const [detail, setDetail] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SagaSortMode>('chronological');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchCollectionDetails(collection.id)
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load saga collection.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [collection.id]);

  // Lock body scroll and listen for Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const active = detail ?? collection;
  const displayTitle = cleanSagaTitle(active.name);
  const nowIso = new Date().toISOString().slice(0, 10);

  const orderedParts = useMemo(() => {
    const parts = detail?.parts ?? [];
    if (sortMode === 'rating') {
      return [...parts].sort((a, b) => b.voteAverage - a.voteAverage || b.voteCount - a.voteCount);
    }
    return parts;
  }, [detail?.parts, sortMode]);

  const allSaved = useMemo(() => {
    if (!detail || detail.parts.length === 0) return false;
    return detail.parts.every((part) => isSaved(part));
  }, [detail, isSaved]);

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-md overflow-y-auto flex items-start justify-center p-3 sm:p-6 md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={`${displayTitle} Saga Collection`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-5xl rounded-[24px] bg-[#0B0E14] border border-white/[0.12] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95)] overflow-hidden my-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close saga collection"
          className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full bg-[#07090D]/75 hover:bg-[#07090D] border border-white/15 text-[#F1F3F6] flex items-center justify-center backdrop-blur-xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Full-Bleed Saga Backdrop Header */}
        <div className="relative w-full min-h-[270px] sm:min-h-[340px] flex flex-col justify-end overflow-hidden">
          {active.backdropPath ? (
            <img
              src={active.backdropPath}
              alt={displayTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1C222D] via-[#10141C] to-[#07090D]" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/65 to-[#0B0E14]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E14]/90 via-[#0B0E14]/45 to-transparent" />

          <div className="relative z-10 p-6 sm:p-8 md:p-10 space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#C9CFD8]">
              <span className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.14em] text-[#E2E6ED]">
                <Layers className="w-3.5 h-3.5" />
                <span>Franchise Saga</span>
              </span>
              {typeof active.filmCount === 'number' && active.filmCount > 0 && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span className="font-mono-num">
                    {active.filmCount} {active.filmCount === 1 ? 'Film' : 'Films'}
                  </span>
                </>
              )}
              {active.yearSpan && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span className="font-mono-num">{active.yearSpan}</span>
                </>
              )}
              {typeof active.averageRating === 'number' && active.averageRating > 0 && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-num text-[#F1F3F6]">
                    <Star className="w-3 h-3 fill-current" />
                    {active.averageRating.toFixed(1)} Avg
                  </span>
                </>
              )}
              {detail && detail.upcomingCount > 0 && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span className="inline-flex items-center gap-1 text-[#D7DCE4]">
                    <CalendarClock className="w-3 h-3" />
                    {detail.upcomingCount} Upcoming
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-[#F1F3F6] tracking-tight leading-[1.06]">
              {displayTitle}
            </h1>

            {active.overview && (
              <p className="text-xs sm:text-sm md:text-[15px] text-[#C9CFD8] leading-relaxed line-clamp-3">
                {active.overview}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {detail && detail.parts.length > 0 && (
                <GlassButton
                  variant={allSaved ? 'glass' : 'primary'}
                  size="md"
                  onClick={() => onSaveEntireSaga(detail.parts, displayTitle)}
                  className="gap-2"
                >
                  {allSaved ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Entire Saga Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Save Entire Saga</span>
                    </>
                  )}
                </GlassButton>
              )}

              {onAskSkye && (
                <GlassButton
                  variant="glass"
                  size="md"
                  onClick={() => {
                    onAskSkye(
                      `Give me a crisp watch guide for the ${displayTitle} saga — which films are essential, what order to watch, and hidden highlights.`
                    );
                    onClose();
                  }}
                  className="gap-2"
                >
                  <SkyeEmblem size="xs" alt="Skye" />
                  <span>Ask Skye Watch Guide</span>
                </GlassButton>
              )}
            </div>
          </div>
        </div>

        {/* Watch Order & Filmography List */}
        <div className="p-6 sm:p-8 md:p-10 pt-4 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F1F3F6] tracking-tight">
                {sortMode === 'chronological' ? 'Chronological Watch Order' : 'Highest Rated Entries'}
              </h2>
              <p className="text-xs text-[#9199A6] mt-0.5">
                Select any chapter to view full cast, trailers, and streaming options.
              </p>
            </div>

            <div className="inline-flex items-center rounded-xl p-1 bg-white/[0.04] border border-white/[0.09]">
              <button
                type="button"
                onClick={() => setSortMode('chronological')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  sortMode === 'chronological'
                    ? 'bg-[#F1F3F6] text-[#07090D]'
                    : 'text-[#9199A6] hover:text-white'
                }`}
              >
                Chronological
              </button>
              <button
                type="button"
                onClick={() => setSortMode('rating')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  sortMode === 'rating'
                    ? 'bg-[#F1F3F6] text-[#07090D]'
                    : 'text-[#9199A6] hover:text-white'
                }`}
              >
                Top Rated
              </button>
            </div>
          </div>

          {loading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-white/[0.04] border border-white/[0.06] animate-pulse"
                />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-xl p-4 bg-red-500/10 border border-red-400/25 text-xs sm:text-sm text-red-200">
              {error}
            </div>
          )}

          {!loading && !error && orderedParts.length > 0 && (
            <div className="space-y-3">
              {orderedParts.map((part, idx) => {
                const saved = isSaved(part);
                const isUpcoming = !part.releaseDate || part.releaseDate > nowIso;
                const chapterNumber = String(idx + 1).padStart(2, '0');

                return (
                  <div
                    key={`${part.mediaType}-${part.id}`}
                    onClick={() => {
                      onClose();
                      onSelectMedia(part);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onClose();
                        onSelectMedia(part);
                      }
                    }}
                    className="group relative flex items-center gap-4 sm:gap-5 p-3 sm:p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.065] border border-white/[0.08] hover:border-white/[0.2] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {/* Chapter Number */}
                    <div className="hidden sm:flex w-10 shrink-0 flex-col items-center justify-center">
                      <span className="font-mono-num text-xl font-bold text-white/30 group-hover:text-white/70 transition-colors">
                        {chapterNumber}
                      </span>
                    </div>

                    {/* Poster Thumbnail */}
                    <div className="w-[62px] sm:w-[74px] aspect-[2/3] rounded-xl overflow-hidden shrink-0 border border-white/[0.1] bg-[#121620]">
                      <MediaArtwork
                        src={part.posterPath}
                        alt={part.title}
                        aspect="poster"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Film Metadata */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="sm:hidden font-mono-num text-[11px] font-semibold text-[#9199A6]">
                          #{chapterNumber}
                        </span>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-[#F1F3F6] group-hover:text-white transition-colors truncate">
                          {part.title}
                        </h3>
                        {isUpcoming && (
                          <span className="text-[10px] font-medium uppercase tracking-wider text-[#D7DCE4] bg-white/[0.08] border border-white/[0.14] px-2 py-0.5 rounded">
                            Upcoming
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#9199A6] font-mono-num">
                        <span>{part.releaseDate ? formatYear(part.releaseDate) : 'TBA'}</span>
                        {part.voteAverage > 0 && (
                          <>
                            <span className="text-[#5C6470]">·</span>
                            <span className="inline-flex items-center gap-1 text-[#E2E6ED]">
                              <Star className="w-3 h-3 fill-current" />
                              {formatRating(part.voteAverage)}
                            </span>
                          </>
                        )}
                        {part.genres.length > 0 && (
                          <>
                            <span className="text-[#5C6470]">·</span>
                            <span className="font-sans truncate">
                              {part.genres.slice(0, 2).join(' · ')}
                            </span>
                          </>
                        )}
                      </div>

                      {part.overview && (
                        <p className="text-xs text-[#9199A6] leading-relaxed line-clamp-2">
                          {part.overview}
                        </p>
                      )}
                    </div>

                    {/* Per-Film Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(part);
                        }}
                        aria-label={saved ? `Remove ${part.title} from My List` : `Add ${part.title} to My List`}
                        title={saved ? 'In My List' : 'Add to My List'}
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                          saved
                            ? 'bg-white/15 border-white/30 text-white'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#C9CFD8] hover:bg-white/[0.1] hover:text-white'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                      <ChevronRight className="w-4 h-4 text-[#737B88] group-hover:text-white group-hover:translate-x-0.5 transition-all hidden sm:block" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
};
