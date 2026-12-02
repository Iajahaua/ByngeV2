import type {
  AppearanceSettings,
  MediaItem,
  MediaType,
  StreamingProvider,
  WatchlistEntry,
} from '../types/media';

export const DEFAULT_PROVIDERS: StreamingProvider[] = [
  {
    id: 'bingr',
    name: 'Bingr',
    url: 'https://bingr.st/home',
    tagline: 'Curated Cinema & Series Hub',
    description:
      'Explore an expansive catalog of films and television series with streamlined external browsing.',
    monogram: 'BG',
    enabled: true,
    isBuiltIn: true,
    embedAuthorized: false,
  },
  {
    id: 'vidbox',
    name: 'Vidbox',
    url: 'https://vidbox.wtf/home',
    tagline: 'Minimalist On-Demand Library',
    description:
      'Launch into a fast, modern external streaming library built for effortless title discovery.',
    monogram: 'VB',
    enabled: true,
    isBuiltIn: true,
    embedAuthorized: false,
  },
  {
    id: 'net77',
    name: 'Net77',
    url: 'https://net77.cc/home',
    tagline: 'Global Entertainment Destination',
    description:
      'Access international cinema, trending premieres, and multi-season television collections externally.',
    monogram: 'N7',
    enabled: true,
    isBuiltIn: true,
    embedAuthorized: false,
  },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  theme: 'cinematic',
  glassIntensity: 'balanced',
  accent: 'gold',
  reducedMotion: false,
  posterDensity: 'comfortable',
  heroAutoRotate: true,
  hoverAutoPreview: true,
  heroCinematic: true,
};

export function createMediaKey(mediaType: MediaType, id: number): string {
  return `${mediaType}:${id}`;
}

export function formatYear(releaseDate?: string | null): string {
  if (!releaseDate || releaseDate.length < 4) return 'TBA';
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : 'TBA';
}

export function formatRuntime(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatRating(score?: number | null): string {
  if (typeof score !== 'number' || Number.isNaN(score) || score <= 0) return 'NR';
  return score.toFixed(1);
}

export function validateExternalUrl(rawUrl: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Please enter a website URL.' };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        normalized: '',
        error: 'Only http:// and https:// external URLs are permitted.',
      };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        normalized: '',
        error: 'Please enter a valid domain name (e.g., https://example.com).',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '', error: 'Enter a valid external URL.' };
  }
}

export function toWatchlistEntry(item: MediaItem): WatchlistEntry {
  return {
    key: createMediaKey(item.mediaType, item.id),
    id: item.id,
    mediaType: item.mediaType,
    title: item.title,
    posterPath: item.posterPath,
    backdropPath: item.backdropPath,
    releaseDate: item.releaseDate,
    voteAverage: item.voteAverage,
    genres: item.genres,
    addedAt: Date.now(),
  };
}

export function addToWatchlist(list: WatchlistEntry[], item: MediaItem): WatchlistEntry[] {
  const key = createMediaKey(item.mediaType, item.id);
  if (list.some((entry) => entry.key === key)) {
    return list;
  }
  return [toWatchlistEntry(item), ...list];
}

export function removeFromWatchlist(list: WatchlistEntry[], mediaType: MediaType, id: number): WatchlistEntry[] {
  const key = createMediaKey(mediaType, id);
  return list.filter((entry) => entry.key !== key);
}

export function toggleWatchlistItem(
  list: WatchlistEntry[],
  item: MediaItem
): { next: WatchlistEntry[]; added: boolean } {
  const key = createMediaKey(item.mediaType, item.id);
  const exists = list.some((entry) => entry.key === key);
  if (exists) {
    return { next: list.filter((entry) => entry.key !== key), added: false };
  }
  return { next: [toWatchlistEntry(item), ...list], added: true };
}

export function isInWatchlist(list: WatchlistEntry[], mediaType: MediaType, id: number): boolean {
  const key = createMediaKey(mediaType, id);
  return list.some((entry) => entry.key === key);
}

export function recordRecentlyViewed(
  history: MediaItem[],
  item: MediaItem,
  maxItems = 12
): MediaItem[] {
  const key = createMediaKey(item.mediaType, item.id);
  const filtered = history.filter((entry) => createMediaKey(entry.mediaType, entry.id) !== key);
  return [item, ...filtered].slice(0, maxItems);
}

export function addSearchHistoryTerm(history: string[], term: string, maxItems = 10): string[] {
  const cleaned = term.trim();
  if (!cleaned) return history;
  const lower = cleaned.toLowerCase();
  const deduped = history.filter((item) => item.toLowerCase() !== lower);
  return [cleaned, ...deduped].slice(0, maxItems);
}

export type SortOption = 'popularity' | 'rating' | 'release_date' | 'title';

export interface CatalogFilterOptions {
  mediaType?: MediaType | 'all';
  genreId?: number | null;
  minRating?: number;
  decade?: string; // e.g., '2020s', '2010s', 'all'
  sortBy?: SortOption;
  query?: string;
}

