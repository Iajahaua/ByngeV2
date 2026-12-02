import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Compass,
  Info,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MediaItem } from '../types/media';
import { fetchTrailerPreview } from '../services/api';
import { formatRuntime, formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { RatingBadge } from './RatingBadge';
import { MediaArtwork } from './MediaArtwork';

interface CinematicHeroProps {
  items: MediaItem[];
  loading: boolean;
  error: string | null;
  onExplore: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye?: (item: MediaItem) => void;
  autoRotate: boolean;
  autoPreview?: boolean;
  reducedMotion: boolean;
  cinematicMode?: boolean;
  onRetry?: () => void;
}

const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const backdropVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    scale: 1.06,
    x: direction * 40,
    filter: 'blur(8px)',
    zIndex: 2,
  }),
  center: {
    opacity: 1,
    scale: 1,
    x: 0,
    filter: 'blur(0px)',
    zIndex: 3,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    scale: 0.96,
    x: direction * -30,
    filter: 'blur(4px)',
    zIndex: 1,
  }),
};

export const CinematicHero: React.FC<CinematicHeroProps> = ({
  items,
  loading,
  error,
  onExplore,
  onMoreInfo,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
  autoRotate,
  autoPreview,
  reducedMotion,
  cinematicMode,
  onRetry,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [muted, setMuted] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [previewLoaded, setPreviewLoaded] = useState<Record<number, boolean>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef<NodeJS.Timeout | null>(null);
  const previewTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load trailer for active item
  useEffect(() => {
    if (items[activeIndex]?.id && !trailerUrl && !trailerLoading) {
      setTrailerLoading(true);
      fetchTrailerPreview(items[activeIndex].mediaType, items[activeIndex].id)
        .then((url) => {
          setTrailerUrl(url);
          setTrailerLoading(false);
          if (autoPreview && !trailerPlaying && !reducedMotion && !hovered) {
            setTrailerPlaying(true);
          }
        })
        .catch(() => {
          setTrailerUrl(null);
          setTrailerLoading(false);
        });
    }
  }, [activeIndex, items, autoPreview, trailerPlaying, reducedMotion, hovered]);

  // Auto-rotate
  useEffect(() => {
    if (!autoRotate || items.length <= 1 || reducedMotion) return;
    autoRotateRef.current = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((i) => (i + 1) % items.length);
    }, 7000);
    return () => {
      if (autoRotateRef.current) window.clearInterval(autoRotateRef.current);
    };
  }, [autoRotate, items.length, reducedMotion]);

  // Pause on hover
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onEnter = () => {
      setHovered(true);
      setTrailerPlaying(false);
      if (autoRotateRef.current) window.clearInterval(autoRotateRef.current);
    };
    const onLeave = () => {
      setHovered(false);
      if (autoRotate && items.length > 1 && !reducedMotion) {
        autoRotateRef.current = window.setInterval(() => {
          setDirection(1);
          setActiveIndex((i) => (i + 1) % items.length);
        }, 7000);
      }
      if (autoPreview && trailerUrl && !trailerPlaying) {
        setTrailerPlaying(true);
      }
    };
    container.addEventListener('mouseenter', onEnter);
    container.addEventListener('mouseleave', onLeave);
    return () => {
      container.removeEventListener('mouseenter', onEnter);
      container.removeEventListener('mouseleave', onLeave);
    };
  }, [autoRotate, autoPreview, items.length, reducedMotion, trailerUrl, trailerPlaying]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        setDirection(1);
        setActiveIndex((i) => (i + 1) % items.length);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onExplore(items[activeIndex]);
      } else if (e.key === 'm') {
        setMuted(!muted);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [items.length, activeIndex, onExplore, muted]);

  const handleIndexChange = useCallback(
    (newIndex: number) => {
      const dir: 1 | -1 = newIndex > activeIndex ? 1 : -1;
      setDirection(dir);
      setActiveIndex(newIndex);
    },
    [activeIndex]
  );

  const handleTrailerToggle = useCallback(() => {
    setTrailerPlaying((prev) => !prev);
  }, []);

  const handleMuteToggle = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const handleAskSkye = useCallback(() => {
    if (onAskSkye) onAskSkye(items[activeIndex]);
  }, [onAskSkye, items, activeIndex]);

  if (loading) {
    return (
      <div className="relative min-h-[70vh] flex items-center justify-center">
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, transparent 0%, var(--bg-void) 100%)'
        }} />
        <div className="container relative z-10 text-center animate-fade-in">
          <div className="skeleton skeleton-title mx-auto mb-6" style={{ width: '400px' }}></div>
          <div className="skeleton skeleton-text mx-auto mb-8" style={{ width: '600px' }}></div>
          <div className="flex items-center justify-center gap-4">
            <div className="skeleton h-12 w-48 rounded-xl"></div>
            <div className="skeleton h-12 w-48 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative min-h-[50vh] flex items-center justify-center">
        <div className="container text-center relative z-10">
          <div className="glass-frost rounded-2xl p-8 max-w-md mx-auto border border-[var(--border-gold)]">
            <div className="text-[var(--accent-gold)] text-4xl mb-4">⚠</div>
            <h2 className="font-display text-xl font-bold mb-2">Unable to Load</h2>
            <p className="text-[var(--text-secondary)] mb-6">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="btn btn-primary btn-md"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!items.length) return null;

  const currentItem = items[activeIndex];
  const prevItem = items[(activeIndex - 1 + items.length) % items.length];
  const nextItem = items[(activeIndex + 1) % items.length];

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden ${cinematicMode ? 'hero-cinematic' : ''}`}
      role="region"
      aria-label="Featured titles"
    >
      {/* Cinematic Background Layers */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {/* Backdrop Image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`backdrop-${currentItem.id}`}
            initial={backdropVariants.enter(-direction)}
            animate={backdropVariants.center}
            exit={backdropVariants.exit(direction)}
            transition={{ duration: 700, ease: CINEMA_EASE }}
            className="absolute inset-0"
            style={{
              backgroundImage: currentItem.backdropPath
                ? `url(https://image.tmdb.org/t/p/original${currentItem.backdropPath})`
                : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              filter: 'blur(60px) brightness(0.15)',
              transform: 'scale(1.15)',
            }}
          />
        </AnimatePresence>

        {/* Gradient Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(180deg,
                transparent 0%,
                transparent 30%,
                rgba(2,4,8,0.4) 55%,
                rgba(2,4,8,0.85) 75%,
                var(--bg-void) 100%
              ),
              linear-gradient(90deg,
                rgba(2,4,8,0.9) 0%,
                transparent 35%,
                transparent 65%,
                rgba(2,4,8,0.9) 100%
              ),
              radial-gradient(ellipse 60% 80% at 50% 40%,
                rgba(212,168,67,0.08) 0%,
                transparent 60%
              )
            `,
          }}
        />

        {/* Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: 'inset 0 -200px 200px -100px var(--bg-void), inset 0 100px 100px -50px rgba(0,0,0,0.5)',
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 -z-5 pointer-events-none overflow-hidden" aria-hidden="true">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.15, 0], scale: [0, 1, 0], y: [0, -100, -200] }}
            transition={{
              duration: 8 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.6,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full"
            style={{
              left: `${10 + (i * 7) % 80}%`,
              bottom: '-20px',
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              background: i % 3 === 0 ? 'var(--accent-gold)' : i % 3 === 1 ? 'var(--accent-cyan)' : 'var(--silver-300)',
              filter: 'blur(0.5px)',
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="container relative z-10 h-full flex items-end pb-20 lg:pb-32">
        <div className="w-full max-w-5xl">
          {/* Meta Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 500, delay: 100, ease: CINEMA_EASE }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="badge badge-gold glass-sheen">
              {currentItem.mediaType === 'tv' ? 'Series' : 'Film'}
            </span>
            {currentItem.adult && (
              <span className="badge badge-glass">18+</span>
            )}
            <span className="badge badge-glass ml-auto">
              {formatYear(currentItem.releaseDate ?? currentItem.firstAirDate)}
            </span>
          </motion.div>

          {/* Title & Description */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 600, delay: 200, ease: CINEMA_EASE }}
            className="space-y-5"
          >
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {currentItem.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)] text-sm">
              {currentItem.voteAverage > 0 && (
                <RatingBadge rating={currentItem.voteAverage} />
              )}
              <span className="font-mono text-[var(--text-muted)]">
                {currentItem.runtime ? formatRuntime(currentItem.runtime) : currentItem.episodeRunTime?.[0] ? `${currentItem.episodeRunTime[0]}m` : '—'}
              </span>
              {currentItem.genres?.length && (
                <>
                  <span className="text-[var(--text-dim)]">•</span>
                  <span className="font-medium">{currentItem.genres.slice(0, 3).join(', ')}</span>
                </>
              )}
            </div>

            <p className="text-lg sm:text-xl text-[var(--text-secondary)] max-w-3xl leading-relaxed">
              {currentItem.overview || 'No description available.'}
            </p>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 500, delay: 300, ease: CINEMA_EASE }}
            className="flex flex-wrap items-center gap-4 mt-8"
          >
            <button
              type="button"
              onClick={() => onExplore(currentItem)}
              className="btn btn-primary btn-lg glass-sheen-gold group"
              aria-label={`Explore ${currentItem.title}`}
            >
              <Play className="w-5 h-5" aria-hidden="true" />
              <span>Explore</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out-cubic" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onMoreInfo(currentItem)}
              className="btn btn-glass btn-lg"
              aria-label={`More info about ${currentItem.title}`}
            >
              <Info className="w-5 h-5" aria-hidden="true" />
              <span>More Info</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(currentItem)}
              className={`btn btn-lg ${isSaved(currentItem) ? 'btn-glass' : 'btn-glass'} flex items-center gap-2`}
              aria-label={isSaved(currentItem) ? `Remove ${currentItem.title} from My List` : `Add ${currentItem.title} to My List`}
              aria-pressed={isSaved(currentItem)}
            >
              <Bookmark className={`w-5 h-5 ${isSaved(currentItem) ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved(currentItem) ? 'Saved' : 'Save'}</span>
            </button>

            {onAskSkye && (
              <button
                type="button"
                onClick={handleAskSkye}
                className="btn btn-accent btn-lg glass-sheen"
                aria-label={`Ask Skye about ${currentItem.title}`}
              >
                <SkyeEmblem size="sm" alt="" />
                <span>Ask Skye</span>
              </button>
            )}

            {/* Trailer Controls */}
            {trailerUrl && (
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleTrailerToggle}
                  className={`btn btn-sm ${trailerPlaying ? 'btn-primary' : 'btn-glass'} glass-sheen`}
                  aria-label={trailerPlaying ? 'Pause trailer' : 'Play trailer'}
                  aria-pressed={trailerPlaying}
                >
                  {trailerPlaying ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-4 bg-current rounded animate-pulse" />
                      <span className="w-1.5 h-4 bg-current rounded animate-pulse" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-4 bg-current rounded animate-pulse" style={{ animationDelay: '300ms' }} />
                    </span>
                  ) : (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{trailerPlaying ? 'Playing' : 'Trailer'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleMuteToggle}
                  className="btn btn-glass btn-sm btn-icon"
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  aria-pressed={muted}
                >
                  {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
              </div>
            )}
          </motion.div>

          {/* Trailer Video Overlay */}
          {trailerPlaying && trailerUrl && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 200 }}
              className="absolute inset-0 z-20 flex items-center justify-center p-4"
              style={{ background: 'rgba(2,4,8,0.95)' }}
              onClick={() => setTrailerPlaying(false)}
              role="dialog"
              aria-modal="true"
              aria-label={`Trailer for ${currentItem.title}`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ duration: 300, ease: CINEMA_EASE }}
                className="relative w-full max-w-5xl aspect-video glass-crystal overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <iframe
                  src={`${trailerUrl}${trailerUrl.includes('?') ? '&' : '?'}autoplay=1&mute=${muted ? 1 : 0}&controls=1&modestbranding=1&rel=0&showinfo=0`}
                  title={`Trailer for ${currentItem.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                  style={{ background: 'var(--bg-void)' }}
                />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setTrailerPlaying(false); }}
                  className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full glass-frost flex items-center justify-center hover:bg-[var(--glass-ice)] transition-colors"
                  aria-label="Close trailer"
                >
                  <X className="w-6 h-6 text-[var(--text-secondary)]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleMuteToggle(); }}
                  className="absolute bottom-4 right-4 z-10 w-12 h-12 rounded-full glass-frost flex items-center justify-center hover:bg-[var(--glass-ice)] transition-colors"
                  aria-label={muted ? 'Unmute' : 'Mute'}
                >
                  {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Navigation Indicators */}
      {items.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
          <button
            type="button"
            onClick={() => handleIndexChange((activeIndex - 1 + items.length) % items.length)}
            className="btn btn-glass btn-icon btn-lg glass-sheen"
            aria-label="Previous"
            aria-disabled={items.length <= 1}
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Featured titles">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleIndexChange(i)}
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Go to ${items[i]?.title || `item ${i + 1}`}`}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ease-out-cubic ${
                  i === activeIndex
                    ? 'w-8 bg-[var(--accent-gold)] shadow-[0_0_12px_rgba(212,168,67,0.6)]'
                    : 'bg-[var(--text-dim)] hover:bg-[var(--text-secondary)]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleIndexChange((activeIndex + 1) % items.length)}
            className="btn btn-glass btn-icon btn-lg glass-sheen"
            aria-label="Next"
            aria-disabled={items.length <= 1}
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 800, delay: 1000 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[var(--text-dim)] animate-fade-in"
        style={{ animation: 'float 3s ease-in-out infinite' }}
      >
        <span className="text-xs font-medium tracking-widest uppercase">Explore More</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-6 flex items-center justify-center"
        >
          <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" aria-hidden="true" />
        </motion.div>
      </motion.div>
    </div>
  );
}