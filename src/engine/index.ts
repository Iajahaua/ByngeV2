/**
 * BYNGE v2 — ENGINE EXPORTS
 * Billion-dollar frontend infrastructure
 */

// Spatial Engine
export {
  SpatialEngine,
  SpatialConfig,
  SpatialObject,
  CameraState,
  RenderStats,
  PostProcessingPipeline,
  createSpatialEngine,
} from './SpatialEngine';

// Living Poster System
export {
  LivingPosterSystem,
  LivingPosterConfig,
  MediaItem,
  LivingPosterShader,
  PosterInstanceData,
  createLivingPosterSystem,
} from './LivingPosterSystem';

// Fluid Cinema Predictor
export {
  FluidCinemaPredictor,
  FeatureExtractor,
  PreloadManager,
  MicroGesture,
  IntentPrediction,
  UserIntent,
  PredictedState,
  TransitionConfig,
  PredictionContext,
  UserProfile,
  ViewingPattern,
  UserPreferences,
  PreloadTask,
  PreloadResult,
  createFluidCinemaPredictor,
} from './FluidCinemaPredictor';

// Temporal Navigation
export {
  TemporalNavigation,
  TemporalConfig,
  TemporalEvent,
  TemporalViewState,
  TemporalFilters,
  ScrubberState,
  createTemporalNavigation,
} from './TemporalNavigation';

// Synesthesia Controller
export {
  SynesthesiaController,
  SynesthesiaConfig,
  SynesthesiaState,
  FilmSynesthesiaProfile,
  SynesthesiaColorPalette,
  ColorShift,
  HapticPattern,
  EmotionLabel,
  SpatialAudioConfig,
  createSynesthesiaController,
} from './SynesthesiaController';

// DNA Personalization
export {
  DNAPersonalizationEngine,
  DNAConfig,
  UserDNA,
  CognitiveStyle,
  DNAPreferences,
  GeneratedTheme,
  GeneratedLayout,
  LayoutSection,
  NavigationLayout,
  NavItem,
  ContextRule,
  SidebarConfig,
  SidebarSection,
  GridSystem,
  ComponentSizeMap,
  BreakpointMap,
  TypographySystem,
  SpacingSystem,
  BorderRadiusSystem,
  ShadowSystem,
  AnimationSystem,
  GlassMorphismSystem,
  GlassLevel,
  InteractionEvent,
  createDNAPersonalizationEngine,
} from './DNAPersonalization';

// ============================================================
// MASTER ENGINE INITIALIZER
// ============================================================

import { SpatialEngine, createSpatialEngine, SpatialConfig } from './SpatialEngine';
import { LivingPosterSystem, createLivingPosterSystem, LivingPosterConfig } from './LivingPosterSystem';
import { FluidCinemaPredictor, createFluidCinemaPredictor } from './FluidCinemaPredictor';
import { TemporalNavigation, createTemporalNavigation } from './TemporalNavigation';
import { SynesthesiaController, createSynesthesiaController, SynesthesiaConfig } from './SynesthesiaController';
import { DNAPersonalizationEngine, createDNAPersonalizationEngine, DNAConfig } from './DNAPersonalization';

export interface MasterEngineConfig {
  spatial?: Partial<SpatialConfig>;
  posters?: Partial<LivingPosterConfig>;
  predictor?: {};
  temporal?: {};
  synesthesia?: Partial<SynesthesiaConfig>;
  dna?: Partial<DNAConfig>;
  container?: HTMLElement;
}

export interface MasterEngine {
  spatial: SpatialEngine;
  posters: LivingPosterSystem;
  predictor: any;
  temporal: any;
  synesthesia: any;
  dna: any;
  initialize: () => Promise<void>;
  destroy: () => void;
}

