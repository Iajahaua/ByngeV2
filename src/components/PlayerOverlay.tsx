import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Maximize2,
  Minimize2,
  PlayCircle,
} from 'lucide-react';
import type { MediaDetails, StreamingProvider, VideoItem } from '../types/media';
import { formatYear } from '../utils/catalogLogic';
import { GlassButton } from './GlassButton';

interface PlayerOverlayProps {
  media: MediaDetails;
  video: VideoItem | null;
  providers: StreamingProvider[];
  onClose: () => void;
}

export const PlayerOverlay: React.FC<PlayerOverlayProps> = ({
  media,
  video,
  providers,
  onClose,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [embedError, setEmbedError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const enabledProviders = providers.filter((p) => p.enabled);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [onClose]);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted by iframe permissions
    }
  };

  const youtubeEmbedUrl =
    video && video.site === 'YouTube'
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.key)}?rel=0&modestbranding=1`
      : null;

  const overlay = (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`BYNGE Playback Stage — ${media.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[70] bg-[#07090D] flex flex-col"
    >
      {/* Top Playback Control Bar */}
      <div className="flex items-center justify-between gap-4 px-5 md:px-10 h-16 border-b border-white/[0.1] bg-[#0B0E14] shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <GlassButton variant="glass" size="sm" onClick={onClose}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Details</span>
          </GlassButton>
          <div className="min-w-0 hidden sm:block">
            <h2 className="font-display text-sm font-semibold text-[#F1F3F6] truncate">
              {media.title}
            </h2>
            <p className="text-xs text-[#9199A6] truncate">
              {video ? `${video.name} · Official YouTube Preview` : 'External Streaming Navigation'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {youtubeEmbedUrl && (
            <GlassButton
              variant="glass"
              size="sm"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </GlassButton>
          )}
        </div>
      </div>

      {/* Main Stage */}
      <div className="flex-1 overflow-y-auto px-5 md:px-10 py-8 flex flex-col items-center justify-center">
        <div
          ref={stageRef}
          className="w-full max-w-5xl aspect-video rounded-2xl overflow-hidden bg-[#0A0D14] border border-white/[0.14] relative shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]"
        >
          {youtubeEmbedUrl && !embedError ? (
            <>
              {!iframeLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0A0D14] text-[#9199A6]">
                  <PlayCircle className="w-10 h-10 text-[#C7CDD6] animate-pulse" aria-hidden="true" />
                  <span className="text-xs tracking-wide">Preparing authorized trailer stream...</span>
                </div>
              )}
              <iframe
                src={youtubeEmbedUrl}
                title={`${media.title} — ${video?.name || 'Trailer'}`}
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                onLoad={() => setIframeLoaded(true)}
                onError={() => setEmbedError(true)}
              />
            </>
          ) : (
            <div className="w-full h-full p-8 md:p-12 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#0F141E] via-[#0A0D14] to-[#07090D]">
              <AlertCircle className="w-10 h-10 text-[#9199A6] mb-4" aria-hidden="true" />
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] mb-2">
                {embedError
                  ? 'Embedded preview could not be loaded'
                  : 'Authorized playback requires external navigation'}
              </h3>
              <p className="text-sm text-[#9199A6] max-w-lg leading-relaxed mb-7">
                BYNGE only embeds provider-authorized media streams. Continue to one of your configured external streaming platforms below or open the official trailer directly if available.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {video && video.site === 'YouTube' && (
                  <a
                    href={`https://www.youtube.com/watch?v=${encodeURIComponent(video.key)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-5 rounded-xl bg-[#F1F3F6] text-[#07090D] text-sm font-semibold inline-flex items-center gap-2 hover:bg-white transition-colors"
                  >
                    <span>Open on YouTube</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                {enabledProviders.map((provider) => (
                  <a
                    key={provider.id}
                    href={provider.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-5 rounded-xl glass-surface text-sm font-medium text-[#F1F3F6] inline-flex items-center gap-2 hover:bg-white/[0.12] transition-colors"
                  >
                    <span>Open {provider.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#9199A6]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Playback Information */}
        <div className="w-full max-w-5xl mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9199A6]">
          <div>
            <span className="text-[#E2E6ED] font-medium">{media.title}</span>
            <span className="mx-2 text-white/25">·</span>
            <span className="font-mono-num">{formatYear(media.releaseDate)}</span>
            <span className="mx-2 text-white/25">·</span>
            <span>{media.genres.join(', ')}</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span>External Hubs:</span>
            {enabledProviders.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C7CDD6] hover:text-white inline-flex items-center gap-1 underline underline-offset-4 decoration-white/20"
              >
                <span>{p.name}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (typeof document === 'undefined') return overlay;
  return createPortal(overlay, document.body);
};
