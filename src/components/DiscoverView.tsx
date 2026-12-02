import React, { useEffect, useState } from 'react';
import { ArrowRight, Compass, Loader2, SlidersHorizontal } from 'lucide-react';
import type {
  DeepCurateResponse,
  Genre,
  MediaItem,
  MediaType,
  PosterDensity,
} from '../types/media';
import type { SortOption } from '../utils/catalogLogic';
import { fetchDeepCurate, fetchDiscover } from '../services/api';
import { SkyeEmblem } from './ByngeLogo';
import { EmptyState } from './EmptyState';
import { GlassButton } from './GlassButton';
import { LoadingSkeleton } from './LoadingSkeleton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';

interface DiscoverViewProps {
  genres: Genre[];
  density: PosterDensity;
  initialLanguage?: string;
  initialGenre?: number | null;
  initialType?: MediaType | 'all';
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
}

const CURATE_STARTERS = [
  'Slow-burn architectural sci-fi mysteries with philosophical pacing',
  'Prestige historical dramas with tense political strategy and rich cinematography',
  'Intimate modern dramas exploring memory, time, and human connection',
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  genres,
  density,
  initialLanguage = 'all',
  initialGenre = null,
  initialType = 'all',
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
}) => {
  const [mediaType, setMediaType] = useState<MediaType | 'all'>(initialType);
  const [genreId, setGenreId] = useState<number | null>(initialGenre);
  const [decade, setDecade] = useState<string>('all');
  const [language, setLanguage] = useState<string>(initialLanguage);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLanguage(initialLanguage);
  }, [initialLanguage]);

  useEffect(() => {
    setGenreId(initialGenre);
  }, [initialGenre]);

  useEffect(() => {
    setMediaType(initialType);
  }, [initialType]);

  // Deep Curate (High-Thinking Cinema Discovery by Skye AI)
  const [curatePrompt, setCuratePrompt] = useState('');
  const [curating, setCurating] = useState(false);
  const [curateResult, setCurateResult] = useState<DeepCurateResponse | null>(null);
  const [curateError, setCurateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDiscover({
      type: mediaType,
      genre: genreId,
      decade,
      language,
      minRating,
      sort: sortBy,
    })
      .then((res) => {
        if (!active) return;
        setItems(res.results);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaType, genreId, decade, language, minRating, sortBy]);

  const runDeepCurate = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 3) return;
    setCurating(true);
    setCurateError(null);
    try {
      const response = await fetchDeepCurate(trimmed);
      setCurateResult(response);
    } catch (err) {
      setCurateError(
        err instanceof Error ? err.message : 'Unable to complete Deep Curate right now.'
      );
    } finally {
      setCurating(false);
    }
  };

  const handleCurateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runDeepCurate(curatePrompt);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-5 md:px-10 pt-20 md:pt-12 pb-24 space-y-12">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F3F6] tracking-tight">
          Discover
        </h1>
        <p className="text-sm text-[#9199A6] mt-2">
          Combine editorial filters or ask Skye for deeply reasoned Gemini cinema curation.
        </p>
      </div>

      {/* Skye Deep Curate Panel (High-Thinking Cinema Discovery) */}
      <section
        aria-label="Skye Deep Curate cinema recommendations"
        className="glass-surface rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <SkyeEmblem size="lg" alt="Skye AI" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F1F3F6] tracking-tight">
                Skye Deep Curate
              </h2>
              <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5">
                Describe cinematography, tone, pacing, or thematic constraints for Skye’s reasoned selections.
              </p>
            </div>
          </div>
          <span className="text-xs text-[#9199A6] font-mono-num">Gemini High-Reasoning</span>
        </div>

        <form onSubmit={handleCurateSubmit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="deep-curate-input" className="sr-only">
            Describe the mood or cinema qualities you want to discover
          </label>
          <input
            id="deep-curate-input"
            type="text"
            value={curatePrompt}
            onChange={(e) => setCuratePrompt(e.target.value)}
            placeholder="e.g., Atmospheric sci-fi thrillers with architectural visuals and restrained dialogue..."
            className="flex-1 h-12 px-4 rounded-xl bg-white/[0.04] border border-white/[0.12] text-sm text-[#F1F3F6] placeholder-[#9199A6] focus:outline-none focus:border-white/35 transition-colors"
          />
          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={curating || curatePrompt.trim().length < 3}
          >
            {curating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Curating...</span>
              </>
            ) : (
              <>
                <span>Curate</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </GlassButton>
        </form>

        <div className="flex flex-wrap gap-2">
          {CURATE_STARTERS.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => {
                setCuratePrompt(starter);
                runDeepCurate(starter);
              }}
              className="text-left text-xs text-[#C7CDD6] hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl px-3.5 py-2 transition-colors cursor-pointer"
            >
              {starter}
            </button>
          ))}
        </div>

        {curateError && (
          <div className="rounded-xl p-4 bg-red-500/10 border border-red-400/25 text-xs sm:text-sm text-red-200">
            {curateError}
          </div>
        )}

        {curateResult && (
          <div className="pt-4 border-t border-white/[0.08] space-y-5">
            <p className="text-sm text-[#E2E6ED] leading-relaxed">{curateResult.curatorNote}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {curateResult.recommendations.map((rec) => (
                <div
                  key={`${rec.title}-${rec.year}`}
                  className="rounded-2xl bg-white/[0.035] border border-white/[0.1] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="font-display text-base font-semibold text-[#F1F3F6]">
                        {rec.title}
                      </h3>
                      <span className="font-mono-num text-xs text-[#9199A6] shrink-0">
                        {rec.year} · {rec.mediaType === 'tv' ? 'Series' : 'Film'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#9199A6] leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>
                  {rec.matchedItem && (
                    <div className="pt-2">
                      <GlassButton
                        variant="glass"
                        size="sm"
                        onClick={() => onSelectMedia(rec.matchedItem!)}
                      >
                        Open Details
                      </GlassButton>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Multi-Criteria Catalog Filter Controls */}
      <section aria-label="Filter catalog" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E2E6ED]">
            <SlidersHorizontal className="w-4 h-4 text-[#9199A6]" aria-hidden="true" />
            <span>Precision Filters</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="glass-surface rounded-xl p-1 flex items-center gap-1">
              {(['all', 'movie', 'tv'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMediaType(t)}
                  className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    mediaType === t
                      ? 'bg-[#F1F3F6] text-[#07090D]'
                      : 'text-[#C7CDD6] hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'All' : t === 'movie' ? 'Movies' : 'TV Shows'}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by genre"
              value={genreId ?? ''}
              onChange={(e) => setGenreId(e.target.value ? Number(e.target.value) : null)}
              className="h-10 px-3.5 rounded-xl glass-surface bg-[#0D1118] text-xs font-medium text-[#E2E6ED] cursor-pointer"
            >
              <option value="">Genre: All</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by era"
              value={decade}
              onChange={(e) => setDecade(e.target.value)}
              className="h-10 px-3.5 rounded-xl glass-surface bg-[#0D1118] text-xs font-medium text-[#E2E6ED] cursor-pointer"
            >
              <option value="all">Era: All Years</option>
              <option value="2020s">2020s</option>
              <option value="2010s">2010s</option>
              <option value="classic">Pre-2010</option>
            </select>

            <select
              aria-label="Filter by language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-10 px-3.5 rounded-xl glass-surface bg-[#0D1118] text-xs font-medium text-[#E2E6ED] cursor-pointer"
            >
              <option value="all">Language: All</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="en">English</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="te">Telugu (తెలుగు)</option>
              <option value="ko">Korean (한국어)</option>
              <option value="ja">Japanese (日本語)</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
            </select>

            <select
              aria-label="Filter by minimum rating"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="h-10 px-3.5 rounded-xl glass-surface bg-[#0D1118] text-xs font-medium text-[#E2E6ED] cursor-pointer"
            >
              <option value={0}>Rating: Any</option>
              <option value={7.5}>7.5+ Acclaimed</option>
              <option value={8}>8.0+ Essential</option>
              <option value={8.3}>8.3+ Masterworks</option>
            </select>

            <select
              aria-label="Sort results"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 px-3.5 rounded-xl glass-surface bg-[#0D1118] text-xs font-medium text-[#E2E6ED] cursor-pointer"
            >
              <option value="rating">Sort: Highest Rated</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="release_date">Sort: Newest First</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>

        {loading && <LoadingSkeleton variant="grid" count={10} />}

        {!loading && items.length === 0 && (
          <EmptyState
            icon={<Compass className="w-5 h-5" />}
            title="No matches for these criteria"
            description="Widen your era, rating threshold, or genre filter to explore more titles."
            actionLabel="Reset Filters"
            onAction={() => {
              setMediaType('all');
              setGenreId(null);
              setDecade('all');
              setLanguage('all');
              setMinRating(0);
              setSortBy('rating');
            }}
          />
        )}

        {!loading && items.length > 0 && (
          <div
            className={`grid ${
              density === 'compact'
                ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 sm:gap-6'
            }`}
          >
            {items.map((item) =>
              item.mediaType === 'tv' ? (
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
        )}
      </section>
    </div>
  );
};
