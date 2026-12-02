import React, { useEffect, useState } from 'react';
import { Film, Tv } from 'lucide-react';
import type { Genre, MediaItem, MediaType, PosterDensity } from '../types/media';
import type { SortOption } from '../utils/catalogLogic';
import { fetchDiscover } from '../services/api';
import { EmptyState } from './EmptyState';
import { GlassButton } from './GlassButton';
import { LoadingSkeleton } from './LoadingSkeleton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';

interface CatalogBrowserViewProps {
  mediaType: MediaType;
  genres: Genre[];
  density: PosterDensity;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
}

type CategoryKey = 'popular' | 'trending' | 'top_rated' | 'upcoming';

const MOVIE_CATEGORIES: Array<{ id: CategoryKey; label: string }> = [
  { id: 'popular', label: 'Popular' },
  { id: 'trending', label: 'Trending' },
  { id: 'top_rated', label: 'Top Rated' },
  { id: 'upcoming', label: 'Upcoming' },
];

const TV_CATEGORIES: Array<{ id: CategoryKey; label: string }> = [
  { id: 'trending', label: 'Trending' },
  { id: 'popular', label: 'Popular' },
  { id: 'top_rated', label: 'Top Rated' },
];

export const CatalogBrowserView: React.FC<CatalogBrowserViewProps> = ({
  mediaType,
  genres,
  density,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
}) => {
  const categories = mediaType === 'movie' ? MOVIE_CATEGORIES : TV_CATEGORIES;
  const [category, setCategory] = useState<CategoryKey>(categories[0].id);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCategory(mediaType === 'movie' ? 'popular' : 'trending');
    setSelectedGenre(null);
    setSortBy('popularity');
    setPage(1);
  }, [mediaType]);

  useEffect(() => {
    let active = true;
    const isInitial = page === 1;
    if (isInitial) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    fetchDiscover({
      type: mediaType,
      category,
      genre: selectedGenre,
      sort: sortBy,
      page,
    })
      .then((res) => {
        if (!active) return;
        setItems((prev) => (isInitial ? res.results : [...prev, ...res.results]));
        setTotalPages(res.totalPages);
        setLoading(false);
        setLoadingMore(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load titles.');
        setLoading(false);
        setLoadingMore(false);
      });

    return () => {
      active = false;
    };
  }, [mediaType, category, selectedGenre, sortBy, page]);

  const resetFilters = () => {
    setSelectedGenre(null);
    setSortBy('popularity');
    setPage(1);
  };

  const gridClass =
    density === 'compact'
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
      : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6';

  return (
    <div className="max-w-[1380px] mx-auto px-5 md:px-10 pt-20 md:pt-12 pb-24 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F3F6] tracking-tight">
            {mediaType === 'movie' ? 'Movies' : 'TV Shows'}
          </h1>
          <p className="text-sm text-[#9199A6] mt-2">
            {mediaType === 'movie'
              ? 'Explore trending premieres, acclaimed cinema, and upcoming theatrical releases.'
              : 'Browse prestige series, limited dramas, and multi-season originals.'}
          </p>
        </div>

        {/* Category Segmented Tabs + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label={`${mediaType === 'movie' ? 'Movie' : 'TV show'} collections`}
            className="glass-surface rounded-xl p-1 flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat.id);
                    setPage(1);
                  }}
                  className={`h-8 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#F1F3F6] text-[#07090D]'
                      : 'text-[#C7CDD6] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <label className="sr-only" htmlFor={`sort-${mediaType}`}>
            Sort titles
          </label>
          <select
            id={`sort-${mediaType}`}
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(1);
            }}
            className="h-10 px-3.5 rounded-xl glass-surface text-xs font-medium text-[#E2E6ED] bg-[#0D1118] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="release_date">Sort: Release Date</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Interactive Genre Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedGenre(null);
            setPage(1);
          }}
          className={`h-9 px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
            selectedGenre === null
              ? 'bg-white/[0.14] border-white/30 text-white'
              : 'bg-white/[0.03] border-white/[0.09] text-[#9199A6] hover:text-white hover:bg-white/[0.07]'
          }`}
        >
          All Genres
        </button>
        {genres.slice(0, 12).map((genre) => {
          const active = selectedGenre === genre.id;
          return (
            <button
              key={genre.id}
              type="button"
              onClick={() => {
                setSelectedGenre(active ? null : genre.id);
                setPage(1);
              }}
              className={`h-9 px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                active
                  ? 'bg-white/[0.14] border-white/30 text-white'
                  : 'bg-white/[0.03] border-white/[0.09] text-[#9199A6] hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              {genre.name}
            </button>
          );
        })}
      </div>

      {/* Results Area */}
      {loading && <LoadingSkeleton variant="grid" count={10} />}

      {!loading && error && (
        <div className="glass-surface rounded-2xl p-6 text-sm text-red-200 border-red-400/25">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={mediaType === 'movie' ? <Film className="w-5 h-5" /> : <Tv className="w-5 h-5" />}
          title="No titles match these filters"
          description="Try selecting a different genre or clearing your current filter combination."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className={`grid ${gridClass}`}>
            {items.map((item) =>
              mediaType === 'tv' ? (
                <TVShowCard
                  key={`${item.mediaType}-${item.id}`}
                  item={item}
                  onSelect={onSelectMedia}
                  onToggleWatchlist={onToggleWatchlist}
                  saved={isSaved(item)}
                  compact={density === 'compact'}
                />
              ) : (
                <MovieCard
                  key={`${item.mediaType}-${item.id}`}
                  item={item}
                  onSelect={onSelectMedia}
                  onToggleWatchlist={onToggleWatchlist}
                  saved={isSaved(item)}
                  compact={density === 'compact'}
                />
              )
            )}
          </div>

          {page < totalPages && (
            <div className="flex justify-center pt-4">
              <GlassButton
                variant="glass"
                size="lg"
                disabled={loadingMore}
                onClick={() => setPage((p) => p + 1)}
              >
                {loadingMore ? 'Loading More...' : 'Load More Titles'}
              </GlassButton>
            </div>
          )}
        </>
      )}
    </div>
  );
};
