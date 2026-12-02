import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Search, Trash2, X, Sparkles, Film, Tv, Compass, Star, AlertCircle, ChevronRight } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { fetchSearch } from '../services/api';
import { SkyeEmblem } from './ByngeLogo';
import { EmptyState } from './EmptyState';
import { LoadingSkeleton } from './LoadingSkeleton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';
import { MediaArtwork } from './MediaArtwork';
import { RatingBadge } from './RatingBadge';
import { formatYear } from '../utils/catalogLogic';

interface GlassSearchProps {
  mode: 'overlay' | 'page';
  open?: boolean;
  onClose?: () => void;
  searchHistory: string[];
  onAddHistory: (term: string) => void;
  onClearHistory: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye?: (prompt: string) => void;
}

const SUGGESTED_QUERIES = [
  { query: 'Dune', icon: Film, category: 'Sci-Fi Epic' },
  { query: 'Severance', icon: Tv, category: 'Thriller Series' },
  { query: 'Denis Villeneuve', icon: Star, category: 'Director' },
  { query: 'Science Fiction', icon: Compass, category: 'Genre' },
  { query: 'Mystery', icon: Sparkles, category: 'Mood' },
  { query: 'Oppenheimer', icon: Film, category: 'Biopic' },
];

export const GlassSearch: React.FC<GlassSearchProps> = ({
  mode,
  open = true,
  onClose,
  searchHistory,
  onAddHistory,
  onClearHistory,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && mode === 'overlay') {
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [open, mode]);

  useEffect(() => {
    if (!open || mode !== 'overlay') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mode, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setError(null);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetchSearch(trimmed, controller.signal);
        setResults(res.results);
        setHasSearched(true);
        setLoading(false);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to search right now.');
        setLoading(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onAddHistory(query.trim());
    }
  };

  const handleChooseResult = (item: MediaItem) => {
    if (query.trim()) {
      onAddHistory(query.trim());
    }
    onSelectMedia(item);
    if (mode === 'overlay' && onClose) {
      onClose();
    }
  };

  const handleHandOffToSkye = () => {
    if (!onAskSkye) return;
    const prompt = query.trim()
      ? `Find me movies or shows matching: ${query.trim()}`
      : 'Suggest something amazing to watch tonight';
    if (mode === 'overlay' && onClose) onClose();
    onAskSkye(prompt);
  };

  const renderResultCard = (item: MediaItem, index: number) => {
    const saved = isSaved(item);

    return (
      <motion.div
        key={`${item.mediaType}-${item.id}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 300, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="group cursor-pointer relative"
        onClick={() => handleChooseResult(item)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChooseResult(item); } }}
        tabIndex={0}
        role="button"
        aria-label={item.title}
      >
        <div className="relative overflow-hidden rounded-xl glass-frost border border-[var(--border-subtle)] transition-all duration-500 hover:glass-ice hover:border-[var(--border-gold)]" style={{ aspectRatio: '2/3' }}>
          <MediaArtwork
            item={item}
            size="poster"
            priority={index < 6}
            className="transition-transform duration-700 ease-out-quart group-hover:scale-105"
          />

          {item.voteAverage > 0 && (
            <div className="absolute top-3 right-3 z-10">
              <RatingBadge rating={item.voteAverage} size="sm" />
            </div>
          )}

          <div className="absolute bottom-3 left-3 z-10">
            <span className="badge badge-glass glass-sheen">
              {item.mediaType === 'tv' ? <Tv className="w-3 h-3" /> : <Film className="w-3 h-3" />}
            </span>
          </div>

          <div className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); onToggleWatchlist(item); }}
              className={`w-10 h-10 rounded-full glass-frost flex items-center justify-center hover:glass-ice hover:bg-[var(--accent-gold-dim)] hover:border-[var(--border-gold)] hover:text-[var(--accent-gold)] ${saved ? 'text-[var(--accent-gold)] bg-[var(--accent-gold-dim)] border-[var(--border-gold)]' : ''}`}
              aria-label={saved ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
              aria-pressed={saved}
            >
              <Star className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-void)]/90 via-transparent to-transparent pointer-events-none" />
        </div>

        <div className="mt-3 px-1 space-y-1">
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
      </motion.div>
    );
  };

  const content = (
    <div className="w-full max-w-[1200px] mx-auto">
      {/* Search Bar */}
      <form onSubmit={handleSubmit} role="search" className="relative mb-8">
        <div className="glass-crystal glass-sheen-gold rounded-2xl px-5 h-16 lg:h-20 flex items-center gap-4 focus-within:border-[var(--border-gold)] transition-all duration-300">
          <Search className="w-6 h-6 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
          <label htmlFor="bynge-search-input" className="sr-only">
            Search movies, TV shows, directors, or ask Skye a mood...
          </label>
          <input
            id="bynge-search-input"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, TV shows, directors, or ask Skye a mood..."
            className="w-full bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] text-base lg:text-xl focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ambient)] transition-all"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
          {onAskSkye && (
            <button
              type="button"
              onClick={handleHandOffToSkye}
              aria-label="Open Skye AI for this search"
              title="Skye AI"
              className="w-12 h-12 rounded-xl glass-frost flex items-center justify-center shrink-0 hover:glass-ice hover:border-[var(--border-cyan)] transition-all"
            >
              <SkyeEmblem size="sm" alt="" />
            </button>
          )}
          {mode === 'overlay' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="btn btn-ghost btn-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <kbd className="px-2 py-1 rounded text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                Esc
              </kbd>
            </button>
          )}
        </div>
      </form>

      {/* Empty State - Suggestions */}
      {!query.trim() && (
        <div className="space-y-10 animate-fade-in">
          {searchHistory.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>Recent Searches</span>
                </h3>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="btn btn-ghost btn-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Clear History</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {searchHistory.slice(0, 8).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => { setQuery(term); onAddHistory(term); }}
                    className="h-10 px-4 rounded-xl glass-frost border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-ice)] hover:border-[var(--border-gold)] transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-5 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>Quick Explore</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SUGGESTED_QUERIES.map((suggestion) => {
                const Icon = suggestion.icon;
                return (
                  <button
                    key={suggestion.query}
                    type="button"
                    onClick={() => { setQuery(suggestion.query); onAddHistory(suggestion.query); }}
                    className="group relative p-5 rounded-xl glass-frost border border-[var(--border-subtle)] hover:glass-ice hover:border-[var(--border-gold)] transition-all duration-300 text-left"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg glass-ambient flex items-center justify-center text-[var(--accent-gold)] group-hover:text-[var(--accent-cyan)] group-hover:bg-[var(--accent-cyan-dim)] transition-colors">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{suggestion.query}</p>
                        <p className="text-[var(--text-muted)] text-xs">{suggestion.category}</p>
                      </div>
                    </div>
                    <ChevronRight className="absolute bottom-4 right-4 w-5 h-5 text-[var(--text-dim)] group-hover:text-[var(--accent-gold)] transition-colors translate-x-0 group-hover:translate-x-1" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="mt-8 animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="skeleton skeleton-card">
                <div className="skeleton skeleton-image"></div>
                <div className="p-4 space-y-3">
                  <div className="skeleton skeleton-text w-3/4"></div>
                  <div className="skeleton skeleton-text w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="mt-8 glass-frost rounded-xl p-6 text-[var(--text-secondary)] border border-[var(--border-gold)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--accent-gold-dim)] flex items-center justify-center text-[var(--accent-gold)]">
              <AlertCircle className="w-5 h-5" />
            </div>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && !error && hasSearched && results.length > 0 && (
        <div className="mt-8 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <p className="text-[var(--text-secondary)] text-sm">
              Showing <span className="font-mono text-[var(--text-primary)] text-[var(--accent-gold)]">{results.length}</span> {results.length === 1 ? 'result' : 'results'} for <span className="font-medium">"{query.trim()}"</span>
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {results.map((item, i) => renderResultCard(item, i))}
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && !error && hasSearched && results.length === 0 && (
        <div className="mt-12 animate-fade-in">
          <EmptyState
            icon={<Search className="w-6 h-6" />}
            title="No matching titles found"
            description={`Nothing in the catalog matched "${query.trim()}". Try a different title, filmmaker, or genre keyword.`}
            actionLabel="Clear Search"
            onAction={() => setQuery('')}
          />
        </div>
      )}
    </div>
  );

  if (mode === 'page') {
    return (
      <div className="container pt-20 lg:pt-12 pb-20 animate-slide-up">
        <div className="mb-12">
          <h1 className="font-display text-4xl lg:text-5xl font-bold text-gradient-gold tracking-tight">
            Search BYNGE
          </h1>
          <p className="text-[var(--text-secondary)] text-lg mt-3 max-w-2xl">
            Find films, television series, directors, cast members, and genres instantly.
          </p>
        </div>
        {content}
      </div>
    );
  }

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 200 }}
          className="fixed inset-0 z-[70] bg-[var(--bg-void)]/95 backdrop-blur-xl overflow-y-auto px-5 lg:px-10 py-10 lg:py-16"
          onClick={(e) => {
            if (e.target === e.currentTarget && onClose) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[1200px] mx-auto"
          >
            {content}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}