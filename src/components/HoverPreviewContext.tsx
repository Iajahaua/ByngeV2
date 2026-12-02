import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Check, Info, Play, Volume2, VolumeX } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { fetchTrailerPreview } from '../services/api';
import {
  computeHoverPreviewPosition,
  formatYear,
  type HoverPreviewPlacement,
} from '../utils/catalogLogic';
import { SkyeEmblem } from './ByngeLogo';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface HoverPreviewContextValue {
  schedulePreview: (item: MediaItem, anchorEl: HTMLElement) => void;
  cancelScheduledPreview: () => void;
  dismissPreview: () => void;
}

const noop = () => {};

const HoverPreviewContext = createContext<HoverPreviewContextValue>({
  schedulePreview: noop,
  cancelScheduledPreview: noop,
  dismissPreview: noop,
});

export function useHoverPreview(): HoverPreviewContextValue {
  return useContext(HoverPreviewContext);
}

interface HoverPreviewProviderProps {
  enabled: boolean;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye: (item: MediaItem) => void;
  children: React.ReactNode;
}

interface ActivePreviewState {
  item: MediaItem;
  placement: HoverPreviewPlacement;
}

function isFinePointerDesktop(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return (
    window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches &&
    window.innerWidth >= 768
  );
}

function buildYouTubeEmbedUrl(videoKey: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';
  return `https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&enablejsapi=1${origin}`;
}

