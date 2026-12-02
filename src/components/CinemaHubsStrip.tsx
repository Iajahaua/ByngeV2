import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { MediaItem, MediaType } from '../types/media';

export interface CinemaHubPreset {
  id: string;
  label: string;
  subtitle: string;
  mediaType: MediaType | 'all';
  genreId: number | null;
  language: string;
  backdropSrc: string | null;
}

interface CinemaHubsStripProps {
  onSelectHub: (preset: {
    mediaType: MediaType | 'all';
    genreId: number | null;
    language: string;
  }) => void;
  indianSample?: MediaItem[];
  animeSample?: MediaItem[];
  koreanSample?: MediaItem[];
  thrillerSample?: MediaItem[];
  acclaimedTvSample?: MediaItem[];
  trendingSample?: MediaItem[];
}

function pickBackdrop(list?: MediaItem[], fallbackIndex = 0): string | null {
  if (!list || list.length === 0) return null;
  const match = list.find((item) => item.backdropPath) ?? list[fallbackIndex] ?? list[0];
  return match?.backdropPath || match?.posterPath || null;
}

export const CinemaHubsStrip: React.FC<CinemaHubsStripProps> = ({
  onSelectHub,
  indianSample,
  animeSample,
  koreanSample,
  thrillerSample,
  acclaimedTvSample,
  trendingSample,
}) => {
  const sciFiBackdrop =
    trendingSample?.find((i) => i.genreIds.includes(878) && i.backdropPath)?.backdropPath ??
    pickBackdrop(trendingSample, 1);

  const hubs: CinemaHubPreset[] = [
    {
      id: 'indian',
      label: 'Indian Cinema',
      subtitle: 'Hindi & regional',
      mediaType: 'movie',
      genreId: null,
      language: 'hi',
      backdropSrc: pickBackdrop(indianSample) ?? pickBackdrop(trendingSample, 0),
    },
    {
      id: 'anime',
      label: 'Anime Worlds',
      subtitle: 'Japanese series',
      mediaType: 'tv',
      genreId: 16,
      language: 'ja',
      backdropSrc: pickBackdrop(animeSample) ?? pickBackdrop(trendingSample, 2),
    },
    {
      id: 'kdrama',
      label: 'K-Drama',
      subtitle: 'Korean originals',
      mediaType: 'tv',
      genreId: null,
      language: 'ko',
      backdropSrc: pickBackdrop(koreanSample) ?? pickBackdrop(trendingSample, 3),
    },
    {
      id: 'scifi',
      label: 'Sci-Fi & Epic',
      subtitle: 'High-concept worlds',
      mediaType: 'movie',
      genreId: 878,
      language: 'all',
      backdropSrc: sciFiBackdrop,
    },
    {
      id: 'thriller',
      label: 'Crime & Noir',
      subtitle: 'Edge-of-seat tension',
      mediaType: 'movie',
      genreId: 53,
      language: 'all',
      backdropSrc: pickBackdrop(thrillerSample) ?? pickBackdrop(trendingSample, 4),
    },
    {
      id: 'prestige-tv',
      label: 'Prestige TV',
      subtitle: 'Acclaimed series',
      mediaType: 'tv',
      genreId: 18,
      language: 'all',
      backdropSrc: pickBackdrop(acclaimedTvSample) ?? pickBackdrop(trendingSample, 5),
    },
  ];

  return (
    <section aria-label="Explore cinema universes" className="w-full">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F1F3F6] tracking-tight">
            Cinema Hubs
          </h2>
          <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5">
            Jump directly into curated worlds, languages, and flagship genres.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
        {hubs.map((hub) => (
          <button
            key={hub.id}
            type="button"
            onClick={() =>
              onSelectHub({
                mediaType: hub.mediaType,
                genreId: hub.genreId,
                language: hub.language,
              })
            }
            className="group relative h-[86px] sm:h-[96px] rounded-2xl overflow-hidden text-left bg-[#0D1118] border border-white/[0.11] hover:border-white/[0.28] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.92)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {/* Ambient backdrop photography */}
            {hub.backdropSrc && (
              <img
                src={hub.backdropSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-35 group-hover:opacity-55 group-hover:scale-105 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            )}

            {/* Brushed dark-silver frosted contrast scrim */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#07090D]/95 via-[#0B0F17]/75 to-[#161C27]/45" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(241,243,246,0.12),transparent_60%)] opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

            <div className="relative z-10 h-full px-4 py-3.5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-sm font-semibold text-[#F1F3F6] tracking-[-0.01em] leading-tight group-hover:text-white transition-colors">
                  {hub.label}
                </span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[#9199A6] group-hover:text-[#F1F3F6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  aria-hidden="true"
                />
              </div>
              <span className="text-[11px] text-[#9199A6] group-hover:text-[#C7CDD6] transition-colors truncate">
                {hub.subtitle}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
