import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  CURATED_ITEMS,
  STANDARD_GENRES,
  getAllCuratedRecords,
  getCuratedDetails,
} from './src/data/curatedCatalog.ts';
import { filterAndSortMedia } from './src/utils/catalogLogic.ts';
import type { SortOption } from './src/utils/catalogLogic.ts';
import type {
  CollectionDetail,
  CollectionSummary,
  CuratedRecommendation,
  Genre,
  MediaDetails,
  MediaItem,
  MediaType,
} from './src/types/media.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_UPSTREAM = 'https://image.tmdb.org/t/p';
const TMDB_IMG_POSTER = '/api/tmdb/image/w500';
const TMDB_IMG_BACKDROP = '/api/tmdb/image/w1280';
const TMDB_IMG_PROFILE = '/api/tmdb/image/w185';
const ALLOWED_TMDB_IMG_SIZES = new Set(['w185', 'w342', 'w500', 'w780', 'w1280', 'original']);
const SAFE_TMDB_IMG_FILE = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

// Bounded server-side TTL cache for TMDB responses
interface CacheEntry {
  expiresAt: number;
  data: unknown;
}
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;
const tmdbCache = new Map<string, CacheEntry>();
const inFlightTmdb = new Map<string, Promise<unknown>>();

function getCached<T>(key: string): T | null {
  const hit = tmdbCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    tmdbCache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached(key: string, data: unknown): void {
  if (tmdbCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = tmdbCache.keys().next().value;
    if (oldestKey) tmdbCache.delete(oldestKey);
  }
  tmdbCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data });
}

function getTmdbCredential(): string {
  const raw = (process.env.TMDB_API_KEY || '').trim();
  if (!raw || raw === 'MY_TMDB_API_KEY') return '';
  return raw;
}

const GENRE_MAP = new Map<number, string>(STANDARD_GENRES.map((g) => [g.id, g.name]));

async function tmdbFetch<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
  const credential = getTmdbCredential();
  if (!credential) {
    throw new Error('TMDB_NOT_CONFIGURED');
  }

  const url = new URL(`${TMDB_BASE}${endpoint}`);
  url.searchParams.set('language', 'en-US');
  for (const [k, v] of Object.entries(params)) {
    if (k === 'language' && String(v) === '') {
      url.searchParams.delete('language');
    } else {
      url.searchParams.set(k, String(v));
    }
  }

  const isBearer = credential.length > 40 || credential.includes('.');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (isBearer) {
    headers.Authorization = `Bearer ${credential}`;
  } else {
    url.searchParams.set('api_key', credential);
  }

  const cacheKey = `${endpoint}?${url.searchParams.toString()}`;
  const cached = getCached<T>(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightTmdb.get(cacheKey);
  if (existingPromise) {
    return existingPromise as Promise<T>;
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url.toString(), { headers, signal: controller.signal });
      if (!response.ok) {
        throw new Error(`TMDB HTTP ${response.status}`);
      }
      const json = (await response.json()) as T;
      setCached(cacheKey, json);
      return json;
    } finally {
      clearTimeout(timeout);
    }
  })();

  inFlightTmdb.set(cacheKey, promise);
  promise.finally(() => {
    if (inFlightTmdb.get(cacheKey) === promise) {
      inFlightTmdb.delete(cacheKey);
    }
  });

  return promise;
}

interface RawTmdbEntry {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  genres?: Genre[];
  runtime?: number | null;
  episode_run_time?: number[];
  number_of_seasons?: number | null;
  number_of_episodes?: number | null;
  status?: string;
  original_language?: string;
  created_by?: Array<{ name: string }>;
  seasons?: Array<{
    season_number: number;
    name: string;
    episode_count: number;
    air_date?: string;
    overview?: string;
  }>;
  credits?: {
    cast?: Array<{ id: number; name: string; character?: string; profile_path?: string | null }>;
    crew?: Array<{ name: string; job?: string }>;
  };
  videos?: {
    results?: Array<{
      id: string;
      key: string;
      name: string;
      site: string;
      type: string;
      official?: boolean;
    }>;
  };
  images?: {
    logos?: Array<{
      file_path: string;
      iso_639_1?: string | null;
      vote_average?: number;
      width?: number;
    }>;
  };
  belongs_to_collection?: {
    id: number;
    name: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
  } | null;
  similar?: { results?: RawTmdbEntry[] };
  recommendations?: { results?: RawTmdbEntry[] };
}

function normalizeTmdbItem(raw: RawTmdbEntry, fallbackType: MediaType): MediaItem {
  const mediaType: MediaType =
    raw.media_type === 'movie' || raw.media_type === 'tv' ? raw.media_type : fallbackType;

  const genreIds = raw.genre_ids ?? raw.genres?.map((g) => g.id) ?? [];
  const genres =
    raw.genres?.map((g) => g.name) ??
    genreIds.map((id) => GENRE_MAP.get(id)).filter((n): n is string => Boolean(n));

  return {
    id: raw.id,
    mediaType,
    title: raw.title || raw.name || 'Untitled',
    tagline: raw.tagline,
    overview: raw.overview || 'No synopsis available yet.',
    posterPath: raw.poster_path ? `${TMDB_IMG_POSTER}${raw.poster_path}` : null,
    backdropPath: raw.backdrop_path ? `${TMDB_IMG_BACKDROP}${raw.backdrop_path}` : null,
    releaseDate: raw.release_date || raw.first_air_date || '',
    voteAverage: typeof raw.vote_average === 'number' ? Number(raw.vote_average.toFixed(1)) : 0,
    voteCount: raw.vote_count ?? 0,
    popularity: raw.popularity ?? 0,
    genreIds,
    genres: genres.length > 0 ? genres : [mediaType === 'movie' ? 'Cinema' : 'Series'],
    runtime: raw.runtime ?? raw.episode_run_time?.[0] ?? null,
    numberOfSeasons: raw.number_of_seasons ?? null,
    numberOfEpisodes: raw.number_of_episodes ?? null,
    source: 'tmdb',
  };
}