export const HoverPreviewProvider: React.FC<HoverPreviewProviderProps> = ({
  enabled,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
  children,
}) => {
  const [active, setActive] = useState<ActivePreviewState | null>(null);
  const [trailerKeys, setTrailerKeys] = useState<string[]>([]);
  const [keyIndex, setKeyIndex] = useState(0);
  const [trailerType, setTrailerType] = useState<string | null>(null);
  const [videoVisible, setVideoVisible] = useState(false);
  const [muted, setMuted] = useState(true);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const isPointerOnCardRef = useRef(false);

  const trailerKey = trailerKeys[keyIndex] ?? null;

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const dismissPreview = useCallback(() => {
    clearTimers();
    isPointerOnCardRef.current = false;
    setActive(null);
    setTrailerKeys([]);
    setKeyIndex(0);
    setTrailerType(null);
    setVideoVisible(false);
    setMuted(true);
  }, [clearTimers]);

  const schedulePreview = useCallback(
    (item: MediaItem, anchorEl: HTMLElement) => {
      if (!enabled || !isFinePointerDesktop()) return;

      // Prefetch trailer metadata immediately on hover start so the key is cached before card opens
      fetchTrailerPreview(item.mediaType, item.id).catch(() => {});

      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }

      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        if (!anchorEl.isConnected) return;
        const rect = anchorEl.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const placement = computeHoverPreviewPosition(
          {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          },
          { width: window.innerWidth, height: window.innerHeight }
        );

        if (revealTimerRef.current !== null) {
          window.clearTimeout(revealTimerRef.current);
          revealTimerRef.current = null;
        }
        setTrailerKeys([]);
        setKeyIndex(0);
        setTrailerType(null);
        setVideoVisible(false);
        setMuted(true);
        setActive({ item, placement });
      }, 450);
    },
    [enabled]
  );

  const cancelScheduledPreview = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (!isPointerOnCardRef.current) {
        if (revealTimerRef.current !== null) {
          window.clearTimeout(revealTimerRef.current);
          revealTimerRef.current = null;
        }
        setActive(null);
        setTrailerKeys([]);
        setKeyIndex(0);
        setTrailerType(null);
        setVideoVisible(false);
        setMuted(true);
      }
    }, 170);
  }, []);

  // Dismiss immediately whenever disabled (modals, drawer, reduced motion, setting off)
  useEffect(() => {
    if (!enabled) {
      dismissPreview();
    }
  }, [enabled, dismissPreview]);

  // Dismiss on scroll (capture phase catches carousel horizontal scroll too), resize, or Escape
  useEffect(() => {
    if (!active) return;

    const handleScrollOrResize = () => dismissPreview();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissPreview();
    };

    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, dismissPreview]);

  // Resolve cached/live trailer keys when a preview card opens
  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    fetchTrailerPreview(active.item.mediaType, active.item.id)
      .then((res) => {
        if (cancelled) return;
        const keys =
          Array.isArray(res.keys) && res.keys.length > 0
            ? res.keys
            : res.key
              ? [res.key]
              : [];
        setTrailerKeys(keys);
        setKeyIndex(0);
        setTrailerType(res.type);
      })
      .catch(() => {
        if (cancelled) return;
        setTrailerKeys([]);
        setKeyIndex(0);
      });

    return () => {
      cancelled = true;
    };
  }, [active?.item.mediaType, active?.item.id]);

  // Reliable YouTube postMessage handshake polling (250ms) + fallback key rotation + clean HUD-free reveal.
  useEffect(() => {
    if (!trailerKey) return;

    let isPlaying = false;
    let hasEverPlayed = false;
    let handshakeConnected = false;
    let listenersAttached = false;
    let handshakeAttempts = 0;

    const clearReveal = () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };

    const tryNextKey = () => {
      isPlaying = false;
      clearReveal();
      setVideoVisible(false);
      setKeyIndex((prev) => (prev + 1 < trailerKeys.length ? prev + 1 : prev));
    };

    const scheduleReveal = () => {
      if (revealTimerRef.current === null) {
        revealTimerRef.current = window.setTimeout(() => {
          revealTimerRef.current = null;
          if (isPlaying) setVideoVisible(true);
        }, 5100);
      }
    };

    const sendHandshake = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      try {
        win.postMessage(
          JSON.stringify({ event: 'listening', id: 'hover-preview', channel: 'widget' }),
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

    const handshakeInterval = window.setInterval(() => {
      if (handshakeConnected || handshakeAttempts >= 28) {
        window.clearInterval(handshakeInterval);
        return;
      }
      handshakeAttempts += 1;
      sendHandshake();
    }, 250);

    const stallFallbackTimer = window.setTimeout(() => {
      if (!hasEverPlayed && keyIndex + 1 < trailerKeys.length) {
        tryNextKey();
      }
    }, 8000);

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
        isPlaying = false;
        clearReveal();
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
        // Explicitly paused: hide so pause HUD is never shown (do NOT hide on state === 3 buffering!)
        isPlaying = false;
        clearReveal();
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
              if (typeof data.info.currentTime === 'number' && data.info.currentTime >= 4.9) {
                clearReveal();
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
            data.info.currentTime >= 4.9
          ) {
            clearReveal();
            setVideoVisible(true);
          }
        } else if (data.event === 'onError') {
          tryNextKey();
        }
      } catch {
        // Ignore non-JSON postMessage frames
      }
    };

    window.addEventListener('message', handleMessage);
    sendHandshake();
    return () => {
      clearReveal();
      window.clearInterval(handshakeInterval);
      window.clearTimeout(stallFallbackTimer);
      window.removeEventListener('message', handleMessage);
    };
  }, [trailerKey, keyIndex, trailerKeys.length]);

  // Clean up timers on unmount
  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleIframeLoad = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 'hover-preview', channel: 'widget' }),
        '*'
      );
    } catch {
      // Ignore cross-origin handshake errors
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const saved = active ? isSaved(active.item) : false;

  const portalContent =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {active && (
              <motion.div
                key={`hover-preview-${active.item.mediaType}-${active.item.id}`}
                data-testid="hover-preview-card"
                role="dialog"
                aria-label={`Quick preview for ${active.item.title}`}
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  position: 'fixed',
                  left: active.placement.left,
                  top: active.placement.top,
                  width: active.placement.width,
                }}
                onMouseEnter={() => {
                  isPointerOnCardRef.current = true;
                  if (closeTimerRef.current !== null) {
                    window.clearTimeout(closeTimerRef.current);
                    closeTimerRef.current = null;
                  }
                }}
                onMouseLeave={() => {
                  isPointerOnCardRef.current = false;
                  cancelScheduledPreview();
                }}
                className="z-[52] rounded-2xl overflow-hidden bg-[#0B0E14]/96 backdrop-blur-2xl border border-white/[0.16] shadow-[0_32px_80px_-14px_rgba(0,0,0,0.96),0_0_0_1px_rgba(255,255,255,0.06)]"
              >
                {/* 16:9 Opaque Live Trailer / Cinematic Ken Burns Backdrop Stage */}
                <div
                  onClick={() => {
                    const item = active.item;
                    dismissPreview();
                    onSelectMedia(item);
                  }}
                  className="relative aspect-video w-full overflow-hidden bg-[#07090D] cursor-pointer"
                >
                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.07 }}
                    transition={{ duration: 9, ease: 'easeOut' }}
                    className={`w-full h-full transition-opacity duration-500 ${
                      videoVisible ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    <MediaArtwork
                      src={active.item.backdropPath || active.item.posterPath}
                      alt={`${active.item.title} preview backdrop`}
                      title={active.item.title}
                      aspect="backdrop"
                      className="w-full h-full"
                    />
                  </motion.div>

                  {trailerKey && (
                    <div
                      className={`absolute inset-0 overflow-hidden bg-[#07090D] transition-opacity duration-500 ${
                        videoVisible ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <iframe
                        key={trailerKey}
                        ref={iframeRef}
                        tabIndex={-1}
                        referrerPolicy="strict-origin-when-cross-origin"
                        src={buildYouTubeEmbedUrl(trailerKey)}
                        title={`${active.item.title} trailer preview`}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        onLoad={handleIframeLoad}
                        className="absolute inset-0 w-full h-full scale-[1.36] pointer-events-none select-none border-0"
                      />
                      {/* Physical touch/pointer shield so hovers/taps open details cleanly without ever waking YouTube's pause HUD */}
                      <div aria-hidden="true" className="absolute inset-0 z-[2] bg-transparent pointer-events-auto" />
                    </div>
                  )}

                  {/* Cinematic bottom fade blending into glass panel */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-transparent to-[#07090D]/20" />

                  {/* Subtle live preview indicator when trailer is actively playing */}
                  {videoVisible && (
                    <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#E2E6ED]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F1F3F6] animate-pulse" />
                      <span>{trailerType || 'Trailer'} Preview</span>
                    </div>
                  )}

                  {/* Mute / Unmute Audio Toggle (only shown when live video is actually playing) */}
                  {videoVisible && (
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={muted ? 'Unmute trailer preview' : 'Mute trailer preview'}
                      title={muted ? 'Unmute preview' : 'Mute preview'}
                      className="absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-[#07090D]/75 hover:bg-[#07090D]/95 text-[#F1F3F6] border border-white/20 backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      {muted ? (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                {/* Editorial Quick-Action Body */}
                <div className="p-4 pt-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const item = active.item;
                          dismissPreview();
                          onSelectMedia(item);
                        }}
                        className="h-9 px-4 rounded-xl bg-[#F1F3F6] hover:bg-white text-[#07090D] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>Explore</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleWatchlist(active.item)}
                        aria-label={
                          saved
                            ? `Remove ${active.item.title} from My List`
                            : `Add ${active.item.title} to My List`
                        }
                        aria-pressed={saved}
                        title={saved ? 'In My List' : 'Add to My List'}
                        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                          saved
                            ? 'bg-[#F1F3F6] text-[#07090D] border-white'
                            : 'bg-white/[0.06] text-[#E2E6ED] border-white/[0.14] hover:bg-white/[0.14] hover:text-white'
                        }`}
                      >
                        {saved ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const item = active.item;
                          dismissPreview();
                          onAskSkye(item);
                        }}
                        aria-label={`Ask Skye about ${active.item.title}`}
                        title={`Skye AI · ${active.item.title}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.06] border border-white/[0.16] hover:bg-white/[0.14] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                      >
                        <SkyeEmblem size="sm" alt="" className="border-white/25" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const item = active.item;
                        dismissPreview();
                        onSelectMedia(item);
                      }}
                      aria-label={`More info for ${active.item.title}`}
                      title="More Info"
                      className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.05] text-[#C7CDD6] hover:text-white hover:bg-white/[0.12] border border-white/[0.12] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      <Info className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F1F3F6] leading-snug line-clamp-1">
                      {active.item.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#C7CDD6]">
                      <span className="font-mono-num">{formatYear(active.item.releaseDate)}</span>
                      <span aria-hidden="true" className="text-white/25">·</span>
                      <RatingBadge rating={active.item.voteAverage} size="sm" />
                      {active.item.genres.slice(0, 2).map((genre) => (
                        <React.Fragment key={genre}>
                          <span aria-hidden="true" className="text-white/25">·</span>
                          <span className="text-[#9199A6]">{genre}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {active.item.overview && (
                    <p className="text-xs text-[#9199A6] leading-relaxed line-clamp-2">
                      {active.item.overview}
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <HoverPreviewContext.Provider
      value={{ schedulePreview, cancelScheduledPreview, dismissPreview }}
    >
      {children}
      {portalContent}
    </HoverPreviewContext.Provider>
  );
};
