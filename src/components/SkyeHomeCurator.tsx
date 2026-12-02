import React, { useState } from 'react';
import { ArrowRight, Loader2, MessageCircle } from 'lucide-react';
import type { MediaItem, SkyeMoodPickResponse } from '../types/media';
import { fetchSkyeMoodPicks } from '../services/api';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';
import { MovieCard } from './MovieCard';
import { TVShowCard } from './TVShowCard';

interface SkyeHomeCuratorProps {
  watchlistTitles: string[];
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onOpenSkyeChat: (prompt?: string) => void;
}

const MOOD_PRESETS = [
  'Mind-Bending Sci-Fi',
  'Late-Night Thriller',
  'Critics’ Prestige Drama',
  'Cozy Weekend Series',
  'Epic Action & Adventure',
  'Hidden Global Gems',
];

export const SkyeHomeCurator: React.FC<SkyeHomeCuratorProps> = ({
  watchlistTitles,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
  onOpenSkyeChat,
}) => {
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SkyeMoodPickResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectMood = async (mood: string) => {
    setActiveMood(mood);
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSkyeMoodPicks(mood, watchlistTitles);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Skye could not load picks right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-label="Picked by Skye AI"
      className="glass-surface rounded-3xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <SkyeEmblem size="xl" alt="Skye AI cinema concierge" />
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-[-0.02em]">
              Skye Mood Curator
            </h2>
            <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5 leading-relaxed">
              Your Gemini-powered cinema concierge. Pick a mood below or open Skye directly.
            </p>
          </div>
        </div>

        <GlassButton
          variant="primary"
          size="md"
          onClick={() => onOpenSkyeChat()}
          className="self-start lg:self-auto"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Chat with Skye</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </GlassButton>
      </div>

      {/* Interactive Mood Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {MOOD_PRESETS.map((mood) => {
          const isSelected = activeMood === mood;
          return (
            <button
              key={mood}
              type="button"
              disabled={loading && isSelected}
              onClick={() => handleSelectMood(mood)}
              className={`h-10 px-4 rounded-xl text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? 'bg-[#F1F3F6] text-[#07090D] border-white'
                  : 'bg-white/[0.04] hover:bg-white/[0.1] text-[#C7CDD6] hover:text-white border-white/[0.1]'
              }`}
            >
              {mood}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center gap-3 py-6 text-sm text-[#C7CDD6]">
          <Loader2 className="w-4 h-4 animate-spin text-[#F1F3F6]" aria-hidden="true" />
          <span>Skye is hand-picking titles for “{activeMood}”...</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-xl p-4 bg-red-500/10 border border-red-400/25 text-xs sm:text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Skye Curated Shelf */}
      {!loading && result && (
        <div className="pt-4 border-t border-white/[0.08] space-y-5">
          <p className="text-sm text-[#E2E6ED] leading-relaxed">
            <span className="font-semibold text-white">Skye:</span> “{result.intro}”
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {result.picks.map((pick) => {
              const item = pick.matchedItem;
              if (item) {
                return (
                  <div key={`${pick.title}-${pick.year}`} className="space-y-1.5">
                    {item.mediaType === 'tv' ? (
                      <TVShowCard
                        item={item}
                        onSelect={onSelectMedia}
                        onToggleWatchlist={onToggleWatchlist}
                        saved={isSaved(item)}
                        compact
                      />
                    ) : (
                      <MovieCard
                        item={item}
                        onSelect={onSelectMedia}
                        onToggleWatchlist={onToggleWatchlist}
                        saved={isSaved(item)}
                        compact
                      />
                    )}
                    <p className="text-[11px] text-[#9199A6] leading-snug line-clamp-2">
                      {pick.note}
                    </p>
                  </div>
                );
              }

              return (
                <div
                  key={`${pick.title}-${pick.year}`}
                  className="rounded-2xl bg-white/[0.03] border border-white/[0.09] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#F1F3F6]">
                      {pick.title}
                    </h3>
                    <p className="text-[11px] font-mono-num text-[#9199A6] mt-0.5">
                      {pick.year} · {pick.mediaType === 'tv' ? 'Series' : 'Film'}
                    </p>
                  </div>
                  <p className="text-xs text-[#C7CDD6]/90 leading-relaxed">{pick.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
