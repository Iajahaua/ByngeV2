import React, { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Bookmark,
  Film,
  Tv,
} from 'lucide-react';
import type { MediaItem, StreamingProvider, HubPreset } from '../types/media';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';
import { formatRuntime, formatYear } from '../utils/catalogLogic';

interface ContentStripProps {
  type: 'grid' | 'landscape' | 'top10' | 'hubs' | 'providers';
  title: string;
  subtitle?: string;
  items?: MediaItem[];
  onSelect?: (item: MediaItem) => void;
  onToggleWatchlist?: (item: MediaItem) => void;
  isSaved?: (item: MediaItem) => boolean;
  onViewAll?: () => void;
  density?: 'comfortable' | 'compact' | 'cinematic';
  // Hubs
  indianSample?: MediaItem[];
  animeSample?: MediaItem[];
  koreanSample?: MediaItem[];
  thrillerSample?: MediaItem[];
  acclaimedTvSample?: MediaItem[];
  trendingSample?: MediaItem[];
  onSelectHub?: (preset: HubPreset) => void;
  // Top 10
  trending?: MediaItem[];
  popularMovies?: MediaItem[];
  popularTv?: MediaItem[];
  // Providers
  providers?: StreamingProvider[];
  onManageProviders?: () => void;
}

const stripVariants = {
  container: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  },
  item: {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
  },
};

