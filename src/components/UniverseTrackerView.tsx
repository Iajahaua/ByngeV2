import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  ChevronRight,
  Clapperboard,
  Film,
  Layers,
  Search,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import type { MediaItem } from '../types/media';
import {
  UNIVERSE_CATALOG,
  type UniverseContinuity,
  type UniverseEntry,
  type UniverseFormat,
  type UniverseMeta,
} from '../data/universeCatalog';
import { SkyeEmblem } from './ByngeLogo';
import { GlassButton } from './GlassButton';

interface UniverseTrackerViewProps {
  initialUniverseId?: string;
  onSelectMedia: (item: MediaItem) => void;
  onToggleWatchlist: (item: MediaItem) => void;
  isSaved: (item: MediaItem) => boolean;
  onAskSkye: (prompt: string) => void;
}

type RegionFilter = 'All' | 'Global' | 'Indian' | 'Prestige TV';

function getContinuityLabel(entry: UniverseEntry, universe: UniverseMeta): string {
  switch (entry.continuity) {
    case 'mainline':
      return universe.mainlineLabel;
    case 'legacy':
      return universe.legacyLabel ?? 'Legacy';
    case 'alternate':
      return universe.alternateLabel ?? 'Alternate';
    case 'upcoming':
      return 'Upcoming';
    case 'bonus':
      return entry.format === 'doc' ? 'Documentary' : 'Bonus Short';
  }
}

function getContinuityTone(continuity: UniverseContinuity): string {
  switch (continuity) {
    case 'mainline':
      return 'bg-[#F1F3F6]/15 text-[#F1F3F6] border-white/25';
    case 'legacy':
      return 'bg-white/[0.06] text-[#C9CFD8] border-white/[0.14]';
    case 'alternate':
      return 'bg-white/[0.05] text-[#B8C0CC] border-white/[0.14] border-dashed';
    case 'upcoming':
      return 'bg-white/[0.1] text-[#E2E6ED] border-white/20';
    case 'bonus':
      return 'bg-transparent text-[#9199A6] border-white/[0.1]';
  }
}

function getFormatLabel(format: UniverseFormat): string {
  switch (format) {
    case 'movie':
      return 'Movie';
    case 'tv':
      return 'Series';
    case 'short':
      return 'Short';
    case 'special':
      return 'Special';
    case 'doc':
      return 'Doc';
  }
}

function buildMediaStub(entry: UniverseEntry): MediaItem | null {
  if (!entry.tmdbId || !entry.mediaType) return null;
  return {
    id: entry.tmdbId,
    mediaType: entry.mediaType,
    title: entry.title,
    overview: entry.note ?? '',
    posterPath: null,
    backdropPath: null,
    releaseDate: entry.releaseDate,
    voteAverage: 0,
    voteCount: 0,
    popularity: 0,
    genreIds: [],
    genres: [],
    source: 'tmdb',
  };
}

