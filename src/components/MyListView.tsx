import React, { useMemo, useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import type { MediaItem, MediaType, PosterDensity, WatchlistEntry } from '../types/media';
import { EmptyState } from './EmptyState';
import { GlassButton } from './GlassButton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';

interface MyListViewProps {
  watchlist: WatchlistEntry[];
  density: PosterDensity;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  onExploreHome: () => void;
}

function entryToMediaItem(entry: WatchlistEntry): MediaItem {
  return {
    id: entry.id,
    mediaType: entry.mediaType,
    title: entry.title,
    overview: '',
    posterPath: entry.posterPath,
    backdropPath: entry.backdropPath,
    releaseDate: entry.releaseDate,
    voteAverage: entry.voteAverage,
    voteCount: 0,
    popularity: 0,
    genreIds: [],
    genres: entry.genres,
  };
}

export const MyListView: React.FC<MyListViewProps> = ({
  watchlist,
  density,
  onSelectMedia,
  onToggleWatchlist,
  onExploreHome,
}) => {
  const [filterType, setFilterType] = useState<'all' | MediaType>('all');

  const filtered = useMemo(() => {
    if (filterType === 'all') return watchlist;
    return watchlist.filter((item) => item.mediaType === filterType);
  }, [watchlist, filterType]);

  return (
    <div className="max-w-[1380px] mx-auto px-5 md:px-10 pt-20 md:pt-12 pb-24 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F3F6] tracking-tight">
            My List
          </h1>
          <p className="text-sm text-[#9199A6] mt-2">
            Your personal watchlist saved locally across sessions.
          </p>
        </div>

        {watchlist.length > 0 && (
          <div className="glass-surface rounded-xl p-1 flex items-center gap-1 self-start sm:self-auto">
            {(['all', 'movie', 'tv'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`h-8 px-3.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  filterType === t
                    ? 'bg-[#F1F3F6] text-[#07090D]'
                    : 'text-[#C7CDD6] hover:text-white'
                }`}
              >
                {t === 'all' ? `All (${watchlist.length})` : t === 'movie' ? 'Movies' : 'TV Shows'}
              </button>
            ))}
          </div>
        )}
      </div>

      {watchlist.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-5 h-5" />}
          title="Your watchlist is empty"
          description="Save films and television series as you explore BYNGE to keep a curated queue ready whenever you return."
          actionLabel="Explore Featured Titles"
          onAction={onExploreHome}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-5 h-5" />}
          title={`No saved ${filterType === 'movie' ? 'movies' : 'TV shows'} yet`}
          description="Switch back to All to see your other saved titles."
          actionLabel="Show All Saved"
          onAction={() => setFilterType('all')}
        />
      ) : (
        <div
          className={`grid ${
            density === 'compact'
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
              : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6'
          }`}
        >
          {filtered.map((entry) => {
            const item = entryToMediaItem(entry);
            return (
              <div key={entry.key} className="space-y-2">
                {entry.mediaType === 'tv' ? (
                  <TVShowCard
                    item={item}
                    onSelect={onSelectMedia}
                    onToggleWatchlist={onToggleWatchlist}
                    saved
                    compact={density === 'compact'}
                  />
                ) : (
                  <MovieCard
                    item={item}
                    onSelect={onSelectMedia}
                    onToggleWatchlist={onToggleWatchlist}
                    saved
                    compact={density === 'compact'}
                  />
                )}
                <GlassButton
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start px-2 text-[#9199A6] hover:text-red-200"
                  onClick={() => onToggleWatchlist(item)}
                  aria-label={`Remove ${entry.title} from My List`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </GlassButton>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
