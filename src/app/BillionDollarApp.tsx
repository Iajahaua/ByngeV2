/**
 * BYNGE v2 — BILLION DOLLAR APP
 * Main application component integrating all billion-dollar engines
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createMasterEngine, MasterEngine } from '../engine';
import { SpatialEngine } from '../engine/SpatialEngine';
import { LivingPosterSystem } from '../engine/LivingPosterSystem';
import { FluidCinemaPredictor } from '../engine/FluidCinemaPredictor';
import { TemporalNavigation } from '../engine/TemporalNavigation';
import { SynesthesiaController } from '../engine/SynesthesiaController';
import { DNAPersonalizationEngine } from '../engine/DNAPersonalization';
import { MediaItem } from '../types/media';
import { fetchHomeFeed, fetchGenres } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';

// ============================================================
// MAIN APP COMPONENT
// ============================================================

export const BillionDollarApp: React.FC = () => {
  const { user, authReady } = useAuth();
  const [engine, setEngine] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [homeFeed, setHomeFeed] = useState<any>(null);
  const [homeLoading, setHomeLoading] = useState(true);
  const [genres, setGenres] = useState<any[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<any>(null);

  // Local storage for preferences
  const [watchlist, setWatchlist] = useLocalStorage<any[]>('bynge.watchlist.v2', []);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage<any[]>('bynge.recent.v2', []);
  const [searchHistory, setSearchHistory] = useLocalStorage<string[]>('bynge.searchHistory.v2', []);
  const [providers, setProviders] = useLocalStorage<any[]>('bynge.providers.v2', []);

  // Initialize engine
  useEffect(() => {
    let mounted = true;

    const initEngine = async () => {
      try {
        if (!canvasRef.current) {
          throw new Error('Canvas container not found');
        }

        const masterEngine = await createMasterEngine({
          container: canvasRef.current,
          spatial: {
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: Math.min(window.devicePixelRatio, 2),
            antialias: true,
            alpha: true,
            toneMapping: 'ACESFilmic',
            toneMappingExposure: 1.0,
            shadowMap: true,
            useWebGPU: false,
          },
          posters: {
            columns: 6,
            rowHeight: 400,
            gap: 24,
            posterWidth: 200,
            posterHeight: 300,
            hoverScale: 1.08,
            hoverDuration: 400,
            particleCount: 50,
            useCustomShaders: true,
            maxInstances: 10000,
            frustumCulling: true,
            lodLevels: 3,
          },
          synesthesia: {
            enableColor: true,
            colorIntensity: 1.0,
            transitionDuration: 800,
            enableAudio: true,
            spatialAudio: true,
            masterVolume: 0.6,
            enableHaptic: true,
            hapticIntensity: 0.7,
            enableEmotion: true,
            emotionModel: 'heuristic',
            updateRate: 60,
          },
          dna: {
            embeddingDim: 512,
            updateInterval: 60000,
            persistenceKey: 'bynge-dna-v2',
            enableGenerativeTheming: true,
            themeTransitionDuration: 800,
            enableAdaptiveLayout: true,
            layoutTransitionDuration: 600,
            minInteractionsForPersonalization: 20,
            maxHistoryLength: 10000,
          },
        });

        if (!mounted) {
          masterEngine.destroy();
          return;
        }

        engineRef.current = masterEngine;
        setEngine(masterEngine);
        setIsInitialized(true);

        // Load initial data
        await loadCatalog();

        // Start spatial engine render loop
        masterEngine.spatial.start();

        console.log('[BillionDollarApp] Fully initialized');
      } catch (error) {
        console.error('[BillionDollarApp] Initialization failed:', error);
        if (mounted) {
          setInitializationError(error instanceof Error ? error.message : 'Initialization failed');
        }
      }
    };

    initEngine();

    return () => {
      mounted = false;
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, []);

  // Load catalog data
  const loadCatalog = useCallback(async () => {
    try {
      setHomeLoading(true);
      const [feed, genreRes] = await Promise.all([fetchHomeFeed(), fetchGenres()]);
      setHomeFeed(feed);
      setGenres(genreRes.genres);
    } catch (error) {
      console.error('Failed to load catalog:', error);
    } finally {
      setHomeLoading(false);
    }
  }, []);

  // Handle poster interactions
  const handlePosterHover = useCallback((poster: any) => {
    if (engineRef.current?.synesthesia) {
      // Would load film profile and activate synesthesia
    }
    if (engineRef.current?.dna) {
      engineRef.current.dna.recordInteraction({
        type: 'hover',
        context: { view: 'home', elementId: poster.id, elementType: 'poster' },
      });
    }
  }, []);

  const handlePosterClick = useCallback((poster: any) => {
    if (engineRef.current?.synesthesia) {
      // Load film profile and activate synesthesia
    }
    if (engineRef.current?.dna) {
      engineRef.current.dna.recordInteraction({
        type: 'click',
        context: { view: 'home', elementId: poster.id, elementType: 'poster' },
      });
    }
    // Navigate to details
  }, []);

  const handlePosterSave = useCallback((poster: any) => {
    if (engineRef.current?.dna) {
      engineRef.current.dna.recordInteraction({
        type: 'save',
        context: { view: 'home', elementId: poster.id, elementType: 'poster' },
      });
    }
  }, []);

  // Render loading state
  if (!isInitialized || initializationError) {
    return (
      <div className="billion-dollar-app" style={styles.container}>
        <div style={styles.loadingOverlay}>
          <div style={styles.loadingContent}>
            <div style={styles.logo}>BYNGE</div>
            <div style={styles.loadingBar}>
              <div style={styles.loadingProgress}></div>
            </div>
            <div style={styles.loadingText}>
              {initializationError ? `Error: ${initializationError}` : 'Initializing billion-dollar experience...'}
            </div>
            {initializationError && (
              <button style={styles.retryButton} onClick={() => window.location.reload()}>
                Retry
              </button>
            )}
          </div>
        </div>
        <canvas ref={canvasRef} style={styles.canvas} />
      </div>
    );
  }

  return (
    <div className="billion-dollar-app" style={styles.container}>
      {/* Three.js Canvas */}
      <div ref={canvasRef} style={styles.canvasContainer}>
        {/* Three.js canvas will be injected here by SpatialEngine */}
      </div>

      {/* React UI Overlay */}
      <div style={styles.uiOverlay}>
        {/* Top Navigation */}
        <header style={styles.topNav}>
          <div style={styles.navLeft}>
            <div style={styles.logo}>BYNGE</div>
          </div>
          <nav style={styles.navCenter}>
            <a href="#" style={styles.navItem}>Movies</a>
            <a href="#" style={styles.navItem}>TV Shows</a>
            <a href="#" style={styles.navItem}>Discover</a>
            <a href="#" style={styles.navItem}>Universes</a>
            <a href="#" style={styles.navItem}>Providers</a>
          </nav>
          <div style={styles.navRight}>
            <button style={styles.searchBtn} onClick={() => {}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
            <button style={styles.skyeBtn} onClick={() => {}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
            </button>
            <div style={styles.avatar}>
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" style={styles.avatarImg} />
              ) : (
                <span style={styles.avatarInitial}>{user?.displayName?.[0] || 'J'}</span>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main style={styles.mainContent}>
          {/* Hero Section */}
          <section style={styles.heroSection} aria-label="Featured">
            <div style={styles.heroContent}>
              <div style={styles.heroBadge}>NOW STREAMING</div>
              <h1 style={styles.heroTitle}>DUNE: PART TWO</h1>
              <p style={styles.heroSubtitle}>Paul Atreides unites with Chani and the Fremen on a warpath of revenge against the conspirators who destroyed his family.</p>
              <div style={styles.heroMeta}>
                <span style={styles.metaItem}>2024</span>
                <span style={styles.metaDivider}>&bull;</span>
                <span style={styles.metaItem}>166 min</span>
                <span style={styles.metaDivider}>&bull;</span>
                <span style={styles.metaItem}>Sci-Fi / Adventure</span>
                <span style={styles.metaDivider}>&bull;</span>
                <span style={styles.metaRating}>★ 8.7</span>
              </div>
              <div style={styles.heroActions}>
                <button style={styles.btnPrimary}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></svg>
                  <span>Watch Now</span>
                </button>
                <button style={styles.btnSecondary}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>
                  <span>Trailer</span>
                </button>
                <button style={styles.btnGhost}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                  <span>My List</span>
                </button>
              </div>
            </div>
            {/* Living Poster would be rendered by Three.js here */}
            <div style={styles.heroPosterPlaceholder} aria-hidden="true">
              <div style={styles.posterGlow}></div>
            </div>
          </section>

          {/* Cinematic Universes */}
          <section style={styles.section} aria-label="Cinematic Universes">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>CINEMATIC UNIVERSES</h2>
              <button style={styles.viewAllBtn}>View All</button>
            </div>
            <div style={styles.universeCarousel} role="list" aria-label="Cinematic universes">
              {[
                { emoji: '🇮🇳', label: 'Indian Cinema', count: 24, color: '#ff9933' },
                { emoji: '🇯🇵', label: 'Anime Essentials', count: 18, color: '#ff0000' },
                { emoji: '🇰🇷', label: 'K-Drama Waves', count: 31, color: '#ff0066' },
                { emoji: '🔪', label: 'Thriller & Noir', count: 12, color: '#660000' },
                { emoji: '🏆', label: 'Prestige TV', count: 8, color: '#d4a843' },
              ].map((universe, i) => (
                <div key={i} style={styles.universeCard} onMouseEnter={() => {}} onMouseLeave={() => {}}>
                  <div style={{ ...styles.universeEmoji, background: universe.color }}>{universe.emoji}</div>
                  <h3 style={styles.universeLabel}>{universe.label}</h3>
                  <span style={styles.universeCount}>{universe.count} titles</span>
                </div>
              ))}
            </div>
          </section>

          {/* Top 10 */}
          <section style={styles.section} aria-label="Top 10 Today">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>TOP 10 TODAY</h2>
            </div>
            <div style={styles.top10List} role="list">
              {[
                { rank: 1, title: 'Dune: Part Two', year: 2024, rating: 8.7, genre: 'Sci-Fi' },
                { rank: 2, title: 'Oppenheimer', year: 2023, rating: 8.6, genre: 'Biopic' },
                { rank: 3, title: 'Severance', year: 2022, rating: 8.7, genre: 'Thriller' },
                { rank: 4, title: 'Parasite', year: 2019, rating: 8.6, genre: 'Thriller' },
                { rank: 5, title: 'Blade Runner 2049', year: 2017, rating: 8.3, genre: 'Sci-Fi' },
              ].map((item, i) => (
                <div key={i} style={styles.top10Item} role="listitem">
                  <span style={styles.rank}>{item.rank}</span>
                  <div style={styles.itemInfo}>
                    <h3 style={styles.itemTitle}>{item.title}</h3>
                    <div style={styles.itemMeta}>
                      <span>{item.year}</span>
                      <span>&bull;</span>
                      <span>★ {item.rating}</span>
                      <span>&bull;</span>
                      <span>{item.genre}</span>
                    </div>
                  </div>
                  <button style={styles.saveBtn} onClick={() => {}} aria-label="Save to list">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* In Theaters */}
          <section style={styles.section} aria-label="In Theaters Now">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>IN THEATERS NOW</h2>
              <button style={styles.viewAllBtn}>View All</button>
            </div>
            <div style={styles.theaterCarousel} role="list">
              {[
                { title: 'Dune: Part Two', year: 2024, rating: 8.7 },
                { title: 'Oppenheimer', year: 2023, rating: 8.6 },
                { title: 'Poor Things', year: 2023, rating: 8.1 },
                { title: 'The Zone of Interest', year: 2023, rating: 8.3 },
              ].map((item, i) => (
                <div key={i} style={styles.theaterCard} role="listitem">
                  <div style={styles.theaterPoster}></div>
                  <div style={styles.theaterInfo}>
                    <h3 style={styles.theaterTitle}>{item.title}</h3>
                    <span style={styles.theaterMeta}>{item.year} · ★ {item.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Skye's Mood Curator */}
          <section style={styles.section} aria-label="Skye's Recommendations">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>✦ SKYE'S MOOD CURATOR</h2>
            </div>
            <div style={styles.skyeCard}>
              <div style={styles.skyeHeader}>
                <div style={styles.skyeAvatar}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                </div>
                <div>
                  <h3 style={styles.skyeTitle}>Late-night cerebral sci-fi?</h3>
                  <p style={styles.skyeSubtitle}>Based on your 3 Villeneuve watches + 2am viewing pattern...</p>
                </div>
              </div>
              <div style={styles.skyePicks}>
                {[
                  { title: 'Arrival', year: 2016, rating: 7.9 },
                  { title: 'Blade Runner 2049', year: 2017, rating: 8.3 },
                  { title: 'Contact', year: 1997, rating: 7.4 },
                  { title: 'Gattaca', year: 1997, rating: 7.8 },
                  { title: 'Annihilation', year: 2018, rating: 6.8 },
                ].map((item, i) => (
                  <div key={i} style={styles.skyePick}>
                    <span style={styles.skyePickTitle}>{item.title}</span>
                    <span style={styles.skyePickMeta}>{item.year} · ★ {item.rating}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Providers */}
          <section style={styles.section} aria-label="Your Streaming Universe">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>YOUR STREAMING UNIVERSE</h2>
              <button style={styles.viewAllBtn}>Manage</button>
            </div>
            <div style={styles.providerGrid}>
              {[
                { id: 'bingr', name: 'Bingr', active: true, color: '#00d4ff' },
                { id: 'vidbox', name: 'Vidbox', active: true, color: '#d4a843' },
                { id: 'net77', name: 'Net77', active: false, color: '#9b59b6' },
                { id: 'prime', name: 'Prime Video', active: true, color: '#00a8e1' },
                { id: 'netflix', name: 'Netflix', active: true, color: '#e50914' },
                { id: 'disney', name: 'Disney+', active: false, color: '#113ccf' },
              ].map((p, i) => (
                <button key={i} style={{ ...styles.providerCard, borderColor: p.active ? p.color : 'transparent' }} onClick={() => {}}>
                  <div style={{ ...styles.providerLogo, background: p.color }}>{p.id.slice(0, 2).toUpperCase()}</div>
                  <span style={styles.providerName}>{p.name}</span>
                  {p.active && <span style={styles.activeBadge}>ACTIVE</span>}
                </button>
              ))}
            </div>
          </section>

          {/* Continue Watching */}
          <section style={styles.section} aria-label="Continue Watching">
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>CONTINUE WATCHING</h2>
              <button style={styles.viewAllBtn}>View All</button>
            </div>
            <div style={styles.continueCarousel} role="list">
              {[
                { title: 'Severance', progress: 0.65, episode: 'S1E5', thumb: '🏢' },
                { title: 'Dune: Part Two', progress: 0.4, episode: '1:06:23', thumb: '🏜️' },
                { title: 'The Crown', progress: 0.8, episode: 'S5E3', thumb: '👑' },
              ].map((item, i) => (
                <div key={i} style={styles.continueCard} role="listitem">
                  <div style={styles.continueThumb}>{item.thumb}</div>
                  <div style={styles.continueInfo}>
                    <h3 style={styles.continueTitle}>{item.title}</h3>
                    <span style={styles.continueEpisode}>{item.episode}</span>
                  </div>
                  <div style={styles.progressContainer}>
                    <div style={{ ...styles.progressBar, width: `${item.progress * 100}%` }}></div>
                  </div>
                  <button style={styles.continueBtn}>Continue</button>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer style={styles.footer}>
          <p style={styles.footerText}>This product uses the TMDB API but is not endorsed by TMDB.</p>
          <p style={styles.footerCopyright}>© 2025 BYNGE — Discover. Explore. Experience.</p>
        </footer>
      </div>

      {/* Three.js Canvas injected by SpatialEngine */}
      <div id="spatial-canvas-root" style={styles.spatialCanvasRoot} />
    </div>
  );
};

// ============================================================
// STYLES
// ============================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'relative',
    minHeight: '100vh',
    width: '100%',
    background: '#020408',
    color: '#f0f4fa',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    overflowX: 'hidden',
  },
  canvasContainer: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 0,
    pointerEvents: 'none',
  },
  spatialCanvasRoot: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
    pointerEvents: 'none',
  },
  canvas: {
    width: '100%',
    height: '100%',
    display: 'block',
  },
  loadingOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#020408',
  },
  loadingContent: {
    textAlign: 'center',
  },
  logo: {
    fontFamily: "'Manrope', sans-serif",
    fontSize: 'clamp(3rem, 10vw, 6rem)',
    fontWeight: 800,
    letterSpacing: '0.1em',
    background: 'linear-gradient(135deg, #fff 0%, #d4a843 50%, #fff 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    backgroundSize: '200% 200%',
    animation: 'shimmer 3s ease-in-out infinite',
    marginBottom: '2rem',
  },
  loadingBar: {
    width: '300px',
    maxWidth: '90vw',
    height: '4px',
    margin: '0 auto 1.5rem',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  loadingProgress: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, #d4a843, #00d4ff)',
    animation: 'progress 2s ease-in-out infinite',
  },
  loadingText: {
    color: '#6d7b96',
    fontSize: '1rem',
  },
  retryButton: {
    marginTop: '2rem',
    padding: '0.75rem 2rem',
    background: 'linear-gradient(135deg, #d4a843, #c4953a)',
    color: '#020408',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  uiOverlay: {
    position: 'relative',
    zIndex: 10,
    pointerEvents: 'auto',
  },
  topNav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    height: '72px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    background: 'linear-gradient(180deg, rgba(10,16,32,0.98) 0%, rgba(10,16,32,0) 100%)',
    backdropFilter: 'blur(24px) saturate(180%)',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  },
  navLeft: { display: 'flex', alignItems: 'center' },
  navCenter: {
    display: 'flex',
    gap: '2.5rem',
    display: 'none',
  },
  navItem: {
    color: '#a8b3c7',
    textDecoration: 'none',
    fontSize: '0.875rem',
    fontWeight: 500,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    transition: 'color 0.2s ease',
  },
  navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  searchBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#a8b3c7',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  skyeBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00d4ff, #00b8e6)',
    border: 'none',
    color: '#020408',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 32px -8px rgba(0,212,255,0.4)',
    transition: 'all 0.2s ease',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #d4a843, #c4953a)',
    color: '#020408',
    fontFamily: "'Manrope', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  avatarImg: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' },
  avatarInitial: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' },
  mainContent: { paddingTop: '72px', minHeight: '100vh' },
  heroSection: {
    position: 'relative',
    minHeight: '90vh',
    display: 'flex',
    alignItems: 'center',
    padding: '0 2rem',
    overflow: 'hidden',
  },
  heroContent: { position: 'relative', zIndex: 10, maxWidth: '800px' },
  heroBadge: {
    display: 'inline-block',
    padding: '0.375rem 1rem',
    background: 'rgba(212,168,67,0.15)',
    border: '1px solid rgba(212,168,67,0.3)',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: '#d4a843',
    marginBottom: '1.5rem',
  },
  heroTitle: {
    fontFamily: "'Manrope', sans-serif",
    fontSize: 'clamp(3rem, 8vw, 6rem)',
    fontWeight: 800,
    lineHeight: 1.05,
    letterSpacing: '-0.03em',
    marginBottom: '1.5rem',
    background: 'linear-gradient(135deg, #fff 0%, #d4a843 40%, #fff 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    backgroundSize: '200% 200%',
    animation: 'shimmer 4s ease-in-out infinite',
  },
  heroSubtitle: {
    fontSize: 'clamp(1.125rem, 2vw, 1.5rem)',
    color: '#a8b3c7',
    lineHeight: 1.7,
    maxWidth: '600px',
    marginBottom: '2rem',
  },
  heroMeta: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem', flexWrap: 'wrap' },
  metaItem: { color: '#6d7b96', fontSize: '0.875rem' },
  metaDivider: { color: 'rgba(255,255,255,0.2)' },
  metaRating: { color: '#d4a843', fontWeight: 600 },
  heroActions: { display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' },
  btnPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 2rem',
    background: 'linear-gradient(135deg, #d4a843, #c4953a)',
    color: '#020408',
    border: 'none',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 8px 32px -8px rgba(212,168,67,0.4)',
  },
  btnSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 2rem',
    background: 'rgba(255,255,255,0.05)',
    color: '#f0f4fa',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  btnGhost: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 1.5rem',
    background: 'transparent',
    color: '#a8b3c7',
    border: '1px solid transparent',
    borderRadius: '12px',
    fontWeight: 500,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  heroPosterPlaceholder: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '50%',
    height: '100%',
    pointerEvents: 'none',
  },
  posterGlow: {
    position: 'absolute',
    top: '10%',
    right: '10%',
    width: '60%',
    height: '80%',
    background: 'radial-gradient(ellipse at center, rgba(212,168,67,0.08) 0%, transparent 70%)',
    borderRadius: '24px',
    animation: 'float 6s ease-in-out infinite',
  },
  section: { padding: '4rem 2rem', maxWidth: '1520px', margin: '0 auto' },
  sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' },
  sectionTitle: {
    fontFamily: "'Manrope', sans-serif",
    fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #fff 0%, #d4a843 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  viewAllBtn: {
    color: '#a8b3c7',
    textDecoration: 'none',
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'color 0.2s ease',
  },
  universeCarousel: { display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '1rem', scrollbarWidth: 'none' },
  universeCard: {
    flex: '0 0 240px',
    background: 'rgba(22,30,52,0.65)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px',
    padding: '2rem',
    textAlign: 'center',
    backdropFilter: 'blur(24px) saturate(170%)',
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  universeEmoji: {
    width: '72px',
    height: '72px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2.5rem',
    margin: '0 auto 1rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  },
  universeLabel: { fontFamily: "'Manrope', sans-serif", fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' },
  universeCount: { color: '#6d7b96', fontSize: '0.875rem' },
  top10List: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  top10Item: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    padding: '1.5rem',
    background: 'rgba(22,30,52,0.5)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
    backdropFilter: 'blur(20px) saturate(160%)',
    transition: 'all 0.3s ease',
  },
  rank: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #d4a843, #c4953a)',
    color: '#020408',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '1.5rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 20px rgba(212,168,67,0.3)',
  },
  itemInfo: { flex: 1, minWidth: 0 },
  itemTitle: { fontFamily: "'Manrope', sans-serif", fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  itemMeta: { display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6d7b96', fontSize: '0.875rem' },
  saveBtn: { width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#a8b3c7', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s ease' },
  theaterCarousel: { display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '1rem', scrollbarWidth: 'none' },
  theaterCard: { flex: '0 0 280px', borderRadius: '16px', overflow: 'hidden', background: '#0c1220', border: '1px solid rgba(255,255,255,0.06)', transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)' },
  theaterPoster: { width: '100%', height: '420px', background: 'linear-gradient(135deg, #0d1118 0%, #07090d 100%)' },
  theaterInfo: { padding: '1.25rem' },
  theaterTitle: { fontFamily: "'Manrope', sans-serif", fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  theaterMeta: { color: '#6d7b96', fontSize: '0.875rem' },
  skyeCard: { background: 'rgba(22,30,52,0.65)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: '20px', padding: '1.5rem', backdropFilter: 'blur(24px) saturate(170%)' },
  skyeHeader: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  skyeAvatar: { width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  skyeTitle: { fontFamily: "'Manrope', sans-serif", fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem' },
  skyeSubtitle: { color: '#6d7b96', fontSize: '0.875rem' },
  skyePicks: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  skyePick: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', transition: 'all 0.2s ease' },
  skyePickTitle: { fontWeight: 500 },
  skyePickMeta: { color: '#6d7b96', fontSize: '0.875rem' },
  providerGrid: { display: 'flex', gap: '1rem', flexWrap: 'gap', gap: '1rem' },
  providerCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', border: '2px solid transparent', borderRadius: '16px', cursor: 'pointer', transition: 'all 0.3s ease', minWidth: '120px' },
  providerLogo: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.25rem', color: '#020408' },
  providerName: { fontSize: '0.875rem', fontWeight: 500 },
  activeBadge: { marginTop: '0.5rem', padding: '0.25rem 0.5rem', background: 'rgba(212,168,67,0.2)', color: '#d4a843', fontSize: '0.625rem', fontWeight: 600, borderRadius: '9999px' },
  continueCarousel: { display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '1rem', scrollbarWidth: 'none' },
  continueCard: { flex: '0 0 280px', background: '#0c1220', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  continueThumb: { width: '100%', height: '158px', background: 'linear-gradient(135deg, #0d1118 0%, #07090d 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' },
  continueInfo: { padding: '1rem', flex: 1 },
  continueTitle: { fontFamily: "'Manrope', sans-serif", fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' },
  continueEpisode: { color: '#6d7b96', fontSize: '0.875rem' },
  progressContainer: { height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', margin: '0 1rem 1rem' },
  progressBar: { height: '100%', background: 'linear-gradient(90deg, #d4a843, #00d4ff)', borderRadius: '2px', transition: 'width 0.3s ease' },
  continueBtn: { margin: '0 1rem 1rem', padding: '0.75rem', background: 'linear-gradient(135deg, #d4a843, #c4953a)', color: '#020408', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', width: 'calc(100% - 2rem)' },
  footer: { padding: '3rem 2rem', borderTop: '1px solid rgba(255,255,255,0.04)', background: 'linear-gradient(180deg, transparent 0%, #020408 100%)' },
  footerText: { maxWidth: '800px', margin: '0 auto 1.5rem', color: '#6d7b96', fontSize: '0.875rem', textAlign: 'center', lineHeight: 1.6 },
  footerCopyright: { color: '#4a5770', fontSize: '0.75rem', textAlign: 'center' },
};

// Keyframe animations
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes shimmer {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  @keyframes progress {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-20px); }
  }
  .billion-dollar-app * { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.1) transparent; }
  .billion-dollar-app *::-webkit-scrollbar { width: 8px; height: 8px; }
  .billion-dollar-app *::-webkit-scrollbar-track { background: transparent; }
  .billion-dollar-app *::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #33405a, #252d43); border-radius: 4px; border: 2px solid #0a0e1f; }
  .billion-dollar-app *::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #445570, #33405a); }
`;
document.head.appendChild(styleSheet);

export default BillionDollarApp;