export function filterAndSortMedia(
  items: MediaItem[],
  options: CatalogFilterOptions
): MediaItem[] {
  const {
    mediaType = 'all',
    genreId = null,
    minRating = 0,
    decade = 'all',
    sortBy = 'popularity',
    query = '',
  } = options;

  const q = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (mediaType !== 'all' && item.mediaType !== mediaType) return false;
    if (genreId !== null && !item.genreIds.includes(genreId)) return false;
    if (minRating > 0 && item.voteAverage < minRating) return false;

    if (decade !== 'all') {
      const yr = Number(formatYear(item.releaseDate));
      if (Number.isNaN(yr)) return false;
      if (decade === '2020s' && (yr < 2020 || yr > 2029)) return false;
      if (decade === '2010s' && (yr < 2010 || yr > 2019)) return false;
      if (decade === 'classic' && yr >= 2010) return false;
    }

    if (q) {
      const inTitle = item.title.toLowerCase().includes(q);
      const inOverview = item.overview.toLowerCase().includes(q);
      const inGenres = item.genres.some((g) => g.toLowerCase().includes(q));
      const inDirector = (item.directorOrCreator ?? '').toLowerCase().includes(q);
      if (!inTitle && !inOverview && !inGenres && !inDirector) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.voteAverage - a.voteAverage || b.voteCount - a.voteCount;
      case 'release_date':
        return (b.releaseDate || '').localeCompare(a.releaseDate || '');
      case 'title':
        return a.title.localeCompare(b.title);
      case 'popularity':
      default:
        return b.popularity - a.popularity;
    }
  });

  return sorted;
}

export function buildPersonalizedRecommendations(
  pool: MediaItem[],
  watchlist: WatchlistEntry[],
  recentlyViewed: MediaItem[],
  limit = 10
): MediaItem[] {
  const excludedKeys = new Set<string>([
    ...watchlist.map((w) => w.key),
    ...recentlyViewed.map((r) => createMediaKey(r.mediaType, r.id)),
  ]);

  const genreWeights = new Map<string, number>();
  for (const w of watchlist) {
    for (const g of w.genres) {
      genreWeights.set(g, (genreWeights.get(g) ?? 0) + 3);
    }
  }
  for (const r of recentlyViewed) {
    for (const g of r.genres) {
      genreWeights.set(g, (genreWeights.get(g) ?? 0) + 2);
    }
  }

  const candidates = pool.filter((item) => !excludedKeys.has(createMediaKey(item.mediaType, item.id)));
  const sourceList = candidates.length > 0 ? candidates : pool;

  if (genreWeights.size === 0) {
    return [...sourceList]
      .sort((a, b) => b.voteAverage - a.voteAverage || b.popularity - a.popularity)
      .slice(0, limit);
  }

  return [...sourceList]
    .sort((a, b) => {
      const scoreA = a.genres.reduce((acc, g) => acc + (genreWeights.get(g) ?? 0), 0) * 10 + a.voteAverage;
      const scoreB = b.genres.reduce((acc, g) => acc + (genreWeights.get(g) ?? 0), 0) * 10 + b.voteAverage;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function createCustomProvider(
  existing: StreamingProvider[],
  input: { name: string; url: string; description: string; tagline?: string; logoUrl?: string }
): { provider?: StreamingProvider; error?: string } {
  const name = input.name.trim();
  if (name.length < 2) {
    return { error: 'Provider name must be at least 2 characters.' };
  }

  const urlCheck = validateExternalUrl(input.url);
  if (!urlCheck.valid) {
    return { error: urlCheck.error };
  }

  let normalizedLogoUrl: string | undefined;
  if (input.logoUrl && input.logoUrl.trim()) {
    const logoCheck = validateExternalUrl(input.logoUrl);
    if (!logoCheck.valid) {
      return { error: 'Logo URL must be a valid https:// image link (or leave blank to auto-detect).' };
    }
    normalizedLogoUrl = logoCheck.normalized;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'provider';

  const uniqueId = existing.some((p) => p.id === slug) ? `${slug}-${Date.now().toString(36)}` : slug;
  const monogram = name
    .split(/\s+/)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2) || name.slice(0, 2).toUpperCase();

  return {
    provider: {
      id: uniqueId,
      name,
      url: urlCheck.normalized,
      tagline: input.tagline?.trim() || 'External Streaming Platform',
      description:
        input.description.trim() || 'Explore films and series externally on this custom platform.',
      monogram,
      logoUrl: normalizedLogoUrl,
      enabled: true,
      isBuiltIn: false,
      embedAuthorized: false,
    },
  };
}

export interface HoverAnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface HoverPreviewPlacement {
  left: number;
  top: number;
  width: number;
}

export function computeHoverPreviewPosition(
  anchor: HoverAnchorRect,
  viewport: { width: number; height: number },
  cardSize: { width: number; height: number } = { width: 344, height: 372 },
  safeInsets?: { left?: number; right?: number; top?: number; bottom?: number }
): HoverPreviewPlacement {
  const leftInset = safeInsets?.left ?? (viewport.width >= 768 ? 96 : 16);
  const rightInset = safeInsets?.right ?? 16;
  const topInset = safeInsets?.top ?? 16;
  const bottomInset = safeInsets?.bottom ?? 16;

  const maxAvailableWidth = Math.max(240, viewport.width - leftInset - rightInset);
  const width = Math.min(cardSize.width, maxAvailableWidth);

  const idealLeft = anchor.left + anchor.width / 2 - width / 2;
  const minLeft = leftInset;
  const maxLeft = Math.max(minLeft, viewport.width - width - rightInset);
  const left = Math.round(Math.min(Math.max(idealLeft, minLeft), maxLeft));

  // Center vertically with slight upward bias so expanded card opens gracefully over poster
  const idealTop = anchor.top + anchor.height / 2 - cardSize.height / 2 - 12;
  const minTop = topInset;
  const maxTop = Math.max(minTop, viewport.height - cardSize.height - bottomInset);
  const top = Math.round(Math.min(Math.max(idealTop, minTop), maxTop));

  return { left, top, width };
}
