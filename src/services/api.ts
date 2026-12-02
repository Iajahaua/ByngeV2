import type {
  CollectionDetail,
  DeepCurateResponse,
  Genre,
  HomeFeedResponse,
  MediaDetails,
  MediaType,
  PaginatedMediaResponse,
  SkyeChatResponse,
  SkyeMoodPickResponse,
  SkyeTitleInsight,
  TmdbStatusResponse,
  TrailerPreviewResponse,
} from '../types/media';
import type { SortOption } from '../utils/catalogLogic';

const clientCache = new Map<string, { expiresAt: number; data: unknown }>();
const inFlightRequests = new Map<string, Promise<unknown>>();
const CLIENT_TTL_MS = 3 * 60 * 1000;
const MAX_CLIENT_CACHE = 150;

function setClientCache(key: string, data: unknown): void {
  if (clientCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = clientCache.keys().next().value;
    if (oldestKey) clientCache.delete(oldestKey);
  }
  clientCache.set(key, { expiresAt: Date.now() + CLIENT_TTL_MS, data });
}

async function fetchJson<T>(url: string, options?: RequestInit & { useCache?: boolean }): Promise<T> {
  const isGet = options?.method === undefined || options.method === 'GET';
  const useCache = options?.useCache ?? isGet;
  const canDedupe = useCache && isGet && !options?.signal;

  if (useCache) {
    const cached = clientCache.get(url);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data as T;
    }
  }

  if (canDedupe) {
    const pending = inFlightRequests.get(url);
    if (pending) {
      return pending as Promise<T>;
    }
  }

  const promise = (async () => {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message =
        typeof payload?.error === 'string' && payload.error
          ? payload.error
          : `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    if (useCache && payload?.source !== 'curated') {
      setClientCache(url, payload);
    }
    return payload as T;
  })();

  if (canDedupe) {
    inFlightRequests.set(url, promise);
    promise.finally(() => {
      if (inFlightRequests.get(url) === promise) {
        inFlightRequests.delete(url);
      }
    });
  }

  return promise;
}

export function clearClientCache(): void {
  clientCache.clear();
  inFlightRequests.clear();
}

export async function fetchHomeFeed(): Promise<HomeFeedResponse> {
  return fetchJson<HomeFeedResponse>('/api/tmdb/home');
}

export async function fetchGenres(): Promise<{ source: 'tmdb' | 'curated'; genres: Genre[] }> {
  return fetchJson<{ source: 'tmdb' | 'curated'; genres: Genre[] }>('/api/tmdb/genres');
}

export interface DiscoverParams {
  type: MediaType | 'all';
  category?: 'popular' | 'trending' | 'top_rated' | 'upcoming';
  genre?: number | null;
  sort?: SortOption;
  minRating?: number;
  decade?: string;
  language?: string;
  page?: number;
}

export async function fetchDiscover(params: DiscoverParams): Promise<PaginatedMediaResponse> {
  const qs = new URLSearchParams();
  qs.set('type', params.type);
  if (params.category) qs.set('category', params.category);
  if (params.genre) qs.set('genre', String(params.genre));
  if (params.sort) qs.set('sort', params.sort);
  if (params.minRating && params.minRating > 0) qs.set('minRating', String(params.minRating));
  if (params.decade && params.decade !== 'all') qs.set('decade', params.decade);
  if (params.language && params.language !== 'all') qs.set('language', params.language);
  if (params.page && params.page > 1) qs.set('page', String(params.page));

  return fetchJson<PaginatedMediaResponse>(`/api/tmdb/discover?${qs.toString()}`);
}

export async function fetchSearch(query: string, signal?: AbortSignal): Promise<PaginatedMediaResponse> {
  const qs = new URLSearchParams({ q: query });
  return fetchJson<PaginatedMediaResponse>(`/api/tmdb/search?${qs.toString()}`, {
    signal,
    useCache: true,
  });
}

export async function fetchMediaDetails(mediaType: MediaType, id: number): Promise<MediaDetails> {
  return fetchJson<MediaDetails>(`/api/tmdb/details/${mediaType}/${id}`);
}

export async function fetchCollectionDetails(collectionId: number): Promise<CollectionDetail> {
  return fetchJson<CollectionDetail>(`/api/tmdb/collection/${collectionId}`);
}

export async function fetchTrailerPreview(
  mediaType: MediaType,
  id: number
): Promise<TrailerPreviewResponse> {
  return fetchJson<TrailerPreviewResponse>(`/api/tmdb/trailer/${mediaType}/${id}`);
}

export async function fetchTmdbStatus(): Promise<TmdbStatusResponse> {
  return fetchJson<TmdbStatusResponse>('/api/tmdb/status', { useCache: false });
}

export async function clearServerCache(): Promise<void> {
  clearClientCache();
  await fetchJson('/api/tmdb/cache/clear', { method: 'POST', useCache: false });
}

export async function fetchDeepCurate(query: string): Promise<DeepCurateResponse> {
  return fetchJson<DeepCurateResponse>('/api/ai/curate', {
    method: 'POST',
    body: JSON.stringify({ query }),
    useCache: false,
  });
}

export interface SkyeChatPayload {
  message: string;
  history?: Array<{ role: 'user' | 'skye'; text: string }>;
  contextTitle?: {
    title: string;
    year: string;
    mediaType: MediaType;
    genres: string[];
  } | null;
  watchlistTitles?: string[];
}

export async function sendSkyeChat(payload: SkyeChatPayload): Promise<SkyeChatResponse> {
  return fetchJson<SkyeChatResponse>('/api/ai/skye/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
    useCache: false,
  });
}

export async function fetchSkyeTitleInsight(payload: {
  title: string;
  mediaType: MediaType;
  year: string;
  genres: string[];
  overview: string;
  rating: number;
  directorOrCreator?: string;
}): Promise<SkyeTitleInsight> {
  return fetchJson<SkyeTitleInsight>('/api/ai/skye/insight', {
    method: 'POST',
    body: JSON.stringify(payload),
    useCache: false,
  });
}

export async function fetchSkyeMoodPicks(
  mood: string,
  watchlistTitles: string[] = []
): Promise<SkyeMoodPickResponse> {
  return fetchJson<SkyeMoodPickResponse>('/api/ai/skye/mood', {
    method: 'POST',
    body: JSON.stringify({ mood, watchlistTitles }),
    useCache: false,
  });
}