function createGeminiClient(): GoogleGenAI | null {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface RawTmdbCollection {
  id: number;
  name: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  parts?: RawTmdbEntry[];
}

const FEATURED_COLLECTION_SEEDS: Array<{ id: number; tagline: string }> = [
  { id: 86311, tagline: 'Earth’s Mightiest Saga' },
  { id: 726871, tagline: 'Arrakis Sci-Fi Epic' },
  { id: 404609, tagline: 'High Table Assassin Saga' },
  { id: 1241, tagline: 'Wizarding World Octology' },
  { id: 87359, tagline: 'IMF Espionage Anthology' },
  { id: 263, tagline: 'Gotham Noir Trilogy' },
  { id: 119, tagline: 'Middle-earth Fantasy Epic' },
  { id: 10, tagline: 'Skywalker Space Opera' },
  { id: 2344, tagline: 'Cyberpunk Reality Saga' },
  { id: 531241, tagline: 'Multiverse Web-Slinger Saga' },
];

function normalizeCollectionDetail(
  raw: RawTmdbCollection,
  fallbackTagline?: string
): CollectionDetail {
  const parts = (raw.parts ?? [])
    .map((p) => normalizeTmdbItem(p, 'movie'))
    .sort((a, b) => {
      const aDate = a.releaseDate || '9999-12-31';
      const bDate = b.releaseDate || '9999-12-31';
      return aDate.localeCompare(bDate);
    });

  const nowIso = new Date().toISOString().slice(0, 10);
  const releasedParts = parts.filter((p) => p.releaseDate && p.releaseDate <= nowIso);
  const upcomingCount = parts.length - releasedParts.length;

  const years = parts
    .map((p) => (p.releaseDate ? Number(p.releaseDate.slice(0, 4)) : NaN))
    .filter((y) => Number.isFinite(y));
  const yearSpan =
    years.length === 0
      ? undefined
      : years.length === 1 || Math.min(...years) === Math.max(...years)
        ? String(years[0])
        : `${Math.min(...years)}–${Math.max(...years)}`;

  const ratedParts = parts.filter((p) => p.voteAverage > 0 && p.voteCount >= 10);
  const averageRating =
    ratedParts.length > 0
      ? Number(
          (
            ratedParts.reduce((acc, p) => acc + p.voteAverage, 0) / ratedParts.length
          ).toFixed(1)
        )
      : undefined;

  const fallbackBackdrop =
    parts.find((p) => p.backdropPath)?.backdropPath ?? null;
  const fallbackPoster =
    parts.find((p) => p.posterPath)?.posterPath ?? null;

  return {
    id: raw.id,
    name: raw.name,
    tagline: fallbackTagline,
    overview: raw.overview || '',
    posterPath: raw.poster_path ? `${TMDB_IMG_POSTER}${raw.poster_path}` : fallbackPoster,
    backdropPath: raw.backdrop_path ? `${TMDB_IMG_BACKDROP}${raw.backdrop_path}` : fallbackBackdrop,
    filmCount: parts.length,
    yearSpan,
    averageRating,
    parts,
    releasedCount: releasedParts.length,
    upcomingCount,
  };
}

async function fetchNormalizedCollection(
  collectionId: number,
  fallbackTagline?: string
): Promise<CollectionDetail> {
  const raw = await tmdbFetch<RawTmdbCollection>(`/collection/${collectionId}`);
  return normalizeCollectionDetail(raw, fallbackTagline);
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Locked-down TMDB image proxy so posters/backdrops load reliably even when regional ISPs block image.tmdb.org
  app.get('/api/tmdb/image/:size/:file', async (req: Request, res: Response) => {
    const size = String(req.params.size || '');
    const file = String(req.params.file || '');

    if (!ALLOWED_TMDB_IMG_SIZES.has(size) || !SAFE_TMDB_IMG_FILE.test(file)) {
      res.status(400).end();
      return;
    }

    const fetchImageOnce = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const upstream = await fetch(`${TMDB_IMAGE_UPSTREAM}/${size}/${file}`, {
          signal: controller.signal,
          headers: { Accept: 'image/webp,image/jpeg,image/png,*/*' },
        });
        if (!upstream.ok) {
          return { status: upstream.status === 404 ? 404 : 502 as number, buffer: null as Buffer | null, contentType: '' };
        }
        const contentType = upstream.headers.get('content-type') || 'image/jpeg';
        if (!contentType.startsWith('image/')) {
          return { status: 502, buffer: null as Buffer | null, contentType: '' };
        }
        const buffer = Buffer.from(await upstream.arrayBuffer());
        return { status: 200, buffer, contentType };
      } catch {
        return { status: 502, buffer: null as Buffer | null, contentType: '' };
      } finally {
        clearTimeout(timeout);
      }
    };

    let result = await fetchImageOnce();
    if (result.status === 502) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      result = await fetchImageOnce();
    }

    if (result.status !== 200 || !result.buffer) {
      res.status(result.status).end();
      return;
    }

    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.send(result.buffer);
  });

  // Locked-down multi-tier original brand logo resolver for custom providers
  const SAFE_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
  const providerLogoCache = new Map<
    string,
    { expiresAt: number; buffer: Buffer; contentType: string }
  >();
  const PROVIDER_LOGO_TTL_MS = 24 * 60 * 60 * 1000;

  function isSafePublicHost(hostname: string): boolean {
    const h = hostname.trim().toLowerCase();
    if (!SAFE_DOMAIN_RE.test(h)) return false;
    if (
      h === 'localhost' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h.endsWith('.localhost') ||
      /^\d+\.\d+\.\d+\.\d+$/.test(h) ||
      h.includes(':')
    ) {
      return false;
    }
    return true;
  }

  function getPngWidth(buf: Buffer): number | null {
    // PNG signature (8 bytes) + IHDR length/type (8 bytes) -> width is uint32BE at offset 16
    if (
      buf.length >= 24 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return buf.readUInt32BE(16);
    }
    return null;
  }

  async function fetchSafeLogoImage(
    targetUrl: string,
    opts: { timeoutMs?: number; minPngWidth?: number } = {}
  ): Promise<{ buffer: Buffer; contentType: string } | null> {
    let parsed: URL;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!isSafePublicHost(parsed.hostname)) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 4500);
    try {
      const upstream = await fetch(parsed.toString(), {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'image/svg+xml,image/png,image/webp,image/avif,image/*,*/*;q=0.8',
        },
      });
      if (!upstream.ok) return null;
      if (upstream.url) {
        try {
          const finalParsed = new URL(upstream.url);
          if (!isSafePublicHost(finalParsed.hostname)) return null;
        } catch {
          return null;
        }
      }
      const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
      if (!contentType.startsWith('image/')) return null;

      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > 2 * 1024 * 1024) return null;
      const buffer = Buffer.from(arrayBuf);

      const isSvg = contentType.includes('svg');
      if (!isSvg && buffer.length < 250) return null;

      if (opts.minPngWidth) {
        const w = getPngWidth(buffer);
        if (w !== null && w < opts.minPngWidth) return null;
      }

      return { buffer, contentType: contentType.split(';')[0] || 'image/png' };
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function extractSiteLogoCandidates(html: string, baseUrl: string): string[] {
    const scored: Array<{ url: string; score: number }> = [];
    const seen = new Set<string>();

    const pushCandidate = (rawHref: string | undefined, score: number) => {
      if (!rawHref) return;
      const cleaned = rawHref.trim();
      if (!cleaned || cleaned.startsWith('data:') || cleaned.startsWith('javascript:')) return;
      try {
        const resolved = new URL(cleaned, baseUrl).toString();
        const u = new URL(resolved);
        if ((u.protocol !== 'https:' && u.protocol !== 'http:') || !isSafePublicHost(u.hostname)) {
          return;
        }
        if (seen.has(resolved)) return;
        seen.add(resolved);
        scored.push({ url: resolved, score });
      } catch {
        // Ignore malformed relative URLs
      }
    };

    // 1. Inspect <img ...> tags looking for site navbar/brand logo
    const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
    for (const tag of imgTags.slice(0, 40)) {
      const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      if (!src) continue;
      const lowerTag = tag.toLowerCase();
      const lowerSrc = src.toLowerCase();
      if (
        (lowerSrc.includes('logo') || lowerTag.includes('logo') || lowerTag.includes('brand')) &&
        !lowerSrc.includes('avatar') &&
        !lowerSrc.includes('banner') &&
        !lowerSrc.includes('poster')
      ) {
        let score = 95;
        if (lowerSrc.endsWith('.svg')) score += 15;
        else if (lowerSrc.endsWith('.png') || lowerSrc.endsWith('.webp')) score += 10;
        pushCandidate(src, score);
      }
    }

    // 2. Inspect <link rel="...icon..."> tags (apple-touch-icon, SVG icon, large PNG icon)
    const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
    for (const tag of linkTags) {
      const rel = (tag.match(/\brel=["']([^"']+)["']/i)?.[1] || '').toLowerCase();
      if (!rel.includes('icon')) continue;
      const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
      if (!href) continue;
      const sizes = tag.match(/\bsizes=["']([^"']+)["']/i)?.[1] || '';
      const maxDim = Math.max(0, ...sizes.split(/\D+/).map((n) => Number(n) || 0));
      let score = 60;
      if (href.toLowerCase().endsWith('.svg') || tag.toLowerCase().includes('image/svg')) {
        score = 92;
      } else if (rel.includes('apple-touch-icon')) {
        score = 86 + Math.min(maxDim / 20, 10);
      } else if (maxDim >= 128) {
        score = 85;
      } else if (maxDim >= 64) {
        score = 72;
      }
      pushCandidate(href, score);
    }

    // 3. Check og:image ONLY if its URL explicitly indicates a brand logo
    const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
    for (const tag of metaTags) {
      if (!/og:image/i.test(tag)) continue;
      const content = tag.match(/\bcontent=["']([^"']+)["']/i)?.[1];
      if (content && /logo|brand/i.test(content)) {
        pushCandidate(content, 78);
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map((c) => c.url).slice(0, 5);
  }

  app.get('/api/provider-logo', async (req: Request, res: Response) => {
    const rawDomain = String(req.query.domain || '').trim().toLowerCase().replace(/^www\./, '');
    const rawPageUrl = String(req.query.url || '').trim();

    if (!isSafePublicHost(rawDomain)) {
      res.status(400).end();
      return;
    }

    const cacheKey = rawDomain;
    const cached = providerLogoCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.send(cached.buffer);
      return;
    }

    const sendAndCache = (hit: { buffer: Buffer; contentType: string }) => {
      if (providerLogoCache.size >= 120) {
        const oldest = providerLogoCache.keys().next().value;
        if (oldest) providerLogoCache.delete(oldest);
      }
      providerLogoCache.set(cacheKey, {
        expiresAt: Date.now() + PROVIDER_LOGO_TTL_MS,
        buffer: hit.buffer,
        contentType: hit.contentType,
      });
      res.setHeader('Content-Type', hit.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.send(hit.buffer);
    };

    // Tier 1: Fetch site HTML & extract the site's own original navbar logo / SVG / apple-touch-icon
    let pageUrlToFetch = `https://${rawDomain}`;
    if (rawPageUrl) {
      try {
        const parsedPage = new URL(rawPageUrl);
        if (
          (parsedPage.protocol === 'https:' || parsedPage.protocol === 'http:') &&
          isSafePublicHost(parsedPage.hostname) &&
          parsedPage.hostname.replace(/^www\./, '').toLowerCase() === rawDomain
        ) {
          pageUrlToFetch = parsedPage.toString();
        }
      } catch {
        // Use root domain URL
      }
    }

    try {
      const htmlController = new AbortController();
      const htmlTimeout = setTimeout(() => htmlController.abort(), 3800);
      try {
        const pageRes = await fetch(pageUrlToFetch, {
          signal: htmlController.signal,
          redirect: 'follow',
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          },
        });
        if (pageRes.ok && (pageRes.headers.get('content-type') || '').includes('text/html')) {
          const rawHtml = (await pageRes.text()).slice(0, 160_000);
          const candidates = extractSiteLogoCandidates(rawHtml, pageRes.url || pageUrlToFetch);
          for (const candidateUrl of candidates.slice(0, 3)) {
            const img = await fetchSafeLogoImage(candidateUrl, { timeoutMs: 3200, minPngWidth: 40 });
            if (img) {
              sendAndCache(img);
              return;
            }
          }
        }
      } finally {
        clearTimeout(htmlTimeout);
      }
    } catch {
      // Proceed to Tier 2 high-res brand logo fallbacks
    }

    // Tier 2: Clearbit Official Brand Logo (high-res 256px logos for major global & streaming platforms)
    const rootParts = rawDomain.split('.');
    const rootDomain =
      rootParts.length > 2 ? rootParts.slice(-2).join('.') : rawDomain;

    const clearbitLogo = await fetchSafeLogoImage(
      `https://logo.clearbit.com/${encodeURIComponent(rootDomain)}?size=256`,
      { timeoutMs: 3200, minPngWidth: 48 }
    );
    if (clearbitLogo) {
      sendAndCache(clearbitLogo);
      return;
    }

    // Tier 3: High-res Google Favicon (reject tiny 16x16 generic globe fallback)
    const googleHighRes = await fetchSafeLogoImage(
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(rawDomain)}&sz=256`,
      { timeoutMs: 3500, minPngWidth: 32 }
    );
    if (googleHighRes) {
      sendAndCache(googleHighRes);
      return;
    }

    // Tier 4: DuckDuckGo icon fallback
    const ddgIcon = await fetchSafeLogoImage(
      `https://icons.duckduckgo.com/ip3/${encodeURIComponent(rawDomain)}.ico`,
      { timeoutMs: 3000 }
    );
    if (ddgIcon) {
      sendAndCache(ddgIcon);
      return;
    }

    res.status(404).end();
  });

  // Health & TMDB status
  app.get('/api/tmdb/status', async (_req: Request, res: Response) => {
    const credential = getTmdbCredential();
    const checkedAt = new Date().toISOString();

    if (!credential) {
      res.json({
        configured: false,
        connected: false,
        mode: 'curated',
        message:
          'TMDB_API_KEY is not configured on the server. Running in Curated Showcase Mode with verified cinema metadata.',
        checkedAt,
      });
      return;
    }

    try {
      await tmdbFetch('/configuration');
      res.json({
        configured: true,
        connected: true,
        mode: 'live',
        message: 'Connected to The Movie Database (TMDB) live API via server proxy.',
        checkedAt,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unable to reach TMDB';
      res.json({
        configured: true,
        connected: false,
        mode: 'curated',
        message: `TMDB connection check failed (${detail}). Serving Curated Showcase catalog until restored.`,
        checkedAt,
      });
    }
  });

  app.post('/api/tmdb/cache/clear', (_req: Request, res: Response) => {
    tmdbCache.clear();
    inFlightTmdb.clear();
    res.json({ cleared: true });
  });

  app.get('/api/tmdb/genres', async (_req: Request, res: Response) => {
    if (getTmdbCredential()) {
      try {
        const [movieG, tvG] = await Promise.all([
          tmdbFetch<{ genres: Genre[] }>('/genre/movie/list'),
          tmdbFetch<{ genres: Genre[] }>('/genre/tv/list'),
        ]);
        const merged = new Map<number, Genre>();
        for (const g of [...(movieG.genres ?? []), ...(tvG.genres ?? [])]) {
          merged.set(g.id, g);
          GENRE_MAP.set(g.id, g.name);
        }
        res.json({ source: 'tmdb', genres: Array.from(merged.values()) });
        return;
      } catch {
        // Fall through to standard genres
      }
    }
    res.json({ source: 'curated', genres: STANDARD_GENRES });
  });

  app.get('/api/tmdb/home', async (_req: Request, res: Response) => {
    if (getTmdbCredential()) {
      const cachedHome = getCached<Record<string, unknown>>('__assembled_home_feed__');
      if (cachedHome) {
        res.setHeader('Cache-Control', 'public, max-age=180');
        res.json(cachedHome);
        return;
      }

      try {
        const [
          trendingRes,
          popMoviesRes,
          popTvRes,
          topRatedRes,
          upcomingRes,
          nowPlayingRes,
          indianRes,
          animeRes,
          koreanRes,
          acclaimedTvRes,
          thrillerRes,
          ...collectionResults
        ] = await Promise.allSettled([
          tmdbFetch<{ results: RawTmdbEntry[] }>('/trending/all/week'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/movie/popular'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/tv/popular'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/movie/top_rated'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/movie/upcoming'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/movie/now_playing'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/discover/movie', {
            with_original_language: 'hi',
            sort_by: 'popularity.desc',
            'vote_count.gte': 15,
          }),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/discover/tv', {
            with_genres: 16,
            with_original_language: 'ja',
            sort_by: 'popularity.desc',
          }),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/discover/tv', {
            with_original_language: 'ko',
            sort_by: 'popularity.desc',
          }),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/tv/top_rated'),
          tmdbFetch<{ results: RawTmdbEntry[] }>('/discover/movie', {
            with_genres: '53,80',
            sort_by: 'popularity.desc',
            'vote_count.gte': 100,
          }),
          ...FEATURED_COLLECTION_SEEDS.map((seed) =>
            fetchNormalizedCollection(seed.id, seed.tagline)
          ),
        ]);

        if (trendingRes.status !== 'fulfilled' && popMoviesRes.status !== 'fulfilled') {
          throw new Error('Core TMDB home endpoints unavailable');
        }

        const trendingRaw = trendingRes.status === 'fulfilled' ? trendingRes.value : { results: [] };
        const popMoviesRaw = popMoviesRes.status === 'fulfilled' ? popMoviesRes.value : { results: [] };
        const popTvRaw = popTvRes.status === 'fulfilled' ? popTvRes.value : { results: [] };
        const topRatedRaw = topRatedRes.status === 'fulfilled' ? topRatedRes.value : { results: [] };
        const upcomingRaw = upcomingRes.status === 'fulfilled' ? upcomingRes.value : { results: [] };

        const trending = (trendingRaw.results ?? [])
          .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
          .map((r) => normalizeTmdbItem(r, 'movie'));
        const popularMovies = (popMoviesRaw.results ?? []).map((r) => normalizeTmdbItem(r, 'movie'));
        const popularTv = (popTvRaw.results ?? []).map((r) => normalizeTmdbItem(r, 'tv'));
        const topRated = (topRatedRaw.results ?? []).map((r) => normalizeTmdbItem(r, 'movie'));
        const upcoming = (upcomingRaw.results ?? []).map((r) => normalizeTmdbItem(r, 'movie'));
        const hero = trending.filter((item) => item.backdropPath).slice(0, 5);

        const nowPlaying =
          nowPlayingRes.status === 'fulfilled'
            ? (nowPlayingRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'movie')).slice(0, 14)
            : [];
        const indianCinema =
          indianRes.status === 'fulfilled'
            ? (indianRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'movie')).slice(0, 14)
            : [];
        const animeSeries =
          animeRes.status === 'fulfilled'
            ? (animeRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'tv')).slice(0, 14)
            : [];
        const koreanHits =
          koreanRes.status === 'fulfilled'
            ? (koreanRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'tv')).slice(0, 14)
            : [];
        const acclaimedTv =
          acclaimedTvRes.status === 'fulfilled'
            ? (acclaimedTvRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'tv')).slice(0, 14)
            : [];
        const thrillerCrime =
          thrillerRes.status === 'fulfilled'
            ? (thrillerRes.value.results ?? []).map((r) => normalizeTmdbItem(r, 'movie')).slice(0, 14)
            : [];

        const featuredCollections: CollectionSummary[] = [];
        for (const resItem of collectionResults) {
          if (resItem.status === 'fulfilled' && resItem.value.parts.length > 0) {
            const col = resItem.value;
            featuredCollections.push({
              id: col.id,
              name: col.name,
              tagline: col.tagline,
              overview: col.overview,
              posterPath: col.posterPath,
              backdropPath: col.backdropPath,
              filmCount: col.filmCount,
              yearSpan: col.yearSpan,
              averageRating: col.averageRating,
            });
          }
        }

        const assembledPayload = {
          source: 'tmdb',
          hero: hero.length > 0 ? hero : popularMovies.slice(0, 5),
          trending: trending.slice(0, 14),
          popularMovies: popularMovies.slice(0, 14),
          popularTv: popularTv.slice(0, 14),
          topRated: topRated.slice(0, 14),
          upcoming: upcoming.slice(0, 14),
          nowPlaying,
          indianCinema,
          animeSeries,
          koreanHits,
          acclaimedTv,
          thrillerCrime,
          featuredCollections,
        };

        setCached('__assembled_home_feed__', assembledPayload);
        res.setHeader('Cache-Control', 'public, max-age=180');
        res.json(assembledPayload);
        return;
      } catch {
        // Fallback cleanly to curated catalog
      }
    }

    const curatedMovies = CURATED_ITEMS.filter((i) => i.mediaType === 'movie');
    const curatedTv = CURATED_ITEMS.filter((i) => i.mediaType === 'tv');
    res.json({
      source: 'curated',
      hero: CURATED_ITEMS.filter((i) => i.categories?.includes('hero')),
      trending: CURATED_ITEMS.filter((i) => i.categories?.includes('trending')),
      popularMovies: CURATED_ITEMS.filter((i) => i.mediaType === 'movie' && i.categories?.includes('popular')),
      popularTv: curatedTv,
      topRated: [...CURATED_ITEMS].sort((a, b) => b.voteAverage - a.voteAverage).slice(0, 12),
      upcoming: CURATED_ITEMS.filter((i) => i.categories?.includes('upcoming')),
      nowPlaying: curatedMovies.slice(0, 10),
      indianCinema: curatedMovies.slice(0, 8),
      animeSeries: curatedTv.slice(0, 8),
      koreanHits: curatedTv.slice(0, 8),
      acclaimedTv: [...curatedTv].sort((a, b) => b.voteAverage - a.voteAverage).slice(0, 10),
      thrillerCrime: CURATED_ITEMS.filter((i) => i.genreIds.includes(53) || i.genreIds.includes(80)).slice(0, 10),
      featuredCollections: [],
    });
  });

  app.get('/api/tmdb/discover', async (req: Request, res: Response) => {
    const rawType = String(req.query.type || 'movie');
    const type: MediaType | 'all' = rawType === 'tv' ? 'tv' : rawType === 'all' ? 'all' : 'movie';
    const category = String(req.query.category || 'popular');
    const genreId = req.query.genre ? Number(req.query.genre) : null;
    const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
    const decade = String(req.query.decade || 'all');
    const language = String(req.query.language || 'all').trim().toLowerCase().slice(0, 8);
    const sortBy = String(req.query.sort || 'popularity') as SortOption;
    const page = Math.max(1, Math.min(50, Number(req.query.page) || 1));

    const effectiveType: MediaType = type === 'all' ? 'movie' : type;

    if (getTmdbCredential() && (type !== 'all' || language !== 'all')) {
      try {
        let endpoint = `/${effectiveType}/popular`;
        const params: Record<string, string | number> = { page };

        const useDiscover =
          Boolean(genreId) ||
          minRating > 0 ||
          decade !== 'all' ||
          language !== 'all' ||
          sortBy !== 'popularity';

        if (useDiscover) {
          endpoint = `/discover/${effectiveType}`;
          const tmdbSortMap: Record<string, string> = {
            popularity: 'popularity.desc',
            rating: 'vote_average.desc',
            release_date: effectiveType === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc',
            title: effectiveType === 'movie' ? 'original_title.asc' : 'name.asc',
          };
          params.sort_by = tmdbSortMap[sortBy] || 'popularity.desc';
          if (sortBy === 'rating') params['vote_count.gte'] = language !== 'all' ? 50 : 200;
          if (genreId && Number.isInteger(genreId)) params.with_genres = genreId;
          if (minRating > 0) params['vote_average.gte'] = minRating;
          if (language !== 'all' && /^[a-z]{2}$/.test(language)) {
            params.with_original_language = language;
          }
          if (decade === '2020s') {
            params[effectiveType === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte'] = '2020-01-01';
          } else if (decade === '2010s') {
            params[effectiveType === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte'] = '2010-01-01';
            params[effectiveType === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte'] = '2019-12-31';
          } else if (decade === 'classic') {
            params[effectiveType === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte'] = '2009-12-31';
          }
        } else if (category === 'trending') {
          endpoint = `/trending/${effectiveType}/week`;
        } else if (category === 'top_rated') {
          endpoint = `/${effectiveType}/top_rated`;
        } else if (category === 'upcoming' && effectiveType === 'movie') {
          endpoint = `/movie/upcoming`;
        }

        const data = await tmdbFetch<{
          page: number;
          total_pages: number;
          total_results: number;
          results: RawTmdbEntry[];
        }>(endpoint, params);

        res.json({
          source: 'tmdb',
          page: data.page ?? page,
          totalPages: Math.min(data.total_pages ?? 1, 50),
          totalResults: data.total_results ?? 0,
          results: (data.results ?? []).map((r) => normalizeTmdbItem(r, effectiveType)),
        });
        return;
      } catch {
        // Fallback to curated
      }
    }

    let pool = CURATED_ITEMS;
    if (category === 'upcoming') {
      pool = CURATED_ITEMS.filter((i) => i.categories?.includes('upcoming'));
    } else if (category === 'trending') {
      pool = CURATED_ITEMS.filter((i) => i.categories?.includes('trending'));
    } else if (category === 'top_rated') {
      pool = [...CURATED_ITEMS].sort((a, b) => b.voteAverage - a.voteAverage);
    }

    const filtered = filterAndSortMedia(pool, {
      mediaType: type,
      genreId: genreId && !Number.isNaN(genreId) ? genreId : null,
      minRating: Number.isNaN(minRating) ? 0 : minRating,
      decade,
      sortBy: category === 'top_rated' && sortBy === 'popularity' ? 'rating' : sortBy,
    });

    res.json({
      source: 'curated',
      page: 1,
      totalPages: 1,
      totalResults: filtered.length,
      results: filtered,
    });
  });

  app.get('/api/tmdb/search', async (req: Request, res: Response) => {
    const query = String(req.query.q || '').trim().slice(0, 120);
    const page = Math.max(1, Math.min(20, Number(req.query.page) || 1));

    if (!query) {
      res.json({ source: getTmdbCredential() ? 'tmdb' : 'curated', page: 1, totalPages: 1, totalResults: 0, results: [] });
      return;
    }

    if (getTmdbCredential()) {
      try {
        const data = await tmdbFetch<{
          page: number;
          total_pages: number;
          total_results: number;
          results: RawTmdbEntry[];
        }>('/search/multi', { query, page, include_adult: 'false' });

        const items = (data.results ?? [])
          .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
          .map((r) => normalizeTmdbItem(r, 'movie'));

        res.json({
          source: 'tmdb',
          page: data.page ?? 1,
          totalPages: Math.min(data.total_pages ?? 1, 20),
          totalResults: items.length,
          results: items,
        });
        return;
      } catch {
        // Fallback to curated search
      }
    }

    const qLower = query.toLowerCase();
    const matched = getAllCuratedRecords()
      .filter((record) => {
        const inCast = record.cast.some((c) => c.name.toLowerCase().includes(qLower));
        return (
          record.title.toLowerCase().includes(qLower) ||
          record.overview.toLowerCase().includes(qLower) ||
          record.genres.some((g) => g.toLowerCase().includes(qLower)) ||
          (record.directorOrCreator ?? '').toLowerCase().includes(qLower) ||
          inCast
        );
      })
      .map((record) => {
        const { cast: _c, videos: _v, seasons: _s, similarIds: _sim, status: _st, originalLanguage: _ol, ...item } = record;
        return item as MediaItem;
      });

    res.json({
      source: 'curated',
      page: 1,
      totalPages: 1,
      totalResults: matched.length,
      results: matched,
    });
  });

  app.get('/api/tmdb/details/:mediaType/:id', async (req: Request, res: Response) => {
    const rawType = req.params.mediaType;
    const mediaType: MediaType = rawType === 'tv' ? 'tv' : 'movie';
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }

    if (getTmdbCredential()) {
      try {
        const raw = await tmdbFetch<RawTmdbEntry>(`/${mediaType}/${id}`, {
          append_to_response: 'credits,videos,similar,recommendations,images',
          include_image_language: 'en,null',
        });

        const base = normalizeTmdbItem(raw, mediaType);
        const director =
          mediaType === 'movie'
            ? raw.credits?.crew?.find((c) => c.job === 'Director')?.name
            : raw.created_by?.map((c) => c.name).join(', ');

        const logos = raw.images?.logos ?? [];
        const preferredLogo =
          logos.find((l) => l.iso_639_1 === 'en' && l.file_path.endsWith('.png')) ??
          logos.find((l) => l.iso_639_1 === 'en') ??
          logos[0] ??
          null;

        const details: MediaDetails = {
          ...base,
          logoPath: preferredLogo?.file_path ? `${TMDB_IMG_POSTER}${preferredLogo.file_path}` : null,
          directorOrCreator: director || undefined,
          status: raw.status,
          originalLanguage: raw.original_language,
          collection: raw.belongs_to_collection?.id
            ? {
                id: raw.belongs_to_collection.id,
                name: raw.belongs_to_collection.name,
                posterPath: raw.belongs_to_collection.poster_path
                  ? `${TMDB_IMG_POSTER}${raw.belongs_to_collection.poster_path}`
                  : null,
                backdropPath: raw.belongs_to_collection.backdrop_path
                  ? `${TMDB_IMG_BACKDROP}${raw.belongs_to_collection.backdrop_path}`
                  : null,
              }
            : null,
          cast: (raw.credits?.cast ?? []).slice(0, 10).map((c) => ({
            id: c.id,
            name: c.name,
            character: c.character || '',
            profilePath: c.profile_path ? `${TMDB_IMG_PROFILE}${c.profile_path}` : null,
          })),
          videos: (raw.videos?.results ?? [])
            .filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
            .map((v) => ({
              id: v.id,
              key: v.key,
              name: v.name,
              site: 'YouTube' as const,
              type: v.type,
              official: Boolean(v.official),
            })),
          seasons: (raw.seasons ?? [])
            .filter((s) => s.season_number > 0)
            .map((s) => ({
              seasonNumber: s.season_number,
              name: s.name,
              episodeCount: s.episode_count,
              airDate: s.air_date || '',
              overview: s.overview || '',
            })),
          similar: (raw.similar?.results ?? []).slice(0, 8).map((r) => normalizeTmdbItem(r, mediaType)),
          recommendations: (raw.recommendations?.results ?? [])
            .slice(0, 8)
            .map((r) => normalizeTmdbItem(r, mediaType)),
        };

        res.json(details);
        return;
      } catch {
        // Fallback to curated details if present
      }
    }

    const curated = getCuratedDetails(mediaType, id);
    if (!curated) {
      res.status(404).json({ error: 'Title details were not found.' });
      return;
    }
    res.json(curated);
  });

  // Franchise & Saga Collection detail endpoint (chronological watch order + saga stats)
  app.get('/api/tmdb/collection/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid collection ID.' });
      return;
    }

    const seed = FEATURED_COLLECTION_SEEDS.find((s) => s.id === id);
    if (getTmdbCredential()) {
      try {
        const detail = await fetchNormalizedCollection(id, seed?.tagline);
        res.json(detail);
        return;
      } catch {
        res.status(404).json({ error: 'Saga collection could not be loaded.' });
        return;
      }
    }

    res.status(503).json({ error: 'Live TMDB connection is required to browse saga collections.' });
  });

  // Lightweight cached trailer lookup for hover preview cards & hero auto-preview
  const trailerCache = new Map<
    string,
    {
      expiresAt: number;
      data: { key: string | null; keys: string[]; name: string | null; type: string | null };
    }
  >();
  const TRAILER_CACHE_TTL_MS = 30 * 60 * 1000;

  app.get('/api/tmdb/trailer/:mediaType/:id', async (req: Request, res: Response) => {
    const rawType = req.params.mediaType;
    const mediaType: MediaType = rawType === 'tv' ? 'tv' : 'movie';
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }

    const cacheKey = `${mediaType}:${id}`;
    const cached = trailerCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      res.json(cached.data);
      return;
    }

    let result: { key: string | null; keys: string[]; name: string | null; type: string | null } = {
      key: null,
      keys: [],
      name: null,
      type: null,
    };

    type RawVideo = {
      key: string;
      name: string;
      site: string;
      type: string;
      official?: boolean;
      iso_639_1?: string;
    };

    const scoreVideo = (v: RawVideo): number => {
      let score = 0;
      if (v.type === 'Trailer') score += 100;
      else if (v.type === 'Teaser') score += 75;
      else if (v.type === 'Clip') score += 45;
      else if (v.type === 'Opening Credits') score += 35;
      else if (v.type === 'Featurette') score += 20;
      if (v.official) score += 25;
      if (v.iso_639_1 === 'en') score += 15;
      return score;
    };

    if (getTmdbCredential()) {
      try {
        const videoRes = await tmdbFetch<{ results?: RawVideo[] }>(`/${mediaType}/${id}/videos`, {
          include_video_language: 'en,hi,ko,ja,fr,es,de,ta,te,null',
        });

        let rawVideos = videoRes.results ?? [];
        if (rawVideos.length === 0) {
          // Fallback to all languages (essential for regional, anime & international titles)
          const anyLangRes = await tmdbFetch<{ results?: RawVideo[] }>(
            `/${mediaType}/${id}/videos`,
            { language: '' }
          );
          rawVideos = anyLangRes.results ?? [];
        }

        const seenKeys = new Set<string>();
        const ytVideos = rawVideos
          .filter(
            (v) =>
              v.site === 'YouTube' &&
              typeof v.key === 'string' &&
              /^[A-Za-z0-9_-]{6,20}$/.test(v.key) &&
              !seenKeys.has(v.key) &&
              (seenKeys.add(v.key), true)
          )
          .sort((a, b) => scoreVideo(b) - scoreVideo(a));

        const best = ytVideos[0] ?? null;
        if (best) {
          result = {
            key: best.key,
            keys: ytVideos.slice(0, 4).map((v) => v.key),
            name: best.name,
            type: best.type,
          };
        }
      } catch {
        // Fallback to curated catalog videos below
      }
    }

    if (!result.key) {
      const curated = getCuratedDetails(mediaType, id);
      const curatedYt = (curated?.videos ?? []).filter((v) => v.site === 'YouTube');
      const bestCurated =
        curatedYt.find((v) => v.type === 'Trailer') ?? curatedYt[0] ?? null;
      if (bestCurated) {
        const ordered = [
          bestCurated.key,
          ...curatedYt.map((v) => v.key).filter((k) => k !== bestCurated.key),
        ].slice(0, 4);
        result = {
          key: bestCurated.key,
          keys: ordered,
          name: bestCurated.name,
          type: bestCurated.type,
        };
      }
    }

    if (trailerCache.size > 250) {
      const oldestKey = trailerCache.keys().next().value;
      if (oldestKey) trailerCache.delete(oldestKey);
    }
    trailerCache.set(cacheKey, { expiresAt: Date.now() + TRAILER_CACHE_TTL_MS, data: result });
    res.json(result);
  });

  // Helper to resolve a title suggested by Skye against live TMDB or curated catalog
  async function resolveTitleToMediaItem(
    title: string,
    mediaType: MediaType,
    year?: string
  ): Promise<MediaItem | null> {
    const cleanTitle = title.trim().toLowerCase();
    const cleanYear = (year || '').trim().slice(0, 4);
    const curatedMatch =
      CURATED_ITEMS.find((item) => item.title.toLowerCase() === cleanTitle) ?? null;

    if (getTmdbCredential()) {
      try {
        const searchRes = await tmdbFetch<{ results: RawTmdbEntry[] }>(`/search/${mediaType}`, {
          query: title,
        });
        const candidates = searchRes.results ?? [];
        if (candidates.length > 0) {
          const exactWithYear =
            cleanYear.length === 4
              ? candidates.find((c) => {
                  const t = (c.title || c.name || '').trim().toLowerCase();
                  const d = (c.release_date || c.first_air_date || '').slice(0, 4);
                  return t === cleanTitle && d === cleanYear;
                })
              : undefined;
          const exactTitle = candidates.find(
            (c) => (c.title || c.name || '').trim().toLowerCase() === cleanTitle
          );
          const sameYear =
            cleanYear.length === 4
              ? candidates.find(
                  (c) => (c.release_date || c.first_air_date || '').slice(0, 4) === cleanYear
                )
              : undefined;
          const chosen = exactWithYear ?? sameYear ?? exactTitle ?? candidates[0];
          return normalizeTmdbItem(chosen, mediaType);
        }
      } catch {
        // Fallback to curated match if live search fails
      }
    }
    return curatedMatch;
  }

  const SKYE_SYSTEM_BASE =
    'You are Skye, BYNGE’s warm, perceptive, refined female AI cinema companion powered by Gemini. You speak naturally like a knowledgeable cinephile friend — articulate, warm, concise, and never robotic or cliché. Match the user’s language effortlessly (respond in natural Hinglish if they write in Hindi/Hinglish, or crisp English if they write in English). Always recommend real, released or officially announced movies and TV shows.';

  function extractGeminiErrorMeta(err: unknown): { code?: number; status?: string; rawMessage: string } {
    const rawMessage = err instanceof Error ? err.message : String(err || '');
    const errObj = err as { status?: number; code?: number } | null;
    let code = typeof errObj?.status === 'number' ? errObj.status : typeof errObj?.code === 'number' ? errObj.code : undefined;
    let status: string | undefined;

    try {
      const jsonStart = rawMessage.indexOf('{');
      if (jsonStart !== -1) {
        const parsed = JSON.parse(rawMessage.slice(jsonStart)) as {
          error?: { code?: number; status?: string; message?: string };
        };
        if (parsed?.error) {
          code = parsed.error.code ?? code;
          status = parsed.error.status;
          return { code, status, rawMessage: parsed.error.message || rawMessage };
        }
      }
    } catch {
      // Keep rawMessage
    }

    return { code, status, rawMessage };
  }

  function isRetryableGeminiError(err: unknown): boolean {
    const { code, status, rawMessage } = extractGeminiErrorMeta(err);
    const lower = rawMessage.toLowerCase();
    return (
      code === 503 ||
      code === 429 ||
      code === 500 ||
      code === 502 ||
      code === 504 ||
      status === 'UNAVAILABLE' ||
      status === 'RESOURCE_EXHAUSTED' ||
      status === 'INTERNAL' ||
      lower.includes('high demand') ||
      lower.includes('overloaded') ||
      lower.includes('unavailable') ||
      lower.includes('try again later')
    );
  }

  function formatGeminiError(err: unknown, fallback: string): { httpStatus: number; message: string } {
    const { code, status, rawMessage } = extractGeminiErrorMeta(err);
    const lower = rawMessage.toLowerCase();

    if (
      code === 403 ||
      status === 'PERMISSION_DENIED' ||
      lower.includes('api_key_invalid') ||
      lower.includes('api key not valid')
    ) {
      return {
        httpStatus: 403,
        message: 'Skye could not authenticate with Gemini. Please check GEMINI_API_KEY in Settings > Secrets.',
      };
    }

    if (code === 429 || status === 'RESOURCE_EXHAUSTED') {
      return {
        httpStatus: 429,
        message: 'Skye hit a temporary Gemini rate limit. Please wait a few seconds and try again.',
      };
    }

    if (code === 503 || status === 'UNAVAILABLE' || lower.includes('high demand') || lower.includes('overloaded')) {
      return {
        httpStatus: 503,
        message: 'Gemini is experiencing a brief high-demand spike. Please try asking Skye again in a moment.',
      };
    }

    const cleanMsg = rawMessage.trim().startsWith('{') ? fallback : rawMessage.slice(0, 220) || fallback;
    return { httpStatus: 502, message: cleanMsg };
  }

  function parseJsonResponse<T>(text: string | undefined): T {
    const trimmed = (text ?? '{}').trim();
    const cleaned = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(cleaned || '{}') as T;
  }

  function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('UPSTREAM_TIMEOUT: Gemini took too long to respond.'));
      }, timeoutMs);
      promise
        .then((val) => {
          clearTimeout(timer);
          resolve(val);
        })
        .catch((err) => {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  async function generateGeminiJson<T>(
    ai: GoogleGenAI,
    options: {
      contents: string;
      systemInstruction: string;
      responseSchema: Record<string, unknown>;
      preferHighThinking?: boolean;
    }
  ): Promise<{ data: T; modelUsed: string }> {
    // Fast-first strategy: gemini-3.1-flash-lite delivers ~1.5-3s interactive replies
    // without 503 high-demand stalls, while Deep Curate tries gemini-4-hydrogen first with a strict 10s cap.
    const attempts: Array<{
      model: string;
      thinkingLevel: ThinkingLevel | null;
      delayMs: number;
      timeoutMs: number;
    }> = options.preferHighThinking
      ? [
          {
            model: 'gemini-4-hydrogen',
            thinkingLevel: ThinkingLevel.HIGH,
            delayMs: 0,
            timeoutMs: 11000,
          },
          {
            model: 'gemini-3.1-flash-lite',
            thinkingLevel: null,
            delayMs: 150,
            timeoutMs: 12000,
          },
          {
            model: 'gemini-3.1-flash-lite',
            thinkingLevel: null,
            delayMs: 600,
            timeoutMs: 14000,
          },
        ]
      : [
          {
            model: 'gemini-3.1-flash-lite',
            thinkingLevel: null,
            delayMs: 0,
            timeoutMs: 12000,
          },
          {
            model: 'gemini-4-hydrogen',
            thinkingLevel: ThinkingLevel.LOW,
            delayMs: 200,
            timeoutMs: 11000,
          },
          {
            model: 'gemini-3.1-flash-lite',
            thinkingLevel: null,
            delayMs: 500,
            timeoutMs: 14000,
          },
        ];

    let lastErr: unknown;
    for (const attempt of attempts) {
      if (attempt.delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
      }

      try {
        const config: Record<string, unknown> = {
          systemInstruction: options.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: options.responseSchema,
        };
        if (attempt.thinkingLevel) {
          config.thinkingConfig = { thinkingLevel: attempt.thinkingLevel };
        }

        const response = await withTimeout(
          ai.models.generateContent({
            model: attempt.model,
            contents: options.contents,
            config,
          }),
          attempt.timeoutMs
        );

        const data = parseJsonResponse<T>(response.text);
        return { data, modelUsed: attempt.model };
      } catch (err) {
        lastErr = err;
        const isTimeout = err instanceof Error && err.message.includes('UPSTREAM_TIMEOUT');
        if (!isTimeout && !isRetryableGeminiError(err)) {
          throw err;
        }
      }
    }

    throw lastErr;
  }

  // High-Thinking Deep Curate endpoint (Skye Deep Curate via server-side Gemini SDK)
  app.post('/api/ai/curate', async (req: Request, res: Response) => {
    const prompt = String(req.body?.query || '').trim().slice(0, 500);
    if (prompt.length < 3) {
      res.status(400).json({ error: 'Please describe the mood, themes, or films you want to explore.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Skye AI requires a configured server-side GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const catalogContext = CURATED_ITEMS.map(
      (i) => `${i.title} (${i.releaseDate.slice(0, 4)}, ${i.mediaType}, genres: ${i.genres.join('/')}, rating: ${i.voteAverage})`
    ).join('\n');

    try {
      const { data: parsed, modelUsed } = await generateGeminiJson<{
        curatorNote?: string;
        recommendations?: Array<{ title: string; year: string; mediaType: string; reason: string }>;
      }>(ai, {
        contents: `User cinema discovery request: "${prompt}"\n\nAvailable featured catalog titles:\n${catalogContext}\n\nAs Skye, provide a warm concise curatorial note (2 sentences max) and exactly 4 deeply reasoned film or TV recommendations. Prefer iconic critically acclaimed real cinema/TV works (including global and Indian cinema when fitting).`,
        systemInstruction: `${SKYE_SYSTEM_BASE} Think carefully about cinematography, pacing, thematic resonance, directorial craft, and tone.`,
        preferHighThinking: true,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            curatorNote: {
              type: Type.STRING,
              description: 'Skye’s warm, refined 1-2 sentence editorial note explaining the thematic thread.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  year: { type: Type.STRING },
                  mediaType: { type: Type.STRING, description: 'Either movie or tv' },
                  reason: {
                    type: Type.STRING,
                    description: 'Concise 1-2 sentence explanation of why this title fits the query.',
                  },
                },
                required: ['title', 'year', 'mediaType', 'reason'],
              },
            },
          },
          required: ['curatorNote', 'recommendations'],
        },
      });

      const rawRecs = (parsed.recommendations ?? []).slice(0, 4);
      const recommendations: CuratedRecommendation[] = await Promise.all(
        rawRecs.map(async (rec) => {
          const mediaType: MediaType = rec.mediaType === 'tv' ? 'tv' : 'movie';
          const matchedItem = await resolveTitleToMediaItem(rec.title, mediaType, rec.year);
          return {
            title: rec.title,
            year: rec.year,
            mediaType,
            reason: rec.reason,
            matchedItem,
          };
        })
      );

      res.json({
        curatorNote: parsed.curatorNote || 'Here are four picks I curated for your mood.',
        recommendations,
        modelUsed,
      });
    } catch (err) {
      const { httpStatus, message } = formatGeminiError(err, 'Unable to complete Skye Deep Curate right now.');
      res.status(httpStatus).json({ error: message });
    }
  });

  // Skye AI Conversational Cinema Companion (multi-turn chat + live clickable TMDB cards)
  app.post('/api/ai/skye/chat', async (req: Request, res: Response) => {
    const message = String(req.body?.message || '').trim().slice(0, 600);
    if (!message) {
      res.status(400).json({ error: 'Please ask Skye a question or describe what you feel like watching.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Skye requires a configured server-side GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const historyTranscript = historyRaw
      .map((m: { role?: string; text?: string }) => {
        const speaker = m.role === 'skye' ? 'Skye' : 'User';
        return `${speaker}: ${String(m.text || '').slice(0, 300)}`;
      })
      .join('\n');

    const contextTitle = req.body?.contextTitle
      ? `Currently viewing on BYNGE: ${String(req.body.contextTitle.title || '')} (${String(req.body.contextTitle.year || '')}, ${String(req.body.contextTitle.mediaType || 'movie')}, genres: ${Array.isArray(req.body.contextTitle.genres) ? req.body.contextTitle.genres.join(', ') : ''})`
      : '';
    const watchlistNames = Array.isArray(req.body?.watchlistTitles)
      ? req.body.watchlistTitles.slice(0, 8).map(String).join(', ')
      : '';

    const promptText = [
      contextTitle,
      watchlistNames ? `User's saved watchlist includes: ${watchlistNames}` : '',
      historyTranscript ? `Recent conversation:\n${historyTranscript}` : '',
      `User now says: "${message}"`,
      'Reply warmly as Skye in 2-4 crisp sentences. Whenever recommendations are helpful (or asked for), include 2 to 4 real movies or TV shows in recommendations[]. Also provide 2-3 short natural follow-up prompts the user can tap next.',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const { data: parsed, modelUsed } = await generateGeminiJson<{
        reply?: string;
        recommendations?: Array<{ title: string; year: string; mediaType: string; note: string }>;
        followUpPrompts?: string[];
      }>(ai, {
        contents: promptText,
        systemInstruction: SKYE_SYSTEM_BASE,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Skye’s warm, concise conversational reply (2-4 sentences).',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  year: { type: Type.STRING },
                  mediaType: { type: Type.STRING, description: 'Either movie or tv' },
                  note: {
                    type: Type.STRING,
                    description: 'A crisp 1-sentence reason why Skye recommends this title.',
                  },
                },
                required: ['title', 'year', 'mediaType', 'note'],
              },
            },
            followUpPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 short follow-up suggestions (under 8 words each).',
            },
          },
          required: ['reply', 'recommendations', 'followUpPrompts'],
        },
      });

      const rawRecs = (parsed.recommendations ?? []).slice(0, 4);
      const recommendations = await Promise.all(
        rawRecs.map(async (rec) => {
          const mediaType: MediaType = rec.mediaType === 'tv' ? 'tv' : 'movie';
          const matchedItem = await resolveTitleToMediaItem(rec.title, mediaType, rec.year);
          return {
            title: rec.title,
            year: rec.year,
            mediaType,
            note: rec.note,
            matchedItem,
          };
        })
      );

      res.json({
        reply: parsed.reply || 'I would love to help you pick something unforgettable tonight.',
        recommendations,
        followUpPrompts: (parsed.followUpPrompts ?? []).slice(0, 3),
        modelUsed,
      });
    } catch (err) {
      const { httpStatus, message } = formatGeminiError(err, 'Skye could not reply right now.');
      res.status(httpStatus).json({ error: message });
    }
  });

  // Skye's Take — spoiler-free AI insight inside any movie/TV Details Modal
  const skyeInsightCache = new Map<string, { expiresAt: number; data: unknown }>();
  app.post('/api/ai/skye/insight', async (req: Request, res: Response) => {
    const title = String(req.body?.title || '').trim().slice(0, 160);
    const mediaType: MediaType = req.body?.mediaType === 'tv' ? 'tv' : 'movie';
    const year = String(req.body?.year || '').slice(0, 10);
    const genres = Array.isArray(req.body?.genres) ? req.body.genres.slice(0, 6).map(String) : [];
    const overview = String(req.body?.overview || '').slice(0, 600);
    const rating = Number(req.body?.rating) || 0;
    const directorOrCreator = String(req.body?.directorOrCreator || '').slice(0, 120);

    if (!title) {
      res.status(400).json({ error: 'Title is required for Skye’s Take.' });
      return;
    }

    const cacheKey = `${mediaType}:${title.toLowerCase()}:${year}`;
    const hit = skyeInsightCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      res.json(hit.data);
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Skye requires a configured server-side GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const { data: parsed, modelUsed } = await generateGeminiJson<{
        verdict?: string;
        bestMood?: string;
        whyWatch?: string[];
        similarVibe?: string;
      }>(ai, {
        contents: `Give Skye's spoiler-free take on "${title}" (${year}, ${mediaType === 'tv' ? 'TV series' : 'Film'}, rating ${rating}/10, genres: ${genres.join(', ')}, ${directorOrCreator ? `by ${directorOrCreator}` : ''}).\nSynopsis: ${overview}\n\nProvide a warm 1-2 sentence spoiler-free verdict, ideal watching mood (short phrase), 3 concise reasons to watch (under 14 words each), and a 1-line "If you loved X, this hits the same chord" vibe comparison.`,
        systemInstruction: SKYE_SYSTEM_BASE,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            bestMood: { type: Type.STRING },
            whyWatch: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            similarVibe: { type: Type.STRING },
          },
          required: ['verdict', 'bestMood', 'whyWatch', 'similarVibe'],
        },
      });

      const payload = {
        verdict: parsed.verdict || `${title} delivers a gripping cinematic experience worth queuing up.`,
        bestMood: parsed.bestMood || 'Late-night immersive watch',
        whyWatch: (parsed.whyWatch ?? []).slice(0, 3),
        similarVibe: parsed.similarVibe || '',
        modelUsed,
      };

      if (skyeInsightCache.size >= 120) {
        const firstKey = skyeInsightCache.keys().next().value;
        if (firstKey) skyeInsightCache.delete(firstKey);
      }
      skyeInsightCache.set(cacheKey, { expiresAt: Date.now() + 20 * 60 * 1000, data: payload });
      res.json(payload);
    } catch (err) {
      const { httpStatus, message } = formatGeminiError(err, 'Unable to fetch Skye’s Take right now.');
      res.status(httpStatus).json({ error: message });
    }
  });

  // Picked by Skye — Home mood shelf curation powered by Gemini + live TMDB posters
  const skyeMoodCache = new Map<string, { expiresAt: number; data: unknown }>();
  app.post('/api/ai/skye/mood', async (req: Request, res: Response) => {
    const mood = String(req.body?.mood || '').trim().slice(0, 80);
    if (!mood) {
      res.status(400).json({ error: 'Select a mood for Skye to curate.' });
      return;
    }

    const watchlistTitles = Array.isArray(req.body?.watchlistTitles)
      ? req.body.watchlistTitles.slice(0, 6).map(String)
      : [];
    const cacheKey = `${mood.toLowerCase()}|${watchlistTitles.join(',').toLowerCase()}`;
    const hit = skyeMoodCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      res.json(hit.data);
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Skye requires a configured server-side GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const { data: parsed, modelUsed } = await generateGeminiJson<{
        intro?: string;
        picks?: Array<{ title: string; year: string; mediaType: string; note: string }>;
      }>(ai, {
        contents: `Curate a 6-title cinema & TV shelf for the mood "${mood}". ${
          watchlistTitles.length > 0
            ? `The viewer already loves: ${watchlistTitles.join(', ')}. Avoid repeating those exact titles.`
            : ''
        } Write a warm 1-sentence personal intro from Skye and select 6 critically acclaimed, well-known movies or TV series with crisp 1-sentence notes.`,
        systemInstruction: SKYE_SYSTEM_BASE,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intro: { type: Type.STRING },
            picks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  year: { type: Type.STRING },
                  mediaType: { type: Type.STRING, description: 'Either movie or tv' },
                  note: { type: Type.STRING },
                },
                required: ['title', 'year', 'mediaType', 'note'],
              },
            },
          },
          required: ['intro', 'picks'],
        },
      });

      const rawPicks = (parsed.picks ?? []).slice(0, 6);
      const picks = await Promise.all(
        rawPicks.map(async (p) => {
          const mediaType: MediaType = p.mediaType === 'tv' ? 'tv' : 'movie';
          const matchedItem = await resolveTitleToMediaItem(p.title, mediaType, p.year);
          return {
            title: p.title,
            year: p.year,
            mediaType,
            note: p.note,
            matchedItem,
          };
        })
      );

      const payload = {
        mood,
        intro: parsed.intro || `Here is what I hand-picked for a ${mood.toLowerCase()} session.`,
        picks,
        modelUsed,
      };

      if (skyeMoodCache.size >= 40) {
        const firstKey = skyeMoodCache.keys().next().value;
        if (firstKey) skyeMoodCache.delete(firstKey);
      }
      skyeMoodCache.set(cacheKey, { expiresAt: Date.now() + 15 * 60 * 1000, data: payload });
      res.json(payload);
    } catch (err) {
      const { httpStatus, message } = formatGeminiError(err, 'Skye could not curate this mood right now.');
      res.status(httpStatus).json({ error: message });
    }
  });

  return app;
}

export const apiApp = createApiApp();
export default apiApp;

async function startServer(): Promise<void> {
  const app = apiApp;

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BYNGE server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start BYNGE server:', err);
    process.exit(1);
  });
}
