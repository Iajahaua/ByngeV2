import React, { memo } from 'react';
import { Bookmark, Check } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { formatYear } from '../utils/catalogLogic';
import { useHoverPreview } from './HoverPreviewContext';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';

interface MovieCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  saved: boolean;
  compact?: boolean;
}

const MovieCardComponent: React.FC<MovieCardProps> = ({
  item,
  onSelect,
  onToggleWatchlist,
  saved,
  compact = false,
}) => {
  const { schedulePreview, cancelScheduledPreview, dismissPreview } = useHoverPreview();

  const handleSelect = () => {
    dismissPreview();
    onSelect(item);
  };

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={(e) => schedulePreview(item, e.currentTarget)}
      onMouseLeave={cancelScheduledPreview}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-all duration-300 group-hover:border-[var(--border-strong)] group-hover:shadow-[0_22px_42px_-18px_rgba(0,0,0,0.9)]">
        <button
          type="button"
          onClick={handleSelect}
          aria-label={`View details for ${item.title}`}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
        >
          <MediaArtwork
            src={item.posterPath || item.backdropPath}
            alt={`${item.title} poster`}
            title={item.title}
            className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-void)]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
            <span className="text-xs font-medium text-[var(--text-primary)] line-clamp-1">
              {item.genres.slice(0, 2).join(' · ') || 'View Details'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleWatchlist(item)}
          aria-label={
            saved ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`
          }
          aria-pressed={saved}
          className={`absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-lg flex items-center justify-center backdrop-blur-md border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
            saved
              ? 'bg-[var(--accent-gold)] text-[var(--bg-void)] border-[var(--accent-gold)] opacity-100'
              : 'bg-[var(--bg-void)]/70 text-[var(--text-secondary)] border-[var(--border-subtle)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[var(--glass-frost)]'
          }`}
        >
          {saved ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Bookmark className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={handleSelect}
        className={`text-left cursor-pointer focus-visible:outline-none focus-visible:underline ${
          compact ? 'mt-2' : 'mt-3'
        }`}
      >
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] group-hover:text-white truncate transition-colors">
          {item.title}
        </h3>
        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-mono-num">{formatYear(item.releaseDate)}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <RatingBadge rating={item.voteAverage} />
        </div>
      </button>
    </article>
  );
};

export const MovieCard = memo(MovieCardComponent);
