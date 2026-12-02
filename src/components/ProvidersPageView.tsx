import React from 'react';
import {
  Bookmark,
  Compass,
  Film,
  Flame,
  SlidersHorizontal,
  Tv,
} from 'lucide-react';
import type { MediaItem, NavSection, StreamingProvider } from '../types/media';
import { GlassButton } from './GlassButton';
import { ProviderCollection } from './ProviderCollection';

interface ProvidersPageViewProps {
  providers: StreamingProvider[];
  onManageProviders: () => void;
  onNavigate?: (section: NavSection) => void;
  onSelectLanguage?: (languageCode: string) => void;
  sampleBackdrops?: MediaItem[];
}

const BROWSE_TILES: Array<{
  id: string;
  label: string;
  section: NavSection;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}> = [
  {
    id: 'trending',
    label: 'Trending',
    section: 'home',
    icon: Flame,
    gradient: 'from-[#18202E] via-[#131924] to-[#0D1118]',
  },
  {
    id: 'tv',
    label: 'TV Shows',
    section: 'tv',
    icon: Tv,
    gradient: 'from-[#1A2233] via-[#141A26] to-[#0E121B]',
  },
  {
    id: 'movies',
    label: 'Movies',
    section: 'movies',
    icon: Film,
    gradient: 'from-[#1D2234] via-[#161B29] to-[#0F131D]',
  },
  {
    id: 'discover',
    label: 'Discover',
    section: 'discover',
    icon: Compass,
    gradient: 'from-[#1B2431] via-[#141B25] to-[#0D1219]',
  },
  {
    id: 'mylist',
    label: 'My List',
    section: 'mylist',
    icon: Bookmark,
    gradient: 'from-[#1E222E] via-[#151822] to-[#0E1118]',
  },
];

const POPULAR_LANGUAGES: Array<{
  code: string;
  native: string;
  english: string;
  tint: string;
}> = [
  {
    code: 'hi',
    native: 'हिन्दी',
    english: 'Hindi',
    tint: 'from-[#2A1C24]/92 via-[#18141E]/85 to-[#0D1016]/70',
  },
  {
    code: 'en',
    native: 'English',
    english: 'Global Cinema',
    tint: 'from-[#1B2432]/92 via-[#131924]/85 to-[#0D1016]/70',
  },
  {
    code: 'ta',
    native: 'தமிழ்',
    english: 'Tamil',
    tint: 'from-[#282019]/92 via-[#191614]/85 to-[#0D1016]/70',
  },
  {
    code: 'te',
    native: 'తెలుగు',
    english: 'Telugu',
    tint: 'from-[#1E2530]/92 via-[#141922]/85 to-[#0D1016]/70',
  },
  {
    code: 'ko',
    native: '한국어',
    english: 'Korean',
    tint: 'from-[#29191E]/92 via-[#191318]/85 to-[#0D1016]/70',
  },
  {
    code: 'ja',
    native: '日本語',
    english: 'Japanese',
    tint: 'from-[#211E2E]/92 via-[#161522]/85 to-[#0D1016]/70',
  },
];

export const ProvidersPageView: React.FC<ProvidersPageViewProps> = ({
  providers,
  onManageProviders,
  onNavigate,
  onSelectLanguage,
  sampleBackdrops = [],
}) => {
  return (
    <div className="max-w-[1380px] mx-auto px-5 md:px-10 pt-20 md:pt-12 pb-24 space-y-12">
      {/* Row 1: Browse Category Tiles (Screenshot 66 top row in BYNGE dark-silver palette) */}
      <section aria-labelledby="browse-categories-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h1
            id="browse-categories-heading"
            className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F3F6] tracking-tight"
          >
            Browse
          </h1>
          <GlassButton variant="ghost" size="sm" onClick={onManageProviders}>
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Manage Registry</span>
          </GlassButton>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {BROWSE_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => onNavigate?.(tile.section)}
                className={`group relative aspect-[16/9] rounded-xl sm:rounded-2xl overflow-hidden bg-gradient-to-br ${tile.gradient} border border-white/[0.08] hover:border-white/[0.22] p-4 sm:p-5 flex items-end justify-start text-left transition-all duration-300 hover:scale-[1.03] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45`}
              >
                {/* Oversized subtle watermark icon on right (exact Screenshot 66 style) */}
                <Icon
                  className="pointer-events-none absolute -right-2 -bottom-2 w-20 h-20 sm:w-24 sm:h-24 text-white/[0.06] group-hover:text-white/[0.11] transition-all duration-300 group-hover:scale-105"
                  aria-hidden="true"
                />
                <span className="relative z-10 font-display text-lg sm:text-xl font-semibold text-[#E8ECF2] group-hover:text-white tracking-tight">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 2: Providers (Replaces "Studios" in Screenshot 66 — Original Logo-Only Tiles) */}
      <ProviderCollection
        providers={providers}
        title="Providers"
        onManageProviders={onManageProviders}
      />

      {/* Row 3: Popular Languages (Screenshot 66 bottom row — opens Discover filtered by language) */}
      <section aria-labelledby="popular-languages-heading" className="space-y-4">
        <h2
          id="popular-languages-heading"
          className="font-display text-xl sm:text-2xl font-semibold text-[#F1F3F6] tracking-tight"
        >
          Popular Languages
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {POPULAR_LANGUAGES.map((lang, idx) => {
            const bgItem = sampleBackdrops[idx % Math.max(1, sampleBackdrops.length)];
            const backdropSrc = bgItem?.backdropPath || bgItem?.posterPath || null;

            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectLanguage?.(lang.code)}
                className="group relative aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden bg-[#121620] border border-white/[0.08] hover:border-white/[0.24] p-4 flex flex-col justify-end text-left transition-all duration-300 hover:scale-[1.03] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45"
              >
                {backdropSrc && (
                  <img
                    src={backdropSrc}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-top opacity-45 group-hover:opacity-60 group-hover:scale-105 transition-all duration-500"
                  />
                )}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-r ${lang.tint}`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#07090D]/90 via-transparent to-transparent"
                />

                <div className="relative z-10">
                  <span className="block font-display text-lg sm:text-xl font-bold text-[#F1F3F6] leading-tight">
                    {lang.native}
                  </span>
                  <span className="block text-[11px] font-medium text-[#C7CDD6]/80 mt-0.5">
                    {lang.english}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