export const ContentStrip: React.FC<ContentStripProps> = ({
  type,
  title,
  subtitle,
  items = [],
  onSelect,
  onToggleWatchlist,
  isSaved,
  onViewAll,
  density = 'comfortable',
  indianSample,
  animeSample,
  koreanSample,
  thrillerSample,
  acclaimedTvSample,
  trendingSample,
  onSelectHub,
  trending: top10Trending,
  popularMovies,
  popularTv,
  providers,
  onManageProviders,
}) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isHorizontal = type === 'grid' || type === 'landscape' || type === 'top10';

  const scrollLeft = useCallback(() => {
    containerRef.current?.scrollBy({ left: -320, behavior: 'smooth' });
  }, []);

  const scrollRight = useCallback(() => {
    containerRef.current?.scrollBy({ left: 320, behavior: 'smooth' });
  }, []);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollPosition(containerRef.current.scrollLeft);
    }
  }, []);

  const canScrollLeft = scrollPosition > 10;
  const canScrollRight = containerRef.current
    ? scrollPosition < containerRef.current.scrollWidth - containerRef.current.clientWidth - 10
    : false;

  // Hub presets
  const hubPresets: HubPreset[] = [
    { id: 'indian', label: 'Indian Cinema', emoji: '🇮🇳', genreId: null, language: 'hi', mediaType: 'movie', sample: indianSample?.[0] },
    { id: 'anime', label: 'Anime', emoji: '🇯🇵', genreId: 16, language: 'ja', mediaType: 'tv', sample: animeSample?.[0] },
    { id: 'korean', label: 'K-Drama', emoji: '🇰🇷', genreId: null, language: 'ko', mediaType: 'tv', sample: koreanSample?.[0] },
    { id: 'thriller', label: 'Thrillers', emoji: '🔪', genreId: 53, language: 'all', mediaType: 'movie', sample: thrillerSample?.[0] },
    { id: 'acclaimed', label: 'Prestige TV', emoji: '🏆', genreId: null, language: 'all', mediaType: 'tv', sample: acclaimedTvSample?.[0] },
    { id: 'trending', label: 'Trending', emoji: '📈', genreId: null, language: 'all', mediaType: 'all', sample: trendingSample?.[0] },
  ].filter((h) => h.sample);

  // Top 10 items
  const top10Items: MediaItem[] = [
    ...top10Trending.slice(0, 4),
    ...popularMovies.slice(0, 3),
    ...popularTv.slice(0, 3),
  ].slice(0, 10);

  const renderItem = (item: MediaItem, index: number, isTop10 = false) => {
    const saved = isSaved?.(item) ?? false;
    const isLandscape = type === 'landscape';

    return (
      <motion.div
        key={`${item.mediaType}-${item.id}`}
        variants={stripVariants.item}
        className={`relative group cursor-pointer ${isLandscape ? 'w-[340px] sm:w-[380px] flex-shrink-0' : 'w-[200px] sm:w-[220px] flex-shrink-0'}`}
        onClick={() => onSelect?.(item)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(item); } }}
        tabIndex={0}
        role="button"
        aria-label={item.title}
      >
        {/* Poster/Backdrop */}
        <div className="relative overflow-hidden rounded-xl" style={{ aspectRatio: isLandscape ? '16/9' : '2/3' }}>
          <MediaArtwork
            item={item}
            size={isLandscape ? 'landscape' : 'poster'}
            priority={index < 3}
            className="transition-transform duration-700 ease-out-quart group-hover:scale-105"
          />

          {/* Top 10 Rank Badge */}
          {isTop10 && (
            <div className="absolute top-3 left-3 z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.08, type: 'spring', stiffness: 200, damping: 15 }}
                className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-[var(--text-on-gold)]"
                style={{
                  background: index < 3
                    ? 'linear-gradient(135deg, var(--accent-gold), #c4953a)'
                    : 'linear-gradient(135deg, var(--silver-300), var(--silver-500))',
                  boxShadow: index < 3 ? '0 4px 20px -4px var(--accent-gold-glow)' : 'none',
                }}
              >
                {index + 1}
              </motion.div>
            </div>
          )}

          {/* Rating Badge */}
          {item.voteAverage > 0 && !isTop10 && (
            <div className="absolute top-3 right-3 z-10">
              <RatingBadge rating={item.voteAverage} size="sm" />
            </div>
          )}

          {/* Media Type Badge */}
          {!isTop10 && (
            <div className="absolute bottom-3 left-3 z-10">
              <span className="badge badge-glass glass-sheen">
                {item.mediaType === 'tv' ? <Tv className="w-3 h-3" /> : <Film className="w-3 h-3" />}
              </span>
            </div>
          )}

          {/* Save Button Overlay */}
          {onToggleWatchlist && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); onToggleWatchlist?.(item); }}
              className="absolute bottom-3 right-3 z-10 w-10 h-10 rounded-full glass-frost flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:glass-ice hover:bg-[var(--accent-gold-dim)] hover:border-[var(--border-gold)] hover:text-[var(--accent-gold)] focus:opacity-100 focus:glass-ice"
              aria-label={saved ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
              aria-pressed={saved}
            >
              <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-void)]/90 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Info */}
        {!isLandscape && (
          <div className="mt-3 space-y-1.5 text-left">
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
              {item.title}
            </h3>
            <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs">
              <span className="font-mono">{formatYear(item.releaseDate ?? item.firstAirDate)}</span>
              {item.voteAverage > 0 && (
                <>
                  <span className="text-[var(--accent-gold)]">★</span>
                  <span className="font-mono">{item.voteAverage.toFixed(1)}</span>
                </>
              )}
            </div>
          </div>
        )}

        {isLandscape && (
          <div className="mt-4 space-y-2 text-left">
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] truncate">
              {item.title}
            </h3>
            <p className="text-[var(--text-secondary)] text-sm line-clamp-2">{item.overview?.slice(0, 120)}…</p>
            <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)] text-xs">
              <span className="font-mono">{formatYear(item.releaseDate ?? item.firstAirDate)}</span>
              {item.voteAverage > 0 && (
                <>
                  <span className="text-[var(--accent-gold)]">★</span>
                  <span className="font-mono">{item.voteAverage.toFixed(1)}</span>
                </>
              )}
              {item.runtime && <span className="font-mono">{formatRuntime(item.runtime)}</span>}
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  const renderHubCard = (hub: HubPreset) => (
    <motion.div
      key={hub.id}
      variants={stripVariants.item}
      className="relative group cursor-pointer w-[280px] flex-shrink-0"
      onClick={() => onSelectHub?.(hub)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectHub?.(hub); } }}
      tabIndex={0}
      role="button"
      aria-label={`Explore ${hub.label}`}
    >
      <div className="relative overflow-hidden rounded-xl glass-frost border border-[var(--border-subtle)] transition-all duration-500 hover:glass-ice hover:border-[var(--border-gold)]" style={{ aspectRatio: '4/3' }}>
        {hub.sample?.backdropPath ? (
          <MediaArtwork
            item={hub.sample}
            size="landscape"
            className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out-quart group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-6xl">{hub.emoji}</div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-void)]/95 via-[var(--bg-void)]/60 to-transparent" />
        <div className="absolute inset-0 bg-[var(--accent-gold-dim)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{hub.emoji}</span>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{hub.label}</h3>
          </div>
          <p className="text-[var(--text-secondary)] text-sm">Explore curated selections</p>
        </div>

        <Compass className="absolute top-4 right-4 w-6 h-6 text-[var(--text-dim)] group-hover:text-[var(--accent-gold)] transition-colors opacity-0 group-hover:opacity-100" />
      </div>
    </motion.div>
  );

  const renderProviderCard = (provider: StreamingProvider) => (
    <motion.div
      key={provider.id}
      variants={stripVariants.item}
      className="relative group cursor-pointer w-[200px] sm:w-[220px] flex-shrink-0"
      onClick={() => {}} // Navigate to provider page
      tabIndex={0}
      role="button"
    >
      <div className="relative overflow-hidden rounded-xl glass-frost border border-[var(--border-subtle)] transition-all duration-500 hover:glass-ice hover:border-[var(--border-gold)]" style={{ aspectRatio: '1/1' }}>
        {provider.logoPath ? (
          <img
            src={`https://image.tmdb.org/t/p/w300${provider.logoPath}`}
            alt={provider.name}
            className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-500 group-hover:scale-110"
            style={{ filter: 'grayscale(100%) brightness(1.2)' }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-4xl font-display font-bold text-[var(--text-dim)]">{provider.name.slice(0, 2)}</div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-void)]/90 via-transparent to-transparent" />

        {provider.enabled && (
          <div className="absolute top-3 right-3 z-10">
            <span className="badge badge-gold glass-sheen">Active</span>
          </div>
        )}
      </div>
      <div className="mt-3 text-center">
        <h4 className="font-medium text-sm text-[var(--text-primary)] truncate">{provider.name}</h4>
        <p className="text-[var(--text-muted)] text-xs">{provider.regions?.slice(0, 2).join(', ')}</p>
      </div>
    </motion.div>
  );

  return (
    <section className="relative py-4 animate-slide-up" aria-labelledby={`${type}-title`}>
      {/* Section Header */}
      <div className="container flex items-end justify-between gap-4 mb-6">
        <div>
          <h2 id={`${type}-title`} className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[var(--text-secondary)] text-base mt-1 font-medium">{subtitle}</p>
          )}
        </div>

        {(onViewAll || onManageProviders) && (
          <button
            type="button"
            onClick={onViewAll || onManageProviders}
            className="btn btn-ghost btn-sm text-[var(--text-secondary)] hover:text-[var(--accent-gold)] flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="container relative">
        {/* Scroll Buttons for Horizontal Strips */}
        {isHorizontal && (
          <>
            <button
              type="button"
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-20 w-12 h-12 rounded-full glass-frost flex items-center justify-center opacity-0 group-hover:opacity-100 hover:glass-ice hover:border-[var(--border-gold)] transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5 text-[var(--text-secondary)]" />
            </button>

            <button
              type="button"
              onClick={scrollRight}
              disabled={!canScrollRight}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-20 w-12 h-12 rounded-full glass-frost flex items-center justify-center opacity-0 group-hover:opacity-100 hover:glass-ice hover:border-[var(--border-gold)] transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5 text-[var(--text-secondary)]" />
            </button>
          </>
        )}

        <div
          ref={containerRef}
          onScroll={handleScroll}
          className={`flex gap-4 pb-4 overflow-x-auto scrollbar-hide ${isHorizontal ? 'scroll-snap-x' : ''} ${type === 'hubs' ? 'gap-5' : ''}`}
          style={{
            scrollSnapType: isHorizontal ? 'x mandatory' : 'none',
            paddingBottom: '1rem',
            marginLeft: isHorizontal ? '-1.5rem' : 0,
            marginRight: isHorizontal ? '-1.5rem' : 0,
            paddingLeft: isHorizontal ? '1.5rem' : 0,
            paddingRight: isHorizontal ? '1.5rem' : 0,
          }}
          role="list"
          aria-label={`${title} list`}
        >
          <AnimatePresence>
            <motion.div
              variants={stripVariants.container}
              initial="hidden"
              animate="visible"
              className="flex gap-4"
              role="list"
            >
              {type === 'hubs' ? (
                hubPresets.map(renderHubCard)
              ) : type === 'top10' ? (
                top10Items.map((item, i) => renderItem(item, i, true))
              ) : type === 'providers' ? (
                providers?.map(renderProviderCard) ?? []
              ) : (
                items.map((item, i) => renderItem(item, i))
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scroll Gradient Fades */}
        {isHorizontal && (
          <>
            <div
              className="absolute left-0 top-0 bottom-0 w-24 pointer-events-none"
              style={{ background: 'linear-gradient(90deg, var(--bg-void) 0%, transparent 100%)' }}
            />
            <div
              className="absolute right-0 top-0 bottom-0 w-24 pointer-events-none"
              style={{ background: 'linear-gradient(270deg, var(--bg-void) 0%, transparent 100%)' }}
            />
          </>
        )}
      </div>
    </section>
  );
};