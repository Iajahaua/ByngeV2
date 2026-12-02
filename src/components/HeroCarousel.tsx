import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MediaItem } from '../types/media';
import { fetchTrailerPreview } from '../services/api';
import { formatRuntime, formatYear } from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface HeroCarouselProps {
  items: MediaItem[];
  onExplore: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye?: (item: MediaItem) => void;
  autoRotate: boolean;
  autoPreview?: boolean;
  reducedMotion: boolean;
}

interface SlideState {
  index: number;
  direction: 1 | -1;
}

const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const backdropVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    scale: 1.045,
    x: direction * 28,
    zIndex: 2,
  }),
  center: {
    opacity: 1,
    scale: 1,
    x: 0,
    zIndex: 2,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0.99,
    scale: 1.025,
    x: direction * -18,
    zIndex: 1,
    transition: { duration: 0.96, ease: CINEMA_EASE },
  }),
};

const editorialVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 28,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * -22,
  }),
};

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  items,
  onExplore,
  onMoreInfo,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
  autoRotate,
  autoPreview = true,
  reducedMotion,
}) => {
  const [slide, setSlide] = useState<SlideState>({
    index: 0,
    direction: 1,
  });
  const [paused, setPaused] = useState(false);

  // Hero Live Trailer Auto-Preview state
  const [trailerKeys, setTrailerKeys] = useState<string[]>([]);
  const [keyIndex, setKeyIndex] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [userPreviewEnabled, setUserPreviewEnabled] = useState(true);
  const [videoVisible, setVideoVisible] = useState(false);
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const count = items.length;
  const safeIndex = count > 0 ? ((slide.index % count) + count) % count : 0;
  const current = items[safeIndex];
  const trailerKey = trailerKeys[keyIndex] ?? null;

  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );

  useEffect(() => {
    const onVisibilityChange = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Preload only the immediate next hero slide artwork & trailer to avoid burst requests on first paint
  useEffect(() => {
    if (typeof window === 'undefined' || items.length <= 1) return;
    const isPhone = window.innerWidth < 768;
    const nextItem = items[(safeIndex + 1) % items.length];
    if (!nextItem) return;

    const src = isPhone
      ? nextItem.posterPath || nextItem.backdropPath
      : nextItem.backdropPath || nextItem.posterPath;
    if (src) {
      const img = new window.Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.src = src;
    }
    if (!isPhone && autoPreview && !reducedMotion) {
      fetchTrailerPreview(nextItem.mediaType, nextItem.id).catch(() => {});
    }
  }, [items, safeIndex, autoPreview, reducedMotion]);

  const navigateTo = useCallback(
    (targetIdx: number, explicitDir?: 1 | -1) => {
      if (count <= 1) return;
      setSlide((prev) => {
        const currentIdx = ((prev.index % count) + count) % count;
        const normalizedTarget = ((targetIdx % count) + count) % count;
        if (normalizedTarget === currentIdx) return prev;
        const direction: 1 | -1 =
          explicitDir ?? (normalizedTarget > currentIdx ? 1 : -1);
        return {
          index: normalizedTarget,
          direction,
        };
      });
    },
    [count]
  );

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setSlide((prev) => {
      const currentIdx = ((prev.index % count) + count) % count;
      return {
        index: (currentIdx - 1 + count) % count,
        direction: -1,
      };
    });
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setSlide((prev) => {
      const currentIdx = ((prev.index % count) + count) % count;
      return {
        index: (currentIdx + 1) % count,
        direction: 1,
      };
    });
  }, [count]);

  // Fetch trailer keys & mount hidden pre-roll iframe immediately so YouTube finishes buffering & hiding its center HUD behind opacity-0
  useEffect(() => {
    setTrailerKeys([]);
    setKeyIndex(0);
    setPreviewPlaying(false);
    setVideoVisible(false);
    setMuted(true);
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    if (!current || !autoPreview || reducedMotion) return;
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      window.innerWidth < 768
    ) {
      return;
    }

    let cancelled = false;

    fetchTrailerPreview(current.mediaType, current.id)
      .then((res) => {
        if (cancelled) return;
        const keys =
          Array.isArray(res.keys) && res.keys.length > 0
            ? res.keys
            : res.key
              ? [res.key]
              : [];
        if (keys.length === 0) return;
        setTrailerKeys(keys);
        setKeyIndex(0);
        if (userPreviewEnabled) {
          setPreviewPlaying(true);
        }
      })
      .catch(() => {
        // Silently remain on crisp static backdrop
      });

    return () => {
      cancelled = true;
    };
  }, [current?.mediaType, current?.id, autoPreview, reducedMotion, userPreviewEnabled]);

  // Reliable YouTube postMessage handshake polling (250ms until connected) + fallback key rotation on embed error.
  // Reveals video ONLY after YouTube's center pause HUD (including touchscreen ytp-touch-mode ~4.8s fade) is 100% gone.
  useEffect(() => {
    if (!previewPlaying || !trailerKey) return;

    let isPlaying = false;
    let hasEverPlayed = false;
    let handshakeConnected = false;
    let listenersAttached = false;
    let handshakeAttempts = 0;

    const clearRevealTimer = () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };

    const tryNextKey = () => {
      isPlaying = false;
      clearRevealTimer();
      setVideoVisible(false);
      setKeyIndex((prev) => (prev + 1 < trailerKeys.length ? prev + 1 : prev));
    };

    const scheduleReveal = () => {
      if (revealTimerRef.current === null) {
        revealTimerRef.current = window.setTimeout(() => {
          revealTimerRef.current = null;
          if (isPlaying) setVideoVisible(true);
        }, 5400);
      }
    };

    const sendHandshake = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      try {
        win.postMessage(
          JSON.stringify({ event: 'listening', id: 'hero-preview', channel: 'widget' }),
          '*'
        );
      } catch {
        // Ignore cross-origin handshake errors
      }
    };

    const attachListenersOnce = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      try {
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
          '*'
        );
        win.postMessage(
          JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'] }),
          '*'
        );
      } catch {
        // Ignore cross-origin command errors
      }
    };

    // Poll listening handshake every 250ms (matches YouTube's official widgetapi) so it never gets dropped on slow iframe init
    const handshakeInterval = window.setInterval(() => {
      if (handshakeConnected || handshakeAttempts >= 28) {
        window.clearInterval(handshakeInterval);
        return;
      }
      handshakeAttempts += 1;
      sendHandshake();
    }, 250);

    // If video #1 stalls or is silently blocked from ever starting, auto-try fallback trailer key after 8.5s
    const stallFallbackTimer = window.setTimeout(() => {
      if (!hasEverPlayed && keyIndex + 1 < trailerKeys.length) {
        tryNextKey();
      }
    }, 8500);

    const markPlaying = () => {
      isPlaying = true;
      if (!hasEverPlayed) {
        hasEverPlayed = true;
        window.clearTimeout(stallFallbackTimer);
      }
    };

    const handlePlayerState = (state: number) => {
      if (state === 1) {
        markPlaying();
        scheduleReveal();
      } else if (state === 0) {
        // Ended: hide immediately before YouTube shows end-screen/replay HUD, then silently restart
        isPlaying = false;
        clearRevealTimer();
        setVideoVisible(false);
        try {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }),
            '*'
          );
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
            '*'
          );
        } catch {
          // Ignore cross-origin postMessage errors
        }
      } else if (state === 2) {
        // Explicitly paused: hide so pause HUD is never shown (do NOT hide on state === 3 adaptive-bitrate buffering!)
        isPlaying = false;
        clearRevealTimer();
        setVideoVisible(false);
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube.com' &&
        event.origin !== 'https://www.youtube-nocookie.com'
      ) {
        return;
      }
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) {
        return;
      }
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!data || typeof data !== 'object') return;

        if (!handshakeConnected) {
          handshakeConnected = true;
          window.clearInterval(handshakeInterval);
          attachListenersOnce();
        }

        if (data.event === 'onStateChange' && typeof data.info === 'number') {
          handlePlayerState(data.info);
        } else if (data.event === 'infoDelivery' && data.info) {
          if (typeof data.info.playerState === 'number') {
            if (data.info.playerState === 1) {
              markPlaying();
              if (typeof data.info.currentTime === 'number' && data.info.currentTime >= 5.2) {
                clearRevealTimer();
                setVideoVisible(true);
              } else {
                scheduleReveal();
              }
            } else {
              handlePlayerState(data.info.playerState);
            }
          } else if (
            isPlaying &&
            typeof data.info.currentTime === 'number' &&
            data.info.currentTime >= 5.2
          ) {
            clearRevealTimer();
            setVideoVisible(true);
          }
        } else if (data.event === 'onError') {
          tryNextKey();
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    sendHandshake();
    return () => {
      clearRevealTimer();
      window.clearInterval(handshakeInterval);
      window.clearTimeout(stallFallbackTimer);
      window.removeEventListener('message', handleMessage);
    };
  }, [previewPlaying, trailerKey, keyIndex, trailerKeys.length]);

  const isAutoRotating =
    autoRotate && !reducedMotion && !paused && !tabHidden && count > 1 && !(videoVisible && !muted);
  const intervalMs = autoPreview && userPreviewEnabled ? 16000 : 8500;

  // Pause hero slide auto-rotation while hovered, focused, or actively unmuted
  useEffect(() => {
    if (!isAutoRotating) return;
    const timer = window.setInterval(() => {
      goNext();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isAutoRotating, intervalMs, goNext]);

  if (!current) return null;

  const saved = isSaved(current);

  const handleIframeLoad = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 'hero-preview', channel: 'widget' }),
        '*'
      );
    } catch {
      // Ignore cross-origin handshake errors
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextMuted ? 'mute' : 'unMute',
          args: [],
        }),
        '*'
      );
    } catch {
      // Ignore postMessage cross-origin hiccups
    }
  };

  const handleTogglePreview = () => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (previewPlaying) {
      setPreviewPlaying(false);
      setUserPreviewEnabled(false);
      setVideoVisible(false);
      setMuted(true);
    } else if (trailerKey) {
      setUserPreviewEnabled(true);
      setVideoVisible(false);
      setMuted(true);
      setPreviewPlaying(true);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX === 'number') {
      const delta = endX - touchStartXRef.current;
      if (Math.abs(delta) > 48) {
        if (delta < 0) goNext();
        else goPrev();
      }
    }
    touchStartXRef.current = null;
  };

  const originParam =
    typeof window !== 'undefined' && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';

  return (
    <section
      aria-label="Featured cinema showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[520px] h-[72svh] sm:h-[76vh] max-h-[780px] overflow-hidden bg-[#07090D]"
    >
      {/* Overlapping GPU-Composited Artwork Cross-Dissolve: portrait poster on phones (zero side crop, starts cleanly below 54px top bar), widescreen 16:9 backdrop on desktop */}
      <div
        className={`absolute inset-x-0 top-[54px] bottom-0 md:top-0 overflow-hidden bg-[#07090D] transition-opacity duration-700 ease-out ${
          videoVisible ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <AnimatePresence initial={false} custom={slide.direction}>
          <motion.div
            key={`${current.mediaType}-${current.id}`}
            custom={slide.direction}
            variants={reducedMotion ? undefined : backdropVariants}
            initial={reducedMotion ? { opacity: 0, zIndex: 2 } : 'enter'}
            animate={reducedMotion ? { opacity: 1, zIndex: 2 } : 'center'}
            exit={
              reducedMotion
                ? { opacity: 1, zIndex: 1, transition: { duration: 0.22 } }
                : 'exit'
            }
            transition={{
              opacity: { duration: reducedMotion ? 0.2 : 0.9, ease: CINEMA_EASE },
              scale: { duration: reducedMotion ? 0.01 : 1.05, ease: CINEMA_EASE },
              x: { duration: reducedMotion ? 0.01 : 1.05, ease: CINEMA_EASE },
            }}
            className="pointer-events-none absolute inset-0 overflow-hidden transform-gpu will-change-transform"
          >
            {current.backdropPath || current.posterPath ? (
              <picture className="block w-full h-full">
                {current.posterPath && (
                  <source media="(max-width: 767px)" srcSet={current.posterPath} />
                )}
                <motion.img
                  src={current.backdropPath || current.posterPath || ''}
                  alt={`${current.title} cinematic artwork`}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  initial={reducedMotion ? false : { scale: 1 }}
                  animate={reducedMotion ? undefined : { scale: 1.05 }}
                  transition={{ duration: 12, ease: 'easeOut' }}
                  className="w-full h-full object-cover object-top md:object-center select-none transform-gpu will-change-transform"
                />
              </picture>
            ) : (
              <MediaArtwork
                src={null}
                alt={`${current.title} cinematic backdrop`}
                title={current.title}
                aspect="backdrop"
                priority
                className="w-full h-full"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 100% Opaque Widescreen Muted Trailer Layer (desktop only; exact 16:9 container-cover math so top/faces are never over-cropped) */}
      {autoPreview && previewPlaying && trailerKey && (
        <div
          className={`[container-type:size] select-none absolute inset-0 z-[3] overflow-hidden bg-[#07090D] transition-opacity duration-700 ease-out ${
            videoVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <iframe
            key={trailerKey}
            ref={iframeRef}
            tabIndex={-1}
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&enablejsapi=1${originParam}`}
            title={`${current.title} live hero trailer`}
            allow="autoplay; encrypted-media; picture-in-picture"
            onLoad={handleIframeLoad}
            className="pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[max(106cqw,245cqh)] h-[max(138cqh,59.625cqw)] border-0"
          />
          {/* Transparent physical touch/pointer shield so stray hovers or touchscreen taps NEVER wake YouTube's pause HUD */}
          <div aria-hidden="true" className="absolute inset-0 z-[2] bg-transparent pointer-events-auto" />
        </div>
      )}

      {/* Permanent Rock-Steady Cinematic Readability Scrims (lighter upper veil on mobile so portrait poster stays vivid) */}
      <div className="pointer-events-none absolute inset-0 z-[4] hidden md:block bg-gradient-to-r from-[#07090D]/95 via-[#07090D]/55 to-transparent" />
      <div className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-t from-[#07090D] via-[#07090D]/72 sm:via-[#07090D]/40 to-transparent" />

      {/* Editorial Content Layer */}
      <div className="relative z-10 h-full max-w-[1380px] mx-auto px-4 sm:px-5 md:px-10 flex flex-col justify-end pb-10 sm:pb-14 md:pb-16 pt-20 md:pt-12">
        <div className="relative min-h-[220px] sm:min-h-[268px] flex items-end">
          <AnimatePresence mode="popLayout" initial={false} custom={slide.direction}>
            <motion.div
              key={`meta-${current.mediaType}-${current.id}`}
              custom={slide.direction}
              variants={reducedMotion ? undefined : editorialVariants}
              initial={reducedMotion ? { opacity: 0 } : 'enter'}
              animate={reducedMotion ? { opacity: 1 } : 'center'}
              exit={reducedMotion ? { opacity: 0 } : 'exit'}
              transition={{ duration: reducedMotion ? 0.18 : 0.6, ease: CINEMA_EASE }}
              className="w-full max-w-2xl will-change-transform"
            >
              {/* Unboxed editorial metadata line */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs md:text-[13px] text-[#C7CDD6] mb-2.5 sm:mb-3.5 tracking-wide">
                <span className="font-medium text-[#F1F3F6]">
                  {current.mediaType === 'tv' ? 'Featured Series' : 'Featured Film'}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="font-mono-num">{formatYear(current.releaseDate)}</span>
                {current.genres.slice(0, 2).map((genre) => (
                  <React.Fragment key={genre}>
                    <span aria-hidden="true" className="text-white/30">·</span>
                    <span>{genre}</span>
                  </React.Fragment>
                ))}
                {current.runtime ? (
                  <>
                    <span aria-hidden="true" className="text-white/30">·</span>
                    <span className="font-mono-num">{formatRuntime(current.runtime)}</span>
                  </>
                ) : null}
                <span aria-hidden="true" className="text-white/30">·</span>
                <RatingBadge rating={current.voteAverage} size="sm" />
              </div>

              <h1
                className="font-display text-[32px] sm:text-5xl lg:text-6xl font-bold tracking-[-0.025em] text-[#F1F3F6] leading-[1.06] mb-3 sm:mb-4"
                style={{ textWrap: 'balance' }}
              >
                {current.title}
              </h1>

              <p className="text-[13px] sm:text-base text-[#C7CDD6]/90 leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-xl mb-5 sm:mb-7">
                {current.overview}
              </p>

              {/* Primary & Secondary Actions (stays cleanly on 1 line even on 360–390px phones) */}
              <div className="flex items-center gap-2 sm:gap-3">
                <GlassButton
                  variant="primary"
                  size="lg"
                  onClick={() => onExplore(current)}
                  className="h-11 sm:h-12 px-4 sm:px-6 text-xs sm:text-sm whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore</span>
                </GlassButton>
                <GlassButton
                  variant="glass"
                  size="lg"
                  onClick={() => onMoreInfo(current)}
                  className="h-11 sm:h-12 px-3.5 sm:px-6 text-xs sm:text-sm whitespace-nowrap"
                >
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>More Info</span>
                </GlassButton>
                {onAskSkye && (
                  <GlassButton
                    variant="glass"
                    size="icon"
                    className="h-11 w-11 sm:h-12 sm:w-12 rounded-full p-0 shrink-0"
                    onClick={() => onAskSkye(current)}
                    aria-label={`Ask Skye about ${current.title}`}
                    title={`Skye AI · ${current.title}`}
                  >
                    <SkyeEmblem size="md" alt="" className="border-white/25" />
                  </GlassButton>
                )}
                <GlassButton
                  variant="glass"
                  size="icon"
                  className="h-11 w-11 sm:h-12 sm:w-12 shrink-0"
                  onClick={() => onToggleWatchlist(current)}
                  aria-label={
                    saved
                      ? `Remove ${current.title} from My List`
                      : `Add ${current.title} to My List`
                  }
                  aria-pressed={saved}
                >
                  {saved ? (
                    <Check className="w-4 h-4 text-[#F1F3F6]" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-4 h-4 text-[#C7CDD6]" aria-hidden="true" />
                  )}
                </GlassButton>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Carousel Controls, Trailer Audio/Preview Toggles & Smooth Progress Indicators */}
        <div className="mt-6 lg:mt-0 lg:absolute lg:bottom-14 lg:right-10 flex items-center justify-between lg:justify-end gap-4">
          {count > 1 && (
            <div className="flex items-center gap-2" role="tablist" aria-label="Featured slides">
              {items.map((item, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={`${item.mediaType}-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show featured title ${item.title}`}
                    onClick={() => navigateTo(idx)}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                      isActive
                        ? 'w-11 bg-white/22'
                        : 'w-2.5 bg-white/25 hover:bg-white/50'
                    }`}
                  >
                    {isActive &&
                      (isAutoRotating ? (
                        <motion.span
                          key={`progress-${safeIndex}-${intervalMs}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: intervalMs / 1000,
                            ease: 'linear',
                          }}
                          className="absolute inset-0 origin-left rounded-full bg-[#F1F3F6]"
                        />
                      ) : (
                        <span className="absolute inset-0 rounded-full bg-[#F1F3F6]" />
                      ))}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Live Trailer Audio & Preview Toggle Controls (shown on desktop when trailer exists) */}
            {autoPreview && trailerKey && (
              <>
                {videoVisible && (
                  <GlassButton
                    variant="glass"
                    size="icon"
                    onClick={handleToggleMute}
                    aria-label={muted ? 'Unmute hero trailer' : 'Mute hero trailer'}
                    title={muted ? 'Unmute trailer' : 'Mute trailer'}
                  >
                    {muted ? (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </GlassButton>
                )}
                <GlassButton
                  variant="glass"
                  size="icon"
                  onClick={handleTogglePreview}
                  aria-label={previewPlaying ? 'Pause hero trailer preview' : 'Play hero trailer preview'}
                  title={previewPlaying ? 'Turn off trailer preview' : 'Play trailer preview'}
                >
                  {previewPlaying ? (
                    <Video className="w-4 h-4 text-[#F1F3F6]" aria-hidden="true" />
                  ) : (
                    <VideoOff className="w-4 h-4 text-[#9199A6]" aria-hidden="true" />
                  )}
                </GlassButton>
              </>
            )}

            {count > 1 && (
              <>
                <GlassButton
                  variant="glass"
                  size="icon"
                  onClick={goPrev}
                  aria-label="Previous featured title"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </GlassButton>
                <GlassButton
                  variant="glass"
                  size="icon"
                  onClick={goNext}
                  aria-label="Next featured title"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </GlassButton>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