export const UniverseTrackerView: React.FC<UniverseTrackerViewProps> = ({
  initialUniverseId,
  onSelectMedia,
  onToggleWatchlist,
  isSaved,
  onAskSkye,
}) => {
  const [selectedUniverseId, setSelectedUniverseId] = useState<string>(
    initialUniverseId && UNIVERSE_CATALOG.some((u) => u.id === initialUniverseId)
      ? initialUniverseId
      : UNIVERSE_CATALOG[0].id
  );
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [continuityFilter, setContinuityFilter] = useState<'all' | UniverseContinuity>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | 'movie' | 'tv' | 'extras'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleUniverses = useMemo(() => {
    if (regionFilter === 'All') return UNIVERSE_CATALOG;
    return UNIVERSE_CATALOG.filter((u) => u.region === regionFilter);
  }, [regionFilter]);

  const activeUniverse = useMemo(
    () => UNIVERSE_CATALOG.find((u) => u.id === selectedUniverseId) ?? UNIVERSE_CATALOG[0],
    [selectedUniverseId]
  );

  const mainEntriesCount = useMemo(
    () =>
      activeUniverse.entries.filter(
        (e) => e.continuity !== 'bonus' && e.continuity !== 'upcoming'
      ).length,
    [activeUniverse]
  );

  const bonusCount = useMemo(
    () => activeUniverse.entries.filter((e) => e.continuity === 'bonus').length,
    [activeUniverse]
  );

  const upcomingCount = useMemo(
    () => activeUniverse.entries.filter((e) => e.continuity === 'upcoming').length,
    [activeUniverse]
  );

  // Assign stable release-order numbers across main entries
  const entryOrderMap = useMemo(() => {
    const map = new Map<string, number>();
    let idx = 1;
    for (const entry of activeUniverse.entries) {
      if (entry.continuity !== 'bonus' && entry.continuity !== 'upcoming') {
        map.set(entry.id, idx++);
      }
    }
    return map;
  }, [activeUniverse]);

  // Distinct phases in order for phase jump bar & grouping
  const allPhases = useMemo(() => {
    const map = new Map<string, { name: string; subtitle?: string; entries: UniverseEntry[] }>();
    for (const entry of activeUniverse.entries) {
      const existing = map.get(entry.phase);
      if (!existing) {
        map.set(entry.phase, {
          name: entry.phase,
          subtitle: entry.phaseSubtitle,
          entries: [entry],
        });
      } else {
        existing.entries.push(entry);
        if (!existing.subtitle && entry.phaseSubtitle) existing.subtitle = entry.phaseSubtitle;
      }
    }
    return Array.from(map.values());
  }, [activeUniverse]);

  const availableContinuities = useMemo(() => {
    const set = new Set<UniverseContinuity>();
    for (const entry of activeUniverse.entries) set.add(entry.continuity);
    return Array.from(set);
  }, [activeUniverse]);

  const filteredPhases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPhases
      .map((phase) => {
        const filteredEntries = phase.entries.filter((entry) => {
          if (continuityFilter !== 'all' && entry.continuity !== continuityFilter) return false;
          if (formatFilter === 'movie' && entry.format !== 'movie') return false;
          if (formatFilter === 'tv' && entry.format !== 'tv') return false;
          if (
            formatFilter === 'extras' &&
            entry.format !== 'short' &&
            entry.format !== 'special' &&
            entry.format !== 'doc'
          ) {
            return false;
          }

          if (q) {
            const hay = `${entry.title} ${entry.seasonLabel ?? ''} ${entry.year} ${entry.phase} ${entry.note ?? ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        return {
          ...phase,
          entries: filteredEntries,
        };
      })
      .filter((phase) => phase.entries.length > 0);
  }, [allPhases, continuityFilter, formatFilter, searchQuery]);

  const handleSelectUniverse = (id: string) => {
    setSelectedUniverseId(id);
    setContinuityFilter('all');
    setFormatFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 md:px-10 pt-20 md:pt-12 pb-28 space-y-7 sm:space-y-9">
      {/* Page Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] text-[#9199A6]">
            <Layers className="w-3.5 h-3.5 text-[#D7DCE4]" />
            <span>Complete Release-Order Guides</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#F1F3F6] tracking-tight">
            Cinematic Universes &amp; Watchlists
          </h1>
          <p className="text-xs sm:text-sm text-[#9199A6] leading-relaxed">
            Every theatrical movie, individual TV season, legacy show, one-shot, and special listed
            in exact release order. Tap any title for live trailers, cast, and streaming providers.
          </p>
        </div>

        {/* Region Filter Tabs */}
        <div className="flex items-center gap-1 rounded-xl p-1 bg-white/[0.04] border border-white/[0.08] self-start lg:self-end overflow-x-auto no-scrollbar max-w-full">
          {(['All', 'Global', 'Indian', 'Prestige TV'] as RegionFilter[]).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setRegionFilter(region)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                regionFilter === region
                  ? 'bg-[#F1F3F6] text-[#07090D]'
                  : 'text-[#9199A6] hover:text-white'
              }`}
            >
              {region === 'All' ? `All (${UNIVERSE_CATALOG.length})` : region}
            </button>
          ))}
        </div>
      </header>

      {/* Universe Selector: Horizontal Swipe Strip on Mobile, 6-Col Grid on Desktop */}
      <section aria-label="Choose a cinematic universe">
        <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5 sm:gap-3 overflow-x-auto sm:overflow-visible no-scrollbar pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x">
          {visibleUniverses.map((universe) => {
            const isActive = universe.id === activeUniverse.id;
            const uCount = universe.entries.filter(
              (e) => e.continuity !== 'bonus' && e.continuity !== 'upcoming'
            ).length;

            return (
              <button
                key={universe.id}
                type="button"
                onClick={() => handleSelectUniverse(universe.id)}
                className={`group shrink-0 sm:shrink snap-start w-[148px] sm:w-auto rounded-2xl p-3 sm:p-3.5 text-left border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45 ${
                  isActive
                    ? 'bg-white/[0.11] border-white/35 shadow-[0_12px_32px_-12px_rgba(241,243,246,0.22)]'
                    : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.2]'
                }`}
              >
                <span className="block text-[10px] font-mono-num uppercase tracking-wider text-[#9199A6] mb-1.5">
                  {universe.span}
                </span>
                <h2 className="font-display text-sm font-semibold text-[#F1F3F6] truncate">
                  {universe.shortName}
                </h2>
                <p className="text-[11px] text-[#9199A6] mt-0.5 font-mono-num">
                  {uCount} titles
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Universe Overview Card */}
      <section
        aria-label={`${activeUniverse.name} overview`}
        className="relative rounded-2xl sm:rounded-3xl glass-surface border border-white/[0.12] p-5 sm:p-8 overflow-hidden"
      >
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${activeUniverse.accentTone} opacity-60`}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-[#C9CFD8] font-mono-num">
              <span className="uppercase tracking-[0.14em] font-sans font-medium text-[#E2E6ED]">
                {activeUniverse.region} Universe
              </span>
              <span className="text-[#5C6470]">·</span>
              <span>{activeUniverse.span}</span>
              <span className="text-[#5C6470]">·</span>
              <span>{mainEntriesCount} Main Titles</span>
              {bonusCount > 0 && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span>+{bonusCount} Bonus</span>
                </>
              )}
              {upcomingCount > 0 && (
                <>
                  <span className="text-[#5C6470]">·</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="w-3 h-3" />
                    {upcomingCount} Upcoming
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#F1F3F6] tracking-tight">
              {activeUniverse.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#C9CFD8]/85 leading-relaxed">
              {activeUniverse.description}
            </p>
          </div>

          <div className="shrink-0">
            <GlassButton
              variant="glass"
              size="md"
              onClick={() =>
                onAskSkye(
                  `Give me a concise watch guide and essential highlights for the ${activeUniverse.name} (${activeUniverse.span}).`
                )
              }
              className="gap-2"
            >
              <SkyeEmblem size="xs" alt="Skye" />
              <span>Ask Skye Watch Guide</span>
            </GlassButton>
          </div>
        </div>

        {/* Phase Quick-Jump Strip */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/[0.08] flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {allPhases.map((phase) => (
            <button
              key={phase.name}
              type="button"
              onClick={() => {
                const target = document.getElementById(
                  `phase-${activeUniverse.id}-${phase.name.replace(/[^a-zA-Z0-9]/g, '-')}`
                );
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="shrink-0 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] px-3 py-2 text-left transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-[#F1F3F6] whitespace-nowrap">{phase.name}</p>
              <p className="text-[11px] font-mono-num text-[#9199A6] mt-0.5">
                {phase.entries.length} {phase.entries.length === 1 ? 'title' : 'titles'}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="Filter universe watchlist"
        className="flex flex-col xl:flex-row xl:items-center justify-between gap-3"
      >
        {/* Continuity Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setContinuityFilter('all')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              continuityFilter === 'all'
                ? 'bg-[#F1F3F6] text-[#07090D] border-white'
                : 'bg-white/[0.04] text-[#C9CFD8] border-white/[0.09] hover:border-white/25'
            }`}
          >
            All Labels
          </button>

          {availableContinuities.map((c) => {
            const label =
              c === 'mainline'
                ? activeUniverse.mainlineLabel
                : c === 'legacy'
                  ? activeUniverse.legacyLabel ?? 'Legacy'
                  : c === 'alternate'
                    ? activeUniverse.alternateLabel ?? 'Alternate'
                    : c === 'upcoming'
                      ? 'Upcoming'
                      : 'Bonus & Docs';
            return (
              <button
                key={c}
                type="button"
                onClick={() => setContinuityFilter(c)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  continuityFilter === c
                    ? 'bg-[#F1F3F6] text-[#07090D] border-white'
                    : 'bg-white/[0.04] text-[#C9CFD8] border-white/[0.09] hover:border-white/25'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Right: Format + Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="inline-flex items-center rounded-lg p-0.5 bg-white/[0.04] border border-white/[0.09] self-start">
            {(
              [
                ['all', 'All'],
                ['movie', 'Movies'],
                ['tv', 'TV'],
                ['extras', 'Shorts'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFormatFilter(val)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  formatFilter === val
                    ? 'bg-white/15 text-white'
                    : 'text-[#9199A6] hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:flex-initial sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#9199A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter titles or years..."
              className="w-full h-9 pl-8 pr-8 rounded-lg bg-white/[0.04] border border-white/[0.1] text-xs text-[#F1F3F6] placeholder-[#737B88] focus:outline-none focus:border-white/30"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9199A6] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Release-Order Phase Watchlists */}
      {filteredPhases.length === 0 ? (
        <div className="rounded-2xl glass-surface p-10 text-center space-y-3">
          <p className="text-sm text-[#C9CFD8]">No titles match your current filters.</p>
          <GlassButton
            variant="glass"
            size="sm"
            onClick={() => {
              setContinuityFilter('all');
              setFormatFilter('all');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </GlassButton>
        </div>
      ) : (
        <div className="space-y-9">
          {filteredPhases.map((phase) => (
            <section
              key={phase.name}
              id={`phase-${activeUniverse.id}-${phase.name.replace(/[^a-zA-Z0-9]/g, '-')}`}
              className="space-y-3 scroll-mt-20"
            >
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/[0.08] pb-2.5">
                <div>
                  <h3 className="font-display text-base sm:text-xl font-semibold text-[#F1F3F6] tracking-tight">
                    {phase.name}
                  </h3>
                  {phase.subtitle && (
                    <p className="text-xs text-[#9199A6] mt-0.5">{phase.subtitle}</p>
                  )}
                </div>

                <span className="font-mono-num text-xs text-[#9199A6]">
                  {phase.entries.length} {phase.entries.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {/* Clean Release-Order Watchlist Rows */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {phase.entries.map((entry) => {
                  const orderNum = entryOrderMap.get(entry.id);
                  const stub = buildMediaStub(entry);
                  const saved = stub ? isSaved(stub) : false;
                  const FormatIcon =
                    entry.format === 'movie'
                      ? Film
                      : entry.format === 'tv'
                        ? Tv
                        : entry.format === 'special'
                          ? Sparkles
                          : Clapperboard;

                  return (
                    <div
                      key={entry.id}
                      onClick={() => {
                        if (stub) onSelectMedia(stub);
                      }}
                      role={stub ? 'button' : undefined}
                      tabIndex={stub ? 0 : undefined}
                      onKeyDown={(e) => {
                        if (stub && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          onSelectMedia(stub);
                        }
                      }}
                      className={`group flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border border-white/[0.08] bg-white/[0.025] transition-all duration-200 ${
                        stub
                          ? 'hover:bg-white/[0.06] hover:border-white/[0.2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40'
                          : ''
                      }`}
                    >
                      {/* Release-Order Number */}
                      {orderNum !== undefined ? (
                        <span className="w-7 text-center font-mono-num text-xs font-semibold text-[#7C8594] group-hover:text-[#D7DCE4] shrink-0 transition-colors">
                          {String(orderNum).padStart(2, '0')}
                        </span>
                      ) : (
                        <span className="w-7 flex items-center justify-center text-[#7C8594] shrink-0">
                          <FormatIcon className="w-3.5 h-3.5" />
                        </span>
                      )}

                      {/* Title + Metadata */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span
                            className={`text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${getContinuityTone(
                              entry.continuity
                            )}`}
                          >
                            {getContinuityLabel(entry, activeUniverse)}
                          </span>

                          <span className="text-xs sm:text-sm font-medium text-[#F1F3F6] group-hover:text-white truncate">
                            {entry.title}
                          </span>

                          {entry.seasonLabel && (
                            <span className="text-[11px] text-[#D7DCE4] font-medium shrink-0">
                              — {entry.seasonLabel}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#9199A6] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <FormatIcon className="w-3 h-3 text-[#7C8594]" />
                            {getFormatLabel(entry.format)}
                          </span>
                          <span className="text-[#5C6470]">·</span>
                          <span className="font-mono-num">{entry.displayDate}</span>
                          {entry.note && (
                            <>
                              <span className="text-[#5C6470]">·</span>
                              <span className="truncate max-w-[220px] sm:max-w-[280px]">
                                {entry.note}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Quick Save to My List + Open Details */}
                      {stub && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWatchlist(stub);
                            }}
                            aria-label={
                              saved
                                ? `Remove ${entry.title} from My List`
                                : `Save ${entry.title} to My List`
                            }
                            title={saved ? 'In My List' : 'Add to My List'}
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                              saved
                                ? 'bg-white/15 border-white/30 text-white'
                                : 'bg-white/[0.03] border-white/[0.08] text-[#9199A6] hover:bg-white/[0.1] hover:text-white'
                            }`}
                          >
                            {saved ? (
                              <BookmarkCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <ChevronRight className="w-4 h-4 text-[#6B7280] group-hover:text-white group-hover:translate-x-0.5 transition-all hidden sm:block" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Ask Skye for Any Other Universe */}
      <section className="rounded-2xl glass-surface border border-white/[0.1] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <SkyeEmblem size="md" alt="Skye AI" className="shrink-0" />
          <div>
            <h3 className="font-display text-sm sm:text-base font-semibold text-[#F1F3F6]">
              Want a complete release-order watchlist for another franchise?
            </h3>
            <p className="text-xs sm:text-sm text-[#9199A6] mt-0.5">
              Ask Skye to list movies, TV seasons, anime arcs, and specials for any saga (Alien,
              Doctor Who, One Piece, James Bond, Fast &amp; Furious, and more).
            </p>
          </div>
        </div>
        <GlassButton
          variant="primary"
          size="md"
          onClick={() =>
            onAskSkye(
              'Build me a complete release-order watchlist (movies + TV seasons + shorts/specials) for a franchise I want to watch next.'
            )
          }
          className="shrink-0 self-start sm:self-center"
        >
          Ask Skye AI
        </GlassButton>
      </section>
    </div>
  );
};