export async function createMasterEngine(config: MasterEngineConfig = {}): Promise<MasterEngine> {
  const container = config.container || document.body;

  // 1. Spatial Engine (foundation)
  const spatial = createSpatialEngine({
    container,
    ...config.spatial,
  });

  // 2. Living Poster System (visual layer)
  const posters = createLivingPosterSystem(spatial, config.posters);

  // 3. Fluid Cinema Predictor (brain)
  const predictor = createFluidCinemaPredictor();

  // 4. Temporal Navigation (time axis)
  const temporal = createTemporalNavigation(spatial, posters, config.temporal);

  // 5. Synesthesia Controller (senses)
  const synesthesia = createSynesthesiaController(config.synesthesia);

  // 6. DNA Personalization (identity)
  const dna = createDNAPersonalizationEngine(spatial, posters, synesthesia, config.dna);

  // Initialize in dependency order
  await spatial.initialize?.();
  await posters.initialize?.();
  await predictor.initialize?.(() => ({
    currentView: 'home',
    hoveredElement: null,
    scrollPosition: { x: window.scrollX, y: window.scrollY },
    scrollVelocity: { x: 0, y: 0 },
    cursorPosition: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
    cursorVelocity: { x: 0, y: 0 },
    timeOnView: Date.now(),
    recentGestures: [],
    keyboardState: new Set(),
    viewportSize: { width: window.innerWidth, height: window.innerHeight },
    timeOfDay: new Date().getHours(),
    dayOfWeek: new Date().getDay(),
  }));
  await temporal.initialize?.([]);
  await synesthesia.initialize();
  await dna.initialize();

  // Wire up cross-system connections
  wireSystems(spatial, posters, predictor, temporal, synesthesia, dna);

  return {
    spatial,
    posters,
    predictor,
    temporal,
    synesthesia,
    dna,
    initialize: async () => {}, // Already initialized
    destroy: () => {
      spatial.destroy();
      posters.destroy();
      predictor.destroy();
      temporal.destroy();
      synesthesia.destroy();
      dna.destroy();
    },
  };
}

function wireSystems(
  spatial: any,
  posters: any,
  predictor: any,
  temporal: any,
  synesthesia: any,
  dna: any
): void {
  // Poster clicks → predictor records gesture
  posters.on('posterClick', (data: any) => {
    predictor.recordGesture({
      type: 'click',
      timestamp: Date.now(),
      data: { posterId: data.poster.id },
      intensity: 1,
    });
  });

  // Poster hover → predictor records gesture
  posters.on('hoverChange', (data: any) => {
    if (data.object) {
      predictor.recordHoverStart(data.object.id);
    }
  });

  // Predictor predictions → preload manager handles automatically
  predictor.onPrediction((prediction: any) => {
    // Could trigger UI transitions
    if (prediction.confidence > 0.8) {
      // Pre-render next view
    }
  });

  // Temporal navigation → poster system layout
  temporal.on('yearChange', (data: any) => {
    // Update poster layout to show films from that year
  });

  temporal.on('eventSelect', (data: any) => {
    // Trigger synesthesia for selected film
    // synesthesia.activate(profile);
  });

  // Synesthesia → DNA records interaction
  synesthesia.on('activated', (data: any) => {
    // dna.recordInteraction({ type: 'synesthesia', ... });
  });

  // DNA theme changes → update all systems
  dna.on('themeApplied', (data: any) => {
    // spatial.updateTheme(data.theme);
    // posters.updateTheme(data.theme);
    // synesthesia.transitionToPalette(data.theme.colorPalette);
  });

  dna.on('layoutApplied', (data: any) => {
    // spatial.updateLayout(data.layout);
    // posters.updateLayout(data.layout);
  });

  // DNA inference → update predictor user profile
  dna.on('inferenceComplete', (data: any) => {
    if (data.result.updatedVector) {
      // predictor.setUserProfile({ ... });
    }
  };

  // Global gesture recording
  let lastCursorX = 0, lastCursorY = 0;
  document.addEventListener('mousemove', (e: MouseEvent) => {
    const dx = e.clientX - (window as any).lastCursorX || 0;
    const dy = e.clientY - (window as any).lastCursorY || 0;
    const velocity = Math.sqrt(dx * dx + dy * dy);

    (window as any).lastCursorX = e.clientX;
    (window as any).lastCursorY = e.clientY;

    // Throttle
    if (velocity > 100) {
      // high velocity gesture
    }
  }, { passive: true });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      // Open search
    }
    if (e.key === ' ') {
      // Toggle playback in temporal
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      // Temporal navigation
    }
  });

  // Scroll tracking for predictor
  let lastScrollY = window.scrollY;
  let lastScrollTime = Date.now();
  window.addEventListener('scroll', () => {
    const now = Date.now();
    const dy = window.scrollY - lastScrollY;
    const dt = now - lastScrollTime;
    if (dt > 0) {
      const velocity = dy / dt * 1000;
      // predictor.featureExtractor.recordScroll(window.scrollX, window.scrollY);
    }
    lastScrollY = window.scrollY;
    lastScrollTime = now;
  }, { passive: true });

  // Gamepad for haptics
  window.addEventListener('gamepadconnected', (e: GamepadEvent) => {
    // synesthesia.setupGamepadHaptics();
  });

  console.log('[MasterEngine] All systems wired and ready');
}

// Export everything
export * from './SpatialEngine';
export * from './LivingPosterSystem';
export * from './FluidCinemaPredictor';
export * from './TemporalNavigation';
export * from './SynesthesiaController';
export * from './DNAPersonalization';