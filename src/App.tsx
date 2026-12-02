import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AppearanceSettings,
  CollectionSummary,
  Genre,
  HomeFeedResponse,
  MediaItem,
  MediaType,
  NavSection,
  StreamingProvider,
  WatchlistEntry,
} from './types/media';
import { useAuth } from './contexts/AuthContext';
import { fetchGenres, fetchHomeFeed } from './services/api';
import {
  clearWatchlistInCloud,
  ensureUserProfile,
  removeWatchlistItemFromCloud,
  seedProvidersToCloud,
  seedWatchlistToCloud,
  subscribeUserProfile,
  subscribeUserProviders,
  subscribeUserWatchlist,
  syncProvidersDiffToCloud,
  updateAppearanceInCloud,
  updateSearchHistoryInCloud,
  upsertWatchlistItemInCloud,
} from './services/cloudSync';
import {
  DEFAULT_APPEARANCE,
  DEFAULT_PROVIDERS,
  addSearchHistoryTerm,
  buildPersonalizedRecommendations,
  createMediaKey,
  recordRecentlyViewed,
  toWatchlistEntry,
  toggleWatchlistItem,
} from './utils/catalogLogic';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CinematicSectionHeader } from './components/CinematicSectionHeader';

// Lazy-loaded secondary views
const CatalogBrowserView = lazy(() =>
  import('./components/CatalogBrowserView').then((m) => ({ default: m.CatalogBrowserView }))
);
const DiscoverView = lazy(() =>
  import('./components/DiscoverView').then((m) => ({ default: m.DiscoverView }))
);
const UniverseTrackerView = lazy(() =>
  import('./components/UniverseTrackerView').then((m) => ({ default: m.UniverseTrackerView }))
);
const ProvidersPageView = lazy(() =>
  import('./components/ProvidersPageView').then((m) => ({ default: m.ProvidersPageView }))
);
const MyListView = lazy(() =>
  import('./components/MyListView').then((m) => ({ default: m.MyListView }))
);
const SettingsPanel = lazy(() =>
  import('./components/SettingsPanel').then((m) => ({ default: m.SettingsPanel }))
);

// Home view components
const EditorialSpotlightBanner = lazy(() =>
  import('./components/EditorialSpotlightBanner').then((m) => ({ default: m.EditorialSpotlightBanner }))
);
const ComingSoonShowcase = lazy(() =>
  import('./components/ComingSoonShowcase').then((m) => ({ default: m.ComingSoonShowcase }))
);
const FranchiseCarousel = lazy(() =>
  import('./components/FranchiseCarousel').then((m) => ({ default: m.FranchiseCarousel }))
);
const SkyeHomeCurator = lazy(() =>
  import('./components/SkyeHomeCurator').then((m) => ({ default: m.SkyeHomeCurator }))
);

const CinematicHero = lazy(() =>
  import('./components/CinematicHero').then((m) => ({ default: m.CinematicHero }))
);
const CinematicNav = lazy(() =>
  import('./components/CinematicNav').then((m) => ({ default: m.CinematicNav }))
);
const CinematicRail = lazy(() =>
  import('./components/CinematicRail').then((m) => ({ default: m.CinematicRail }))
);
const ContentStrip = lazy(() =>
  import('./components/ContentStrip').then((m) => ({ default: m.ContentStrip }))
);
const CinematicFooter = lazy(() =>
  import('./components/CinematicFooter').then((m) => ({ default: m.CinematicFooter }))
);
const ToastCinematic = lazy(() =>
  import('./components/ToastCinematic').then((m) => ({ default: m.ToastCinematic }))
);
const GlassSearch = lazy(() =>
  import('./components/GlassSearch').then((m) => ({ default: m.GlassSearch }))
);
const SkyeFab = lazy(() =>
  import('./components/SkyeFab').then((m) => ({ default: m.SkyeFab }))
);

