export type MediaType = 'movie' | 'tv';

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface SeasonSummary {
  seasonNumber: number;
  name: string;
  episodeCount: number;
  airDate: string;
  overview: string;
}

export interface VideoItem {
  id: string;
  key: string;
  name: string;
  site: 'YouTube' | 'Vimeo';
  type: string;
  official: boolean;
}

export interface MediaItem {
  id: number;
  mediaType: MediaType;
  title: string;
  tagline?: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
  genres: string[];
  runtime?: number | null;
  numberOfSeasons?: number | null;
  numberOfEpisodes?: number | null;
  directorOrCreator?: string;
  categories?: Array<'hero' | 'trending' | 'popular' | 'top_rated' | 'upcoming'>;
  source?: 'tmdb' | 'curated';
}

export interface CollectionSummary {
  id: number;
  name: string;
  tagline?: string;
  overview?: string;
  posterPath: string | null;
  backdropPath: string | null;
  filmCount?: number;
  yearSpan?: string;
  averageRating?: number;
}

export interface CollectionDetail extends CollectionSummary {
  overview: string;
  parts: MediaItem[];
  releasedCount: number;
  upcomingCount: number;
}

export interface MediaDetails extends MediaItem {
  logoPath?: string | null;
  status?: string;
  originalLanguage?: string;
  collection?: CollectionSummary | null;
  cast: CastMember[];
  videos: VideoItem[];
  seasons?: SeasonSummary[];
  similar: MediaItem[];
  recommendations: MediaItem[];
}

export interface WatchlistEntry {
  key: string;
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  genres: string[];
  addedAt: number;
}

export interface StreamingProvider {
  id: string;
  name: string;
  url: string;
  description: string;
  tagline: string;
  monogram: string;
  logoUrl?: string;
  logoPath?: string;
  enabled: boolean;
  isBuiltIn?: boolean;
  embedAuthorized?: boolean;
  regions?: string[];
}

export type GlassIntensity = 'subtle' | 'balanced' | 'deep' | 'crystal';
export type SilverAccent = 'gold' | 'cyan' | 'silver' | 'platinum' | 'pearl';
export type PosterDensity = 'comfortable' | 'compact' | 'cinematic';
export type ThemeMode = 'cinematic' | 'tech' | 'mono';

export interface AppearanceSettings {
  theme: ThemeMode;
  glassIntensity: GlassIntensity;
  accent: SilverAccent;
  reducedMotion: boolean;
  posterDensity: PosterDensity;
  heroAutoRotate: boolean;
  hoverAutoPreview?: boolean;
  heroCinematic: boolean;
}

export interface TrailerPreviewResponse {
  key: string | null;
  keys?: string[];
  name: string | null;
  type: string | null;
}

export interface HubPreset {
  id: string;
  label: string;
  emoji: string;
  genreId: number | null;
  language: string;
  mediaType: MediaType | 'all';
  sample?: MediaItem | null;
}

export type NavSection =
  | 'home'
  | 'movies'
  | 'tv'
  | 'discover'
  | 'universes'
  | 'providers'
  | 'mylist'
  | 'search'
  | 'settings';

export interface TmdbStatusResponse {
  configured: boolean;
  connected: boolean;
  mode: 'live' | 'curated';
  message: string;
  checkedAt: string;
}

export interface HomeFeedResponse {
  source: 'tmdb' | 'curated';
  hero: MediaItem[];
  trending: MediaItem[];
  popularMovies: MediaItem[];
  popularTv: MediaItem[];
  topRated: MediaItem[];
  upcoming: MediaItem[];
  nowPlaying?: MediaItem[];
  indianCinema?: MediaItem[];
  animeSeries?: MediaItem[];
  koreanHits?: MediaItem[];
  acclaimedTv?: MediaItem[];
  thrillerCrime?: MediaItem[];
  featuredCollections?: CollectionSummary[];
}

export interface PaginatedMediaResponse {
  source: 'tmdb' | 'curated';
  page: number;
  totalPages: number;
  totalResults: number;
  results: MediaItem[];
}

export interface CuratedRecommendation {
  title: string;
  year: string;
  mediaType: MediaType;
  reason: string;
  matchedItem: MediaItem | null;
}

export interface DeepCurateResponse {
  curatorNote: string;
  recommendations: CuratedRecommendation[];
  modelUsed: string;
}

export interface SkyeRecommendation {
  title: string;
  year: string;
  mediaType: MediaType;
  note: string;
  matchedItem: MediaItem | null;
}

export interface SkyeChatMessage {
  id: string;
  role: 'user' | 'skye';
  text: string;
  recommendations?: SkyeRecommendation[];
  followUpPrompts?: string[];
  timestamp: number;
}

export interface SkyeChatResponse {
  reply: string;
  recommendations: SkyeRecommendation[];
  followUpPrompts: string[];
  modelUsed: string;
}

export interface SkyeTitleInsight {
  verdict: string;
  bestMood: string;
  whyWatch: string[];
  similarVibe: string;
  modelUsed: string;
}

export interface SkyeMoodPickResponse {
  mood: string;
  intro: string;
  picks: SkyeRecommendation[];
  modelUsed: string;
}

