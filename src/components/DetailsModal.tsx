import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Layers,
  Loader2,
  MessageCircle,
  Play,
  Plus,
  X,
} from 'lucide-react';
import type {
  CollectionSummary,
  MediaDetails,
  MediaItem,
  SkyeTitleInsight,
  StreamingProvider,
} from '../types/media';
import { fetchMediaDetails, fetchSkyeTitleInsight } from '../services/api';
import { formatRuntime, formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';
import { MediaArtwork } from './MediaArtwork';
import { MovieCard } from './MovieCard';
import { PlayerOverlay } from './PlayerOverlay';
import { ProviderCollection } from './ProviderCollection';
import { RatingBadge } from './RatingBadge';
import { TVShowCard } from './TVShowCard';

interface DetailsModalProps {
  selected: MediaItem;
  providers: StreamingProvider[];
  onClose: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onManageProviders: () => void;
  onAskSkye: (item: MediaItem, prompt?: string) => void;
  onSelectCollection?: (collection: CollectionSummary) => void;
}

export const DetailsModal: React.FC<DetailsModalProps> = ({
  selected,
  providers,
  onClose,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
  onManageProviders,
  onAskSkye,
  onSelectCollection,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showProvidersDrawer, setShowProvidersDrawer] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [skyeInsight, setSkyeInsight] = useState<SkyeTitleInsight | null>(null);
  const [skyeLoading, setSkyeLoading] = useState(false);
  const [skyeError, setSkyeError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setDetails(null);
    setLoading(true);
    setError(null);
    setShowProvidersDrawer(false);
    setShowPlayer(false);
    setLogoFailed(false);
    setSkyeInsight(null);
    setSkyeLoading(false);
    setSkyeError(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    fetchMediaDetails(selected.mediaType, selected.id)
      .then((res) => {
        if (!active) return;
        setDetails(res);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load title details.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selected.id, selected.mediaType]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showPlayer) {
          setShowPlayer(false);
        } else if (showProvidersDrawer) {
          setShowProvidersDrawer(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, showPlayer, showProvidersDrawer]);

  const activeItem: MediaItem = details ?? selected;
  const saved = isSaved(activeItem);
  const primaryTrailer =
    details?.videos.find((v) => v.type === 'Trailer' && v.official) ??
    details?.videos[0] ??
    null;

  const langLabel = details?.originalLanguage
    ? details.originalLanguage.toUpperCase()
    : null;

  const handleLoadSkyeInsight = async () => {
    if (skyeLoading) return;
    setSkyeLoading(true);
    setSkyeError(null);
    try {
      const res = await fetchSkyeTitleInsight({
        title: activeItem.title,
        mediaType: activeItem.mediaType,
        year: formatYear(activeItem.releaseDate),
        genres: activeItem.genres,
        overview: activeItem.overview,
        rating: activeItem.voteAverage,
        directorOrCreator: details?.directorOrCreator,
      });
      setSkyeInsight(res);
    } catch (err) {
      setSkyeError(err instanceof Error ? err.message : 'Skye could not analyze this title right now.');
    } finally {
      setSkyeLoading(false);
    }
  };

  const modalContent = (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeItem.title} details`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] bg-[#040609]/72 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={scrollContainerRef}
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[960px] max-h-[90vh] overflow-y-auto no-scrollbar rounded-3xl bg-[#0B0E14] border border-white/[0.14] shadow-[0_36px_110px_-20px_rgba(0,0,0,0.96)]"
      >
        {/* Top-right floating Close button (zero-height sticky wrapper so hero bleeds flush to top corners) */}
        <div className="sticky top-0 z-30 h-0 flex justify-end pointer-events-none">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="pointer-events-auto mt-4 mr-4 w-10 h-10 rounded-full bg-[#07090D]/70 hover:bg-[#07090D]/95 border border-white/[0.18] backdrop-blur-xl flex items-center justify-center text-[#E2E6ED] hover:text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Cinematic Hero Banner inside Modal (matching Screenshot 61 rhythm in BYNGE dark-silver palette) */}
        <div className="relative w-full min-h-[430px] sm:min-h-[475px] flex flex-col justify-end overflow-hidden">
          {/* Full-bleed Backdrop Artwork */}
          <div className="absolute inset-0">
            <MediaArtwork
              src={activeItem.backdropPath || activeItem.posterPath}
              alt={`${activeItem.title} cinematic backdrop`}
              title={activeItem.title}
              aspect="backdrop"
              priority
              className="w-full h-full"
            />
            {/* Measured cinematic vignette scrims: crisp artwork on right, deep readability on left & bottom */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E14] via-[#0B0E14]/75 via-45% to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/35 via-30% to-transparent" />
          </div>

          {/* Left Editorial Overlay Stack */}
          <div className="relative z-10 px-6 sm:px-10 pt-16 pb-8 sm:pb-10 max-w-[560px] space-y-4">
            {/* Official TMDB Transparent Title Logo or Refined Display Title */}
            {details?.logoPath && !logoFailed ? (
              <div className="mb-1">
                <img
                  src={details.logoPath}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="max-h-[72px] sm:max-h-[86px] max-w-[280px] sm:max-w-[340px] w-auto object-contain object-left drop-shadow-[0_6px_22px_rgba(0,0,0,0.8)]"
                />
                <h1 className="sr-only">{activeItem.title}</h1>
              </div>
            ) : (
              <h1
                className="font-display text-3xl sm:text-4xl md:text-[42px] font-bold text-[#F1F3F6] tracking-[-0.025em] leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                {activeItem.title}
              </h1>
            )}

            {/* Kicker / Media Type & Rating Highlight */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-[#C7CDD6]">
              <span className="text-[#E2E6ED]">
                {activeItem.mediaType === 'tv' ? 'Series' : 'Feature Film'}
              </span>
              <span aria-hidden="true" className="text-white/30">•</span>
              <RatingBadge rating={activeItem.voteAverage} size="sm" />
              {details?.status && (
                <>
                  <span aria-hidden="true" className="text-white/30">•</span>
                  <span>{details.status}</span>
                </>
              )}
            </div>

            {/* Crisp Metadata Line (Year • Runtime/Seasons • Language) */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-semibold text-[#F1F3F6]">
              <span className="font-mono-num">{formatYear(activeItem.releaseDate)}</span>
              {activeItem.runtime ? (
                <>
                  <span aria-hidden="true" className="text-white/35">•</span>
                  <span className="font-mono-num">{formatRuntime(activeItem.runtime)}</span>
                </>
              ) : null}
              {activeItem.numberOfSeasons ? (
                <>
                  <span aria-hidden="true" className="text-white/35">•</span>
                  <span>
                    {activeItem.numberOfSeasons}{' '}
                    {activeItem.numberOfSeasons === 1 ? 'Season' : 'Seasons'}
                  </span>
                </>
              ) : null}
              {langLabel && (
                <>
                  <span aria-hidden="true" className="text-white/35">•</span>
                  <span className="font-mono-num text-[#C7CDD6]">{langLabel}</span>
                </>
              )}
            </div>

            {/* Tagline if available */}
            {activeItem.tagline && (
              <p className="text-sm font-semibold text-[#E2E6ED] leading-snug">
                {activeItem.tagline}
              </p>
            )}

            {/* Concise Synopsis */}
            <p className="text-sm text-[#C7CDD6]/90 leading-relaxed line-clamp-4">
              {activeItem.overview}
            </p>

            {/* Pipe-separated Genres (matching Screenshot 61 typography) */}
            {activeItem.genres.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-semibold text-[#F1F3F6] pt-0.5">
                {activeItem.genres.map((genre, idx) => (
                  <React.Fragment key={genre}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-white/25 font-normal">|</span>
                    )}
                    <span>{genre}</span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Action Bar: Primary CTA + Explore Providers + Compact Square Watchlist Button */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {primaryTrailer ? (
                <GlassButton
                  variant="primary"
                  size="lg"
                  className="min-w-[185px]"
                  onClick={() => setShowPlayer(true)}
                >
                  <Play className="w-4 h-4 shrink-0 fill-current" aria-hidden="true" />
                  <span>Watch Trailer</span>
                </GlassButton>
              ) : (
                <GlassButton
                  variant="primary"
                  size="lg"
                  className="min-w-[185px]"
                  onClick={() => setShowProvidersDrawer((prev) => !prev)}
                >
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore Providers</span>
                </GlassButton>
              )}

              {primaryTrailer && (
                <GlassButton
                  variant="glass"
                  size="lg"
                  active={showProvidersDrawer}
                  onClick={() => setShowProvidersDrawer((prev) => !prev)}
                >
                  <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore Providers</span>
                </GlassButton>
              )}

              <GlassButton
                variant="glass"
                size="icon"
                className={`h-12 w-12 ${
                  saved ? 'bg-white/[0.18] border-white/40 text-white' : ''
                }`}
                onClick={() => onToggleWatchlist(activeItem)}
                aria-label={
                  saved
                    ? `Remove ${activeItem.title} from My List`
                    : `Add ${activeItem.title} to My List`
                }
                aria-pressed={saved}
                title={saved ? 'In My List' : 'Add to My List'}
              >
                {saved ? (
                  <Check className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Plus className="w-5 h-5" aria-hidden="true" />
                )}
              </GlassButton>
            </div>
          </div>
        </div>

        {/* Scrollable Modal Details Body */}
        <div className="px-6 sm:px-10 pb-10 pt-2 space-y-9">
          {/* Expandable Explore Providers Tray inside Modal */}
          <AnimatePresence>
            {showProvidersDrawer && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl bg-white/[0.03] border border-white/[0.1] p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs text-[#9199A6]">
                    Explore external platforms for <span className="text-[#F1F3F6] font-medium">{activeItem.title}</span> — opens safely in a new tab.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowProvidersDrawer(false)}
                    aria-label="Hide providers tray"
                    className="text-xs text-[#9199A6] hover:text-white cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
                <ProviderCollection
                  providers={providers}
                  compact
                  title="Your Streaming Universe"
                  subtitle="External platforms configured in your registry."
                  onManageProviders={() => {
                    onClose();
                    onManageProviders();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Skye AI Insights Card inside Details Modal */}
          <section
            aria-label="Skye AI cinema insight"
            className="rounded-2xl bg-white/[0.03] border border-white/[0.1] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SkyeEmblem size="md" alt="Skye AI" />
                <div className="min-w-0">
                  <h2 className="font-display text-sm sm:text-base font-semibold text-[#F1F3F6]">
                    Skye’s Take
                  </h2>
                  <p className="text-xs text-[#9199A6] truncate">
                    Spoiler-free Gemini perspective & watch mood for {activeItem.title}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!skyeInsight && (
                  <GlassButton
                    variant="glass"
                    size="sm"
                    disabled={skyeLoading}
                    onClick={handleLoadSkyeInsight}
                  >
                    {skyeLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <span>Get Skye’s Take</span>
                    )}
                  </GlassButton>
                )}
                <GlassButton
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  aria-label={`Chat with Skye about ${activeItem.title}`}
                  title="Chat with Skye"
                  onClick={() =>
                    onAskSkye(
                      activeItem,
                      `Tell me what makes ${activeItem.title} special and recommend 3 similar titles I should watch next.`
                    )
                  }
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                </GlassButton>
              </div>
            </div>

            {skyeError && (
              <p className="text-xs text-red-200 bg-red-500/10 border border-red-400/20 rounded-xl px-3.5 py-2.5">
                {skyeError}
              </p>
            )}

            {skyeInsight && (
              <div className="pt-3 border-t border-white/[0.08] space-y-3">
                <p className="text-sm text-[#E2E6ED] leading-relaxed">
                  “{skyeInsight.verdict}”
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9199A6]">
                  <span>
                    Best Mood: <span className="text-[#F1F3F6] font-medium">{skyeInsight.bestMood}</span>
                  </span>
                  {skyeInsight.similarVibe && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{skyeInsight.similarVibe}</span>
                    </>
                  )}
                </div>
                {skyeInsight.whyWatch.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {skyeInsight.whyWatch.map((point) => (
                      <li
                        key={point}
                        className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3.5 py-2.5 text-xs text-[#C7CDD6] leading-relaxed"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {/* Loading / Error State */}
          {loading && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-white/[0.05] animate-pulse" />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-xl p-4 bg-red-500/10 border border-red-400/25 text-xs sm:text-sm text-red-200">
              {error}
            </div>
          )}

          {/* Part of Franchise / Saga Collection Banner */}
          {!loading && details?.collection && onSelectCollection && (
            <section aria-label="Franchise collection" className="pt-2">
              <button
                type="button"
                onClick={() => onSelectCollection(details.collection!)}
                className="group relative w-full rounded-2xl overflow-hidden text-left border border-white/[0.12] hover:border-white/[0.28] bg-[#10141C] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45"
              >
                {details.collection.backdropPath && (
                  <img
                    src={details.collection.backdropPath}
                    alt={details.collection.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 group-hover:scale-[1.03] transition-all duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E14] via-[#0B0E14]/85 to-[#0B0E14]/45" />

                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C9CFD8]">
                      <Layers className="w-3 h-3" />
                      <span>Part of Franchise Saga</span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-[#F1F3F6] truncate">
                      {details.collection.name.replace(/\s+Collection$/i, '')}
                    </h3>
                    <p className="text-xs text-[#9199A6]">
                      Explore every film in chronological watch order.
                    </p>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.08] group-hover:bg-[#F1F3F6] text-xs font-medium text-[#F1F3F6] group-hover:text-[#07090D] border border-white/[0.14] transition-all">
                    <span>Explore Saga</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            </section>
          )}

          {/* Director / Creator + Cast */}
          {!loading && details && (details.directorOrCreator || details.cast.length > 0) && (
            <section aria-label="Cast and credits" className="space-y-4 pt-4 border-t border-white/[0.08]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#F1F3F6] tracking-tight">
                  Cast & Credits
                </h2>
                {details.directorOrCreator && (
                  <p className="text-xs text-[#9199A6]">
                    {details.mediaType === 'tv' ? 'Created by ' : 'Directed by '}
                    <span className="text-[#E2E6ED] font-medium">{details.directorOrCreator}</span>
                  </p>
                )}
              </div>

              {details.cast.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {details.cast.slice(0, 8).map((member) => (
                    <div
                      key={member.id}
                      className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.1] flex items-center justify-center text-xs font-display font-semibold text-[#E2E6ED] shrink-0 overflow-hidden">
                        {member.profilePath ? (
                          <img
                            src={member.profilePath}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          member.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[#F1F3F6] truncate">
                          {member.name}
                        </p>
                        <p className="text-[11px] text-[#9199A6] truncate">{member.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Seasons Breakdown for TV Shows */}
          {!loading && details && details.mediaType === 'tv' && details.seasons && details.seasons.length > 0 && (
            <section aria-label="Seasons" className="space-y-4 pt-4 border-t border-white/[0.08]">
              <h2 className="font-display text-lg font-semibold text-[#F1F3F6] tracking-tight">
                Seasons
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {details.seasons.map((season) => (
                  <div
                    key={season.seasonNumber}
                    className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-[#F1F3F6]">
                        {season.name}
                      </h3>
                      <span className="font-mono-num text-xs text-[#9199A6]">
                        {season.episodeCount} Episodes
                        {season.airDate ? ` · ${formatYear(season.airDate)}` : ''}
                      </span>
                    </div>
                    {season.overview && (
                      <p className="text-xs text-[#9199A6] leading-relaxed line-clamp-2">
                        {season.overview}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* More Like This (Compact Grid inside Modal) */}
          {!loading && details && details.similar.length > 0 && (
            <section aria-label="More like this" className="space-y-4 pt-4 border-t border-white/[0.08]">
              <h2 className="font-display text-lg font-semibold text-[#F1F3F6] tracking-tight">
                More Like This
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {details.similar.slice(0, 8).map((item) =>
                  item.mediaType === 'tv' ? (
                    <TVShowCard
                      key={`${item.mediaType}-${item.id}`}
                      item={item}
                      onSelect={onSelectMedia}
                      onToggleWatchlist={onToggleWatchlist}
                      saved={isSaved(item)}
                      compact
                    />
                  ) : (
                    <MovieCard
                      key={`${item.mediaType}-${item.id}`}
                      item={item}
                      onSelect={onSelectMedia}
                      onToggleWatchlist={onToggleWatchlist}
                      saved={isSaved(item)}
                      compact
                    />
                  )
                )}
              </div>
            </section>
          )}
        </div>
      </motion.div>

      {/* Dedicated Player Overlay */}
      <AnimatePresence>
        {showPlayer && details && (
          <PlayerOverlay
            media={details}
            video={primaryTrailer}
            providers={providers}
            onClose={() => setShowPlayer(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );

  if (typeof document === 'undefined') return modalContent;
  return createPortal(modalContent, document.body);
};