const DetailsModal = lazy(() =>
  import('./components/DetailsModal').then((m) => ({ default: m.DetailsModal }))
);
const CollectionModal = lazy(() =>
  import('./components/CollectionModal').then((m) => ({ default: m.CollectionModal }))
);
const SkyeDrawer = lazy(() =>
  import('./components/SkyeDrawer').then((m) => ({ default: m.SkyeDrawer }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

const ViewFallback: React.FC = () => (
  <div className="container py-20 space-y-12 animate-fade-in">
    <div className="skeleton skeleton-title mx-auto"></div>
    <div className="grid-cinematic">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="skeleton skeleton-card animate-fade-in delay-1">
          <div className="skeleton skeleton-image"></div>
          <div className="p-4 space-y-3">
            <div className="skeleton skeleton-text w-3/4"></div>
            <div className="skeleton skeleton-text w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
    <div className="grid-cinematic">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="skeleton skeleton-card animate-fade-in delay-2">
          <div className="skeleton skeleton-image"></div>
          <div className="p-4 space-y-3">
            <div className="skeleton skeleton-text w-3/4"></div>
            <div className="skeleton skeleton-text w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function App() {
  const { user, authReady, setCloudSyncStatus } = useAuth();

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<CollectionSummary | null>(null);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);

  // Skye AI Global Concierge State
  const [skyeOpen, setSkyeOpen] = useState(false);
  const [skyeContextMedia, setSkyeContextMedia] = useState<MediaItem | null>(null);
  const [skyeInitialPrompt, setSkyeInitialPrompt] = useState<string | null>(null);
  const [discoverLanguage, setDiscoverLanguage] = useState<string>('all');
  const [discoverGenre, setDiscoverGenre] = useState<number | null>(null);
  const [discoverType, setDiscoverType] = useState<MediaType | 'all'>('all');

  // Persistent Personal Preferences & Data
  const [watchlist, setWatchlist] = useLocalStorage<WatchlistEntry[]>('bynge.watchlist.v1', []);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage<MediaItem[]>('bynge.recent.v1', []);
  const [searchHistory, setSearchHistory] = useLocalStorage<string[]>('bynge.searchHistory.v1', []);
  const [providers, setProviders] = useLocalStorage<StreamingProvider[]>(
    'bynge.providers.v1',
    DEFAULT_PROVIDERS
  );
  const [appearance, setAppearance] = useLocalStorage<AppearanceSettings>(
    'bynge.appearance.v1',
    DEFAULT_APPEARANCE
  );

  // Refs for callbacks
  const watchlistRef = useRef(watchlist);
  watchlistRef.current = watchlist;
  const providersRef = useRef(providers);
  providersRef.current = providers;
  const appearanceRef = useRef(appearance);
  appearanceRef.current = appearance;
  const searchHistoryRef = useRef(searchHistory);
  searchHistoryRef.current = searchHistory;

  // Desktop preview capability
  const [isDesktopPreviewCapable, setIsDesktopPreviewCapable] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const update = () => setIsDesktopPreviewCapable(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  // Live / Curated Catalog Feed
  const [homeFeed, setHomeFeed] = useState<HomeFeedResponse | null>(null);
  const [homeLoading, setHomeLoading] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'neutral' | 'success' | 'error' = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Scroll detection for nav
  useEffect(() => {
    const handleScroll = () => {
      setNavScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Real-time Cross-Device Firestore Cloud Sync when authenticated
  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    let providersSeeded = false;
    let watchlistSeeded = false;
    const unsubs: Array<() => void> = [];

    const handleSyncError = () => {
      if (!cancelled) setCloudSyncStatus('error');
    };

    const startSync = async () => {
      setCloudSyncStatus('syncing');
      try {
        await ensureUserProfile(user, appearanceRef.current, searchHistoryRef.current);
        if (cancelled) return;

        unsubs.push(
          subscribeUserProfile(
            user.uid,
            (profile) => {
              if (cancelled) return;
              setAppearance(profile.appearance);
              setSearchHistory(profile.searchHistory);
              setCloudSyncStatus('synced');
            },
            handleSyncError
          )
        );

        unsubs.push(
          subscribeUserProviders(
            user.uid,
            (cloudProviders, isEmpty) => {
              if (cancelled) return;
              if (isEmpty && !providersSeeded) {
                providersSeeded = true;
                void seedProvidersToCloud(user.uid, providersRef.current).catch(handleSyncError);
                return;
              }
              if (cloudProviders.length > 0) setProviders(cloudProviders);
              setCloudSyncStatus('synced');
            },
            handleSyncError
          )
        );

        unsubs.push(
          subscribeUserWatchlist(
            user.uid,
            (cloudWatchlist, isEmpty) => {
              if (cancelled) return;
              if (isEmpty && !watchlistSeeded && watchlistRef.current.length > 0) {
                watchlistSeeded = true;
                void seedWatchlistToCloud(user.uid, watchlistRef.current).catch(handleSyncError);
                return;
              }
              setWatchlist(cloudWatchlist);
              setCloudSyncStatus('synced');
            },
            handleSyncError
          )
        );
      } catch {
        handleSyncError();
      }
    };

    void startSync();

    return () => {
      cancelled = true;
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, user, setAppearance, setCloudSyncStatus, setProviders, setSearchHistory, setWatchlist]);

  // Apply Appearance CSS tokens to document root
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = appearance.theme || 'cinematic';
    root.dataset.glass = appearance.glassIntensity || 'balanced';
    root.dataset.reducedMotion = appearance.reducedMotion ? 'true' : 'false';
    root.dataset.accent = appearance.accent || 'gold';
  }, [appearance]);

  // Global Cmd+K / Ctrl+K shortcut for GlassSearch
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOverlayOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load / reload catalog & genres from backend
  const loadCatalog = useCallback(async (showLoading = true) => {
    if (showLoading) setHomeLoading(true);
    setHomeError(null);
    try {
      const [feed, genreRes] = await Promise.all([fetchHomeFeed(), fetchGenres()]);
      setHomeFeed(feed);
      setGenres(genreRes.genres);
    } catch (err) {
      setHomeError(err instanceof Error ? err.message : 'Unable to load catalog data.');
    } finally {
      if (showLoading) setHomeLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog(true);
  }, [loadCatalog]);

  const handleNavigate = useCallback(
    (section: NavSection) => {
      setSelectedMedia(null);
      setSelectedCollection(null);
      setSearchOverlayOpen(false);
      setActiveSection(section);
      if (section === 'home' && homeFeed?.source === 'curated') {
        void loadCatalog(false);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [homeFeed?.source, loadCatalog]
  );

  const handleSelectMedia = useCallback(
    (item: MediaItem) => {
      setSelectedMedia(item);
      setRecentlyViewed((prev) => recordRecentlyViewed(prev, item));
    },
    [setRecentlyViewed]
  );

  const handleOpenSkye = useCallback((contextItem?: MediaItem | null, prompt?: string) => {
    setSkyeContextMedia(contextItem ?? null);
    setSkyeInitialPrompt(prompt ?? null);
    setSkyeOpen(true);
  }, []);

  const handleUpdateAppearance = useCallback(
    (next: AppearanceSettings) => {
      setAppearance(next);
      if (user) {
        setCloudSyncStatus('syncing');
        void updateAppearanceInCloud(user.uid, next)
          .then(() => setCloudSyncStatus('synced'))
          .catch(() => setCloudSyncStatus('error'));
      }
    },
    [setAppearance, setCloudSyncStatus, user]
  );

  const handleUpdateProviders = useCallback(
    (next: StreamingProvider[]) => {
      const prev = providersRef.current;
      setProviders(next);
      if (user) {
        setCloudSyncStatus('syncing');
        void syncProvidersDiffToCloud(user.uid, prev, next)
          .then(() => setCloudSyncStatus('synced'))
          .catch(() => {
            setCloudSyncStatus('error');
            notify('Could not sync providers right now. Changes kept locally.', 'error');
          });
      }
    },
    [notify, setCloudSyncStatus, setProviders, user]
  );

  const handleToggleWatchlist = useCallback(
    (item: MediaItem) => {
      const currentList = watchlistRef.current;
      const { next, added } = toggleWatchlistItem(currentList, item);
      setWatchlist(next);
      notify(
        added ? `Added "${item.title}" to My List` : `Removed "${item.title}" from My List`,
        added ? 'success' : 'neutral'
      );

      if (user) {
        setCloudSyncStatus('syncing');
        const op = added
          ? upsertWatchlistItemInCloud(user.uid, toWatchlistEntry(item))
          : removeWatchlistItemFromCloud(user.uid, item.mediaType, item.id);
        void op
          .then(() => setCloudSyncStatus('synced'))
          .catch(() => setCloudSyncStatus('error'));
      }
    },
    [notify, setCloudSyncStatus, setWatchlist, user]
  );

  const handleSaveEntireSaga = useCallback(
    (items: MediaItem[], sagaName: string) => {
      const existingKeys = new Set(watchlistRef.current.map((w) => w.key));
      const newEntries: WatchlistEntry[] = [];
      let next = watchlistRef.current;

      for (const item of items) {
        const key = createMediaKey(item.mediaType, item.id);
        if (!existingKeys.has(key)) {
          const entry = toWatchlistEntry(item);
          newEntries.push(entry);
          next = [entry, ...next];
          existingKeys.add(key);
        }
      }

      if (newEntries.length > 0) {
        setWatchlist(next);
        notify(
          `Saved ${newEntries.length} ${newEntries.length === 1 ? 'film' : 'films'} from ${sagaName} to My List`,
          'success'
        );
        if (user) {
          setCloudSyncStatus('syncing');
          void seedWatchlistToCloud(user.uid, newEntries)
            .then(() => setCloudSyncStatus('synced'))
            .catch(() => setCloudSyncStatus('error'));
        }
      } else {
        notify(`All films in ${sagaName} are already in My List`, 'neutral');
      }
    },
    [notify, setCloudSyncStatus, setWatchlist, user]
  );

  const watchlistKeySet = useMemo(() => new Set(watchlist.map((w) => w.key)), [watchlist]);

  const checkIsSaved = useCallback(
    (item: MediaItem) => watchlistKeySet.has(createMediaKey(item.mediaType, item.id)),
    [watchlistKeySet]
  );

  const handleAddSearchHistory = useCallback(
    (term: string) => {
      const next = addSearchHistoryTerm(searchHistoryRef.current, term);
      setSearchHistory(next);
      if (user) {
        void updateSearchHistoryInCloud(user.uid, next).catch(() => {});
      }
    },
    [setSearchHistory, user]
  );

  const handleClearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    notify('Search history cleared.', 'neutral');
    if (user) {
      void updateSearchHistoryInCloud(user.uid, []).catch(() => {});
    }
  }, [notify, setSearchHistory, user]);

  const handleClearWatchlist = useCallback(() => {
    setWatchlist([]);
    notify('Watchlist cleared.', 'neutral');
    if (user) {
      setCloudSyncStatus('syncing');
      void clearWatchlistInCloud(user.uid)
        .then(() => setCloudSyncStatus('synced'))
        .catch(() => setCloudSyncStatus('error'));
    }
  }, [notify, setCloudSyncStatus, setWatchlist, user]);

  const handleClearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    notify('Recently viewed cleared.', 'neutral');
  }, [notify, setRecentlyViewed]);

  const handleResetAll = useCallback(() => {
    handleUpdateAppearance(DEFAULT_APPEARANCE);
    handleUpdateProviders(DEFAULT_PROVIDERS);
    notify('Preferences reset to BYNGE defaults.', 'success');
  }, [handleUpdateAppearance, handleUpdateProviders, notify]);

  const watchlistTitles = useMemo(() => watchlist.map((w) => w.title), [watchlist]);

  const recommendedForYou = useMemo(() => {
    if (!homeFeed) return [];
    const poolMap = new Map<string, MediaItem>();
    for (const item of [
      ...homeFeed.trending,
      ...homeFeed.popularMovies,
      ...homeFeed.popularTv,
      ...homeFeed.topRated,
    ]) {
      poolMap.set(`${item.mediaType}:${item.id}`, item);
    }
    return buildPersonalizedRecommendations(
      Array.from(poolMap.values()),
      watchlist,
      recentlyViewed,
      10
    );
  }, [homeFeed, watchlist, recentlyViewed]);

  const editorialSpotlightItem = useMemo(() => {
    if (!homeFeed) return null;
    const heroIds = new Set(homeFeed.hero.map((h) => `${h.mediaType}:${h.id}`));
    const candidates = [
      ...(homeFeed.acclaimedTv ?? []),
      ...homeFeed.topRated,
      ...(homeFeed.nowPlaying ?? []),
    ];
    return (
      candidates.find((c) => c.backdropPath && !heroIds.has(`${c.mediaType}:${c.id}`)) ??
      candidates.find((c) => c.backdropPath) ??
      null
    );
  }, [homeFeed]);

  const autoPreviewEnabled =
    isDesktopPreviewCapable &&
    (appearance.hoverAutoPreview ?? true) &&
    !appearance.reducedMotion &&
    !selectedMedia &&
    !selectedCollection &&
    !skyeOpen &&
    !searchOverlayOpen &&
    !authModalOpen;

  const handleAskSkyeFromPreview = useCallback(
    (item: MediaItem) =>
      handleOpenSkye(
        item,
        `Give me your spoiler-free take on ${item.title} and 3 similar titles.`
      ),
    [handleOpenSkye]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-void)] text-[var(--text-primary)] font-body antialiased">
      {/* Cinematic Navigation Bar */}
      <CinematicNav
        scrolled={navScrolled}
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOverlayOpen(true)}
        onOpenSkye={() => handleOpenSkye(selectedMedia)}
        onOpenAuth={() => setAuthModalOpen(true)}
        skyeOpen={skyeOpen}
        watchlistCount={watchlist.length}
        user={user}
      />

      {/* Desktop Left Rail */}
      <CinematicRail
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOverlayOpen(true)}
        onOpenSkye={() => handleOpenSkye(selectedMedia)}
        onOpenAuth={() => setAuthModalOpen(true)}
        skyeOpen={skyeOpen}
        watchlistCount={watchlist.length}
        user={user}
      />

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-[280px] min-h-screen" style={{ marginTop: '72px' }}>
        <AnimatePresence mode="wait">
          {activeSection === 'home' ? (
            <motion.div
              key="view-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Cinematic Hero Section */}
              <CinematicHero
                items={homeFeed?.hero ?? []}
                loading={homeLoading}
                error={homeError}
                onExplore={handleSelectMedia}
                onMoreInfo={handleSelectMedia}
                onToggleWatchlist={handleToggleWatchlist}
                isSaved={checkIsSaved}
                onAskSkye={handleAskSkyeFromPreview}
                autoRotate={appearance.heroAutoRotate}
                autoPreview={autoPreviewEnabled}
                reducedMotion={appearance.reducedMotion}
                cinematicMode={appearance.heroCinematic}
                onRetry={() => void loadCatalog(true)}
              />

              {/* Content Strips */}
              <div className="container pb-20">
                {!homeLoading && homeFeed && (
                  <>
                    {/* Cinema Universe Hubs */}
                    <ContentStrip
                      type="hubs"
                      title="Cinema Universes"
                      subtitle="Explore curated worlds of cinema"
                      indianSample={homeFeed.indianCinema}
                      animeSample={homeFeed.animeSeries}
                      koreanSample={homeFeed.koreanHits}
                      thrillerSample={homeFeed.thrillerCrime}
                      acclaimedTvSample={homeFeed.acclaimedTv}
                      trendingSample={homeFeed.trending}
                      onSelectHub={(preset) => {
                        setDiscoverType(preset.mediaType);
                        setDiscoverGenre(preset.genreId);
                        setDiscoverLanguage(preset.language);
                        handleNavigate('discover');
                      }}
                    />

                    {/* Ranked Top 10 Today */}
                    <ContentStrip
                      type="top10"
                      title="Top 10 Today"
                      subtitle="Ranked by global momentum"
                      trending={homeFeed.trending}
                      popularMovies={homeFeed.popularMovies}
                      popularTv={homeFeed.popularTv}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                    />

                    {/* In Theaters Now */}
                    {homeFeed.nowPlaying && homeFeed.nowPlaying.length > 0 && (
                      <ContentStrip
                        type="landscape"
                        title="In Theaters Now"
                        subtitle="Current big-screen releases"
                        items={homeFeed.nowPlaying}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => handleNavigate('movies')}
                      />
                    )}

                    {/* Critics' Finest */}
                    <ContentStrip
                      type="grid"
                      title="Critics' Finest"
                      subtitle="Critically acclaimed cinema & prestige television"
                      items={homeFeed.topRated}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      onViewAll={() => handleNavigate('discover')}
                      density={appearance.posterDensity}
                    />

                    {/* Skye AI Home Mood Curator */}
                    <SkyeHomeCurator
                      watchlistTitles={watchlistTitles}
                      onSelectMedia={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      onOpenSkyeChat={(prompt) => handleOpenSkye(null, prompt)}
                    />

                    {/* Editorial Spotlight */}
                    {editorialSpotlightItem && (
                      <EditorialSpotlightBanner
                        item={editorialSpotlightItem}
                        eyebrow="Editor's Spotlight"
                        onExplore={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onAskSkye={(item) =>
                          handleOpenSkye(
                            item,
                            `Give me your spoiler-free take on ${item.title} and why it stands out.`
                          )
                        }
                      />
                    )}

                    {/* Streaming Providers */}
                    <ContentStrip
                      type="providers"
                      title="Your Streaming Universe"
                      subtitle="Customize your providers & discover where to watch"
                      providers={providers}
                      onManageProviders={() => handleNavigate('settings')}
                    />

                    {/* Featured Franchises */}
                    {homeFeed.featuredCollections && homeFeed.featuredCollections.length > 0 && (
                      <FranchiseCarousel
                        collections={homeFeed.featuredCollections}
                        onSelectCollection={(col) => setSelectedCollection(col)}
                        onOpenUniverses={() => handleNavigate('universes')}
                      />
                    )}

                    {/* Indian & Bollywood */}
                    {homeFeed.indianCinema && homeFeed.indianCinema.length > 0 && (
                      <ContentStrip
                        type="grid"
                        title="Indian & Bollywood Spotlight"
                        subtitle="Standout Hindi & Indian cinema trending now"
                        items={homeFeed.indianCinema}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => {
                          setDiscoverType('movie');
                          setDiscoverGenre(null);
                          setDiscoverLanguage('hi');
                          handleNavigate('discover');
                        }}
                        density={appearance.posterDensity}
                      />
                    )}

                    {/* Popular Movies */}
                    <ContentStrip
                      type="grid"
                      title="Popular Movies"
                      items={homeFeed.popularMovies}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      onViewAll={() => handleNavigate('movies')}
                      density={appearance.posterDensity}
                    )}

                    {/* Prestige Television */}
                    {homeFeed.acclaimedTv && homeFeed.acclaimedTv.length > 0 && (
                      <ContentStrip
                        type="landscape"
                        title="Prestige Television"
                        subtitle="Highest-rated limited series & landmark drama"
                        items={homeFeed.acclaimedTv}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => handleNavigate('tv')}
                      />
                    )}

                    {/* Popular TV Shows */}
                    <ContentStrip
                      type="grid"
                      title="Popular TV Shows"
                      items={homeFeed.popularTv}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      onViewAll={() => handleNavigate('tv')}
                      density={appearance.posterDensity}
                    )}

                    {/* K-Drama */}
                    {homeFeed.koreanHits && homeFeed.koreanHits.length > 0 && (
                      <ContentStrip
                        type="grid"
                        title="K-Drama & Korean Waves"
                        subtitle="Acclaimed South Korean series"
                        items={homeFeed.koreanHits}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => {
                          setDiscoverType('tv');
                          setDiscoverGenre(null);
                          setDiscoverLanguage('ko');
                          handleNavigate('discover');
                        }}
                        density={appearance.posterDensity}
                      />
                    )}

                    {/* Anime */}
                    {homeFeed.animeSeries && homeFeed.animeSeries.length > 0 && (
                      <ContentStrip
                        type="grid"
                        title="Anime & Japanese Essentials"
                        subtitle="Iconic Japanese animation"
                        items={homeFeed.animeSeries}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => {
                          setDiscoverType('tv');
                          setDiscoverGenre(16);
                          setDiscoverLanguage('ja');
                          handleNavigate('discover');
                        }}
                        density={appearance.posterDensity}
                      />
                    )}

                    {/* Thrillers */}
                    {homeFeed.thrillerCrime && homeFeed.thrillerCrime.length > 0 && (
                      <ContentStrip
                        type="grid"
                        title="Edge-of-Your-Seat Thrillers"
                        subtitle="Crime, suspense & psychological cinema"
                        items={homeFeed.thrillerCrime}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        onViewAll={() => {
                          setDiscoverType('movie');
                          setDiscoverGenre(53);
                          setDiscoverLanguage('all');
                          handleNavigate('discover');
                        }}
                        density={appearance.posterDensity}
                      />
                    )}

                    {/* Coming Soon */}
                    <ComingSoonShowcase
                      items={homeFeed.upcoming}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                    />

                    {/* Upcoming Movies */}
                    <ContentStrip
                      type="grid"
                      title="Upcoming Movies"
                      subtitle="Anticipated theatrical premieres"
                      items={homeFeed.upcoming}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      onViewAll={() => handleNavigate('movies')}
                      density={appearance.posterDensity}
                    )}

                    {/* Recommended For You */}
                    <ContentStrip
                      type="grid"
                      title="Recommended For You"
                      subtitle={
                        watchlist.length > 0 || recentlyViewed.length > 0
                          ? 'Tailored from your watchlist & recent viewing'
                          : 'Essential cinema for your first session'
                      }
                      items={recommendedForYou}
                      onSelect={handleSelectMedia}
                      onToggleWatchlist={handleToggleWatchlist}
                      isSaved={checkIsSaved}
                      density={appearance.posterDensity}
                    )}

                    {/* Recently Viewed */}
                    {recentlyViewed.length > 0 && (
                      <ContentStrip
                        type="grid"
                        title="Recently Viewed"
                        items={recentlyViewed}
                        onSelect={handleSelectMedia}
                        onToggleWatchlist={handleToggleWatchlist}
                        isSaved={checkIsSaved}
                        density={appearance.posterDensity}
                      />
                    )}
                  </>
                )}
              </div>
            </motion.div>
          ) : (
            <Suspense fallback={<ViewFallback />}>
              {activeSection === 'movies' && (
                <motion.div
                  key="view-movies"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="Movies" subtitle="Browse all films" />
                  <CatalogBrowserView
                    mediaType="movie"
                    genres={genres}
                    density={appearance.posterDensity}
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    isSaved={checkIsSaved}
                  />
                </motion.div>
              )}
              {activeSection === 'tv' && (
                <motion.div
                  key="view-tv"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="TV Shows" subtitle="Browse all series" />
                  <CatalogBrowserView
                    mediaType="tv"
                    genres={genres}
                    density={appearance.posterDensity}
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    isSaved={checkIsSaved}
                  />
                </motion.div>
              )}
              {activeSection === 'discover' && (
                <motion.div
                  key="view-discover"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <DiscoverView
                    genres={genres}
                    density={appearance.posterDensity}
                    initialLanguage={discoverLanguage}
                    initialGenre={discoverGenre}
                    initialType={discoverType}
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    isSaved={checkIsSaved}
                  />
                </motion.div>
              )}
              {activeSection === 'universes' && (
                <motion.div
                  key="view-universes"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="Universes" subtitle="Franchise & saga trackers" />
                  <UniverseTrackerView
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    isSaved={checkIsSaved}
                    onAskSkye={(prompt) => handleOpenSkye(null, prompt)}
                  />
                </motion.div>
              )}
              {activeSection === 'providers' && (
                <motion.div
                  key="view-providers"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="Providers" subtitle="Your streaming hubs" />
                  <ProvidersPageView
                    providers={providers}
                    onManageProviders={() => handleNavigate('settings')}
                    onNavigate={handleNavigate}
                    onSelectLanguage={(langCode) => {
                      setDiscoverType('all');
                      setDiscoverGenre(null);
                      setDiscoverLanguage(langCode);
                      handleNavigate('discover');
                    }}
                    sampleBackdrops={homeFeed?.trending ?? []}
                  />
                </motion.div>
              )}
              {activeSection === 'mylist' && (
                <motion.div
                  key="view-mylist"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="My List" subtitle="Your saved titles" />
                  <MyListView
                    watchlist={watchlist}
                    density={appearance.posterDensity}
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    onExploreHome={() => handleNavigate('home')}
                  />
                </motion.div>
              )}
              {activeSection === 'search' && (
                <motion.div
                  key="view-search"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <GlassSearch
                    mode="page"
                    searchHistory={searchHistory}
                    onAddHistory={handleAddSearchHistory}
                    onClearHistory={handleClearSearchHistory}
                    onSelectMedia={handleSelectMedia}
                    onToggleWatchlist={handleToggleWatchlist}
                    isSaved={checkIsSaved}
                    onAskSkye={(prompt) => handleOpenSkye(null, prompt)}
                  />
                </motion.div>
              )}
              {activeSection === 'settings' && (
                <motion.div
                  key="view-settings"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 300, ease: [0.16, 1, 0.3, 1] }}
                >
                  <CinematicSectionHeader title="Settings" subtitle="Customize your experience" />
                  <SettingsPanel
                    appearance={appearance}
                    onUpdateAppearance={handleUpdateAppearance}
                    providers={providers}
                    onUpdateProviders={handleUpdateProviders}
                    watchlistCount={watchlist.length}
                    searchHistoryCount={searchHistory.length}
                    recentlyViewedCount={recentlyViewed.length}
                    onClearWatchlist={handleClearWatchlist}
                    onClearSearchHistory={handleClearSearchHistory}
                    onClearRecentlyViewed={handleClearRecentlyViewed}
                    onResetAll={handleResetAll}
                    onRefreshCatalog={() => void loadCatalog(false)}
                    onOpenAuth={() => setAuthModalOpen(true)}
                    onNotify={notify}
                  />
                </motion.div>
              )}
            </Suspense>
          )}
        </AnimatePresence>

        {/* Cinematic Footer */}
        <CinematicFooter onNavigate={handleNavigate} />
      </main>

      {/* Skye FAB - Floating Action Button */}
      {!skyeOpen && <SkyeFab onClick={() => handleOpenSkye(selectedMedia)} />}

      {/* Overlays & Modals */}
      <AnimatePresence>
        {selectedMedia && (
          <DetailsModal
            key={`details-${selectedMedia.mediaType}-${selectedMedia.id}`}
            selected={selectedMedia}
            providers={providers}
            onClose={() => setSelectedMedia(null)}
            onSelectMedia={handleSelectMedia}
            onToggleWatchlist={handleToggleWatchlist}
            isSaved={checkIsSaved}
            onManageProviders={() => handleNavigate('settings')}
            onAskSkye={(item, prompt) => handleOpenSkye(item, prompt)}
            onSelectCollection={(col) => {
              setSelectedMedia(null);
              setSelectedCollection(col);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedCollection && (
          <CollectionModal
            key={`collection-${selectedCollection.id}`}
            collection={selectedCollection}
            onClose={() => setSelectedCollection(null)}
            onSelectMedia={handleSelectMedia}
            onToggleWatchlist={handleToggleWatchlist}
            onSaveEntireSaga={handleSaveEntireSaga}
            isSaved={checkIsSaved}
            onAskSkye={(prompt) => handleOpenSkye(null, prompt)}
          />
        )}
      </AnimatePresence>

      {skyeOpen && (
        <SkyeDrawer
          open={skyeOpen}
          onClose={() => setSkyeOpen(false)}
          contextMedia={skyeContextMedia ?? selectedMedia}
          initialPrompt={skyeInitialPrompt}
          onClearInitialPrompt={() => setSkyeInitialPrompt(null)}
          watchlistTitles={watchlistTitles}
          onSelectMedia={handleSelectMedia}
        />
      )}

      {authModalOpen && (
        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          providersCount={providers.length}
          watchlistCount={watchlist.length}
          onOpenSettings={() => handleNavigate('settings')}
          onNotify={notify}
        />
      )}

      {/* Global Search Overlay */}
      <GlassSearch
        mode="overlay"
        open={searchOverlayOpen}
        onClose={() => setSearchOverlayOpen(false)}
        searchHistory={searchHistory}
        onAddHistory={handleAddSearchHistory}
        onClearHistory={handleClearSearchHistory}
        onSelectMedia={handleSelectMedia}
        onToggleWatchlist={handleToggleWatchlist}
        isSaved={checkIsSaved}
        onAskSkye={(prompt) => handleOpenSkye(null, prompt)}
      />

      {/* Toast Notifications */}
      <ToastCinematic toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}