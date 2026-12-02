/**
 * BYNGE v2 — DNA PERSONALIZATION ENGINE
 * Your taste vector generates the entire interface — no two people see the same BYNGE
 * Generative theming, adaptive layouts, cognitive-style layouts
 */

import * as THREE from 'three';
import { SpatialEngine } from './SpatialEngine';
import { LivingPosterSystem } from './LivingPosterSystem';
import { SynesthesiaController, SynesthesiaColorPalette } from './SynesthesiaController';

// ============================================================
// TYPES & INTERFACES
// ============================================================

export interface DNAConfig {
  // Embedding
  embeddingDim: number;
  updateInterval: number; // ms
  persistenceKey: string;
  // Theming
  enableGenerativeTheming: boolean;
  themeTransitionDuration: number;
  // Layout
  enableAdaptiveLayout: boolean;
  layoutTransitionDuration: number;
  cognitiveStyles: CognitiveStyle[];
  // Personalization
  minInteractionsForPersonalization: number;
  maxHistoryLength: number;
}

export interface UserDNA {
  id: string;
  tasteVector: Float32Array; // 512-dim embedding
  cognitiveStyle: CognitiveStyle;
  interactionHistory: InteractionEvent[];
  preferences: DNAPreferences;
  generatedTheme: GeneratedTheme;
  generatedLayout: GeneratedLayout;
  createdAt: number;
  updatedAt: number;
  version: number;
}

export interface CognitiveStyle {
  id: string;
  name: string;
  description: string;
  // Layout preferences
  prefersDensity: 'low' | 'medium' | 'high';
  prefersOrganization: 'radial' | 'temporal' | 'hierarchical' | 'spatial' | 'grid';
  prefersNavigation: 'exploratory' | 'directed' | 'serendipitous' | 'structured';
  // Visual preferences
  prefersContrast: 'low' | 'medium' | 'high';
  prefersColorfulness: 'monochrome' | 'muted' | 'vibrant' | 'maximal';
  prefersMotion: 'minimal' | 'moderate' | 'cinematic' | 'immersive';
  // Cognitive
  workingMemoryCapacity: 'low' | 'medium' | 'high';
  processingSpeed: 'slow' | 'medium' | 'fast';
  attentionStyle: 'focused' | 'diffuse' | 'scanning';
}

export interface DNAPreferences {
  favoriteGenres: string[];
  favoriteDirectors: string[];
  favoriteActors: string[];
  moodKeywords: string[];
  avoidGenres: string[];
  preferredViewingTimes: number[]; // hours 0-23
  bingeTolerance: number; // 0-1
  reWatchRate: number;
  trailerWatchRate: number;
  reviewReadRate: number;
  socialSharingRate: number;
}

export interface GeneratedTheme {
  id: string;
  name: string;
  cssVariables: Record<string, string>;
  colorPalette: SynesthesiaColorPalette;
  typography: TypographySystem;
  spacing: SpacingSystem;
  borderRadius: BorderRadiusSystem;
  shadows: ShadowSystem;
  animations: AnimationSystem;
  glassMorphism: GlassMorphismSystem;
  createdAt: number;
}

export interface GeneratedLayout {
  id: string;
  name: string;
  homepage: LayoutSection[];
  navigation: NavigationLayout;
  contentDensity: 'comfortable' | 'compact' | 'cinematic';
  sidebar: SidebarConfig;
  gridSystem: GridSystem;
  componentSizes: ComponentSizeMap;
  breakpoints: BreakpointMap;
}

export interface LayoutSection {
  id: string;
  type: 'hero' | 'grid' | 'carousel' | 'timeline' | 'galaxy' | 'shelf' | 'constellation' | 'mood';
  position: number;
  config: Record<string, unknown>;
  visible: boolean;
  adaptive: boolean; // Changes based on context
}

export interface NavigationLayout {
  type: 'rail' | 'topbar' | 'floating' | 'gesture' | 'voice' | 'spatial';
  position: 'left' | 'top' | 'bottom' | 'radial' | 'none';
  persistent: boolean;
  adaptive: boolean;
  items: NavItem[];
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  action: string;
  adaptive: boolean; // Shows/hides based on context
  contextRules: ContextRule[];
}

export interface ContextRule {
  condition: string; // e.g., "timeOfDay > 22", "mood === 'late_night'"
  action: 'show' | 'hide' | 'reorder' | 'replace';
  params?: Record<string, unknown>;
}

export interface SidebarConfig {
  enabled: boolean;
  width: { collapsed: number; expanded: number };
  position: 'left' | 'right';
  behavior: 'hover' | 'click' | 'persistent' | 'auto';
  sections: SidebarSection[];
}

export interface SidebarSection {
  id: string;
  type: 'navigation' | 'profile' | 'skye' | 'watchlist' | 'providers' | 'history' | 'mood' | 'custom';
  collapsible: boolean;
  defaultOpen: boolean;
  order: number;
}

export interface GridSystem {
  columns: { mobile: number; tablet: number; desktop: number; ultrawide: number };
  gutter: { mobile: number; tablet: number; desktop: number; ultrawide: number };
  maxWidth: number;
  fluid: boolean;
}

export interface ComponentSizeMap {
  poster: { width: number; height: number; aspectRatio: number };
  hero: { height: { mobile: number; desktop: number }; aspectRatio: number };
  card: { padding: number; borderRadius: number };
  modal: { maxWidth: number; maxHeight: number };
  tooltip: { maxWidth: number };
}

export interface BreakpointMap {
  mobile: number;
  tablet: number;
  desktop: number;
  ultrawide: number;
}

export interface TypographySystem {
  fontFamilies: {
    display: string;
    body: string;
    mono: string;
    ui: string;
  };
  scale: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
    '5xl': string;
  };
  weights: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeights: {
    tight: number;
    normal: number;
    relaxed: number;
  };
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
  };
}

export interface SpacingSystem {
  base: number;
  scale: number[];
  components: {
    section: number;
    card: number;
    inline: number;
    stack: number;
  };
}

export interface BorderRadiusSystem {
  none: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  full: string;
}

export interface ShadowSystem {
  none: string;
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  inner: string;
  glow: {
    gold: string;
    cyan: string;
    subtle: string;
  };
}

export interface AnimationSystem {
  durations: {
    instant: number;
    fast: number;
    normal: number;
    slow: number;
    cinematic: number;
  };
  easings: {
    linear: string;
    ease: string;
    easeIn: string;
    easeOut: string;
    easeInOut: string;
    cinematic: string;
    spring: string;
    bounce: string;
  };
  stagger: {
    base: number;
    max: number;
  };
}

export interface GlassMorphismSystem {
  levels: {
    subtle: GlassLevel;
    balanced: GlassLevel;
    deep: GlassLevel;
    crystal: GlassLevel;
  };
  blur: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  saturation: number;
  borderOpacity: number;
  highlightOpacity: number;
  sheen: {
    enabled: boolean;
    duration: number;
    angle: number;
  };
}

export interface GlassLevel {
  background: string;
  backdropFilter: string;
  border: string;
  boxShadow: string;
}

export interface InteractionEvent {
  id: string;
  type: 'view' | 'hover' | 'click' | 'save' | 'trailer' | 'search' | 'scroll' | 'gesture' | 'skye' | 'share';
  timestamp: number;
  context: {
    view: string;
    elementId?: string;
    elementType?: string;
    duration?: number;
    position?: { x: number; y: number };
    metadata?: Record<string, unknown>;
  };
  outcome?: 'positive' | 'negative' | 'neutral';
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

const DEFAULT_DNA_CONFIG: DNAConfig = {
  embeddingDim: 512,
  updateInterval: 60000, // 1 minute
  persistenceKey: 'bynge-dna-v2',
  enableGenerativeTheming: true,
  themeTransitionDuration: 800,
  enableAdaptiveLayout: true,
  layoutTransitionDuration: 600,
  cognitiveStyles: [
    {
      id: 'explorer',
      name: 'Explorer',
      description: 'Curiosity-driven, loves discovering hidden gems',
      prefersDensity: 'medium',
      prefersOrganization: 'spatial',
      prefersNavigation: 'exploratory',
      prefersContrast: 'medium',
      prefersColorfulness: 'vibrant',
      prefersMotion: 'cinematic',
      workingMemoryCapacity: 'high',
      processingSpeed: 'fast',
      attentionStyle: 'scanning',
    },
    {
      id: 'curator',
      name: 'Curator',
      description: 'Organized, builds collections, values structure',
      prefersDensity: 'high',
      prefersOrganization: 'hierarchical',
      prefersNavigation: 'structured',
      prefersContrast: 'high',
      prefersColorfulness: 'muted',
      prefersMotion: 'moderate',
      workingMemoryCapacity: 'high',
      processingSpeed: 'medium',
      attentionStyle: 'focused',
    },
    {
      id: 'binge',
      name: 'Binger',
      description: 'Deep-dives, completes series, loves immersive worlds',
      prefersDensity: 'low',
      prefersOrganization: 'temporal',
      prefersNavigation: 'directed',
      prefersContrast: 'low',
      prefersColorfulness: 'vibrant',
      prefersMotion: 'immersive',
      workingMemoryCapacity: 'medium',
      processingSpeed: 'fast',
      attentionStyle: 'focused',
    },
    {
      id: 'casual',
      name: 'Casual',
      description: 'Relaxed browsing, mood-based, comfort viewing',
      prefersDensity: 'medium',
      prefersOrganization: 'radial',
      prefersNavigation: 'serendipitous',
      prefersContrast: 'medium',
      prefersColorfulness: 'muted',
      prefersMotion: 'minimal',
      workingMemoryCapacity: 'medium',
      processingSpeed: 'slow',
      attentionStyle: 'diffuse',
    },
    {
      id: 'critic',
      name: 'Critic',
      description: 'Analytical, seeks quality, values craftsmanship',
      prefersDensity: 'high',
      prefersOrganization: 'hierarchical',
      prefersNavigation: 'structured',
      prefersContrast: 'high',
      prefersColorfulness: 'monochrome',
      prefersMotion: 'minimal',
      workingMemoryCapacity: 'high',
      processingSpeed: 'medium',
      attentionStyle: 'focused',
    },
  ],
  minInteractionsForPersonalization: 20,
  maxHistoryLength: 10000,
};

// ============================================================
// DEFAULT SYSTEMS
// ============================================================

const DEFAULT_TYPOGRAPHY: TypographySystem = {
  fontFamilies: {
    display: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    ui: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  scale: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
    '4xl': '3rem',
    '5xl': '4rem',
  },
  weights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeights: {
    tight: 1.1,
    normal: 1.5,
    relaxed: 1.75,
  },
  letterSpacing: {
    tight: '-0.02em',
    normal: '0.01em',
    wide: '0.05em',
  },
};

const DEFAULT_SPACING: SpacingSystem = {
  base: 4,
  scale: [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128],
  components: {
    section: 64,
    card: 16,
    inline: 8,
    stack: 24,
  },
};

const DEFAULT_BORDER_RADIUS: BorderRadiusSystem = {
  none: '0',
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  full: '9999px',
};

const DEFAULT_SHADOWS: ShadowSystem = {
  none: 'none',
  xs: '0 1px 2px rgba(0,0,0,0.3)',
  sm: '0 4px 8px rgba(0,0,0,0.4)',
  md: '0 12px 24px rgba(0,0,0,0.5)',
  lg: '0 24px 48px rgba(0,0,0,0.6)',
  xl: '0 40px 80px rgba(0,0,0,0.7)',
  '2xl': '0 60px 120px rgba(0,0,0,0.8)',
  inner: 'inset 0 2px 4px rgba(0,0,0,0.3)',
  glow: {
    gold: '0 0 40px rgba(212,168,67,0.3)',
    cyan: '0 0 40px rgba(0,212,255,0.2)',
    subtle: '0 0 20px rgba(255,255,255,0.05)',
  },
};

const DEFAULT_ANIMATIONS: AnimationSystem = {
  durations: {
    instant: 0,
    fast: 120,
    normal: 200,
    slow: 350,
    cinematic: 600,
  },
  easings: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    cinematic: 'cubic-bezier(0.16, 1, 0.3, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  stagger: {
    base: 50,
    max: 300,
  },
};

const DEFAULT_GLASS: GlassMorphismSystem = {
  levels: {
    subtle: {
      background: 'rgba(18,24,42,0.55)',
      backdropFilter: 'blur(12px) saturate(160%)',
      border: 'rgba(255,255,255,0.06)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    },
    balanced: {
      background: 'rgba(22,30,52,0.65)',
      backdropFilter: 'blur(24px) saturate(170%)',
      border: 'rgba(255,255,255,0.1)',
      boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
    },
    deep: {
      background: 'rgba(30,40,66,0.75)',
      backdropFilter: 'blur(40px) saturate(180%)',
      border: 'rgba(255,255,255,0.14)',
      boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
    },
    crystal: {
      background: 'rgba(40,52,84,0.85)',
      backdropFilter: 'blur(64px) saturate(200%)',
      border: 'rgba(255,255,255,0.18)',
      boxShadow: '0 32px 96px rgba(0,0,0,0.8)',
    },
  },
  blur: {
    sm: 12,
    md: 24,
    lg: 40,
    xl: 64,
  },
  saturation: 180,
  borderOpacity: 0.1,
  highlightOpacity: 0.08,
  sheen: {
    enabled: true,
    duration: 800,
    angle: 115,
  },
};

// ============================================================
// DNA PERSONALIZATION ENGINE
// ============================================================

export class DNAPersonalizationEngine {
  private config: DNAConfig;
  private spatialEngine: SpatialEngine;
  private posterSystem: LivingPosterSystem;
  private synesthesia: SynesthesiaController;
  private dna: UserDNA | null;
  private interactionBuffer: InteractionEvent[] = [];
  private updateInterval: number | null;
  private inferenceWorker: Worker | null;
  private isInitialized: boolean;
  private callbacks: Map<string, Set<Function>> = new Map();

  constructor(
    spatialEngine: SpatialEngine,
    posterSystem: LivingPosterSystem,
    synesthesia: SynesthesiaController,
    config: Partial<DNAConfig> = {}
  ) {
    this.spatialEngine = spatialEngine;
    this.posterSystem = posterSystem;
    this.synesthesia = synesthesia;
    this.config = { ...DEFAULT_DNA_CONFIG, ...config };
    this.isInitialized = false;
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

  async initialize(): Promise<void> {
    // Load persisted DNA
    this.dna = await this.loadDNA();

    if (!this.dna) {
      // Create new DNA
      this.dna = await this.createNewDNA();
    }

    // Apply generated theme
    await this.applyGeneratedTheme(this.dna.generatedTheme);

    // Apply generated layout
    await this.applyGeneratedLayout(this.dna.generatedLayout);

    // Start periodic updates
    this.startPeriodicUpdates();

    // Initialize inference worker for heavy computations
    await this.initInferenceWorker();

    this.isInitialized = true;
    this.emit('initialized', { dna: this.dna });
  }

  private async loadDNA(): Promise<UserDNA | null> {
    try {
      const stored = localStorage.getItem(this.config.persistenceKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert Float32Array back
        if (parsed.tasteVector) {
          parsed.tasteVector = new Float32Array(parsed.tasteVector);
        }
        // Convert interaction history timestamps
        if (parsed.interactionHistory) {
          parsed.interactionHistory = parsed.interactionHistory.map((e: any) => ({
            ...e,
            timestamp: typeof e.timestamp === 'number' ? e.timestamp : new Date(e.timestamp).getTime(),
          }));
        }
        return parsed;
      }
    } catch (error) {
      console.warn('[DNA] Failed to load persisted DNA', error);
    }
    return null;
  }

  private async createNewDNA(): Promise<UserDNA> {
    // Generate random taste vector (will be refined by interactions)
    const tasteVector = new Float32Array(this.config.embeddingDim);
    for (let i = 0; i < tasteVector.length; i++) {
      tasteVector[i] = (Math.random() - 0.5) * 2;
    }

    // Detect initial cognitive style from device/browser
    const cognitiveStyle = this.detectCognitiveStyle();

    const dna: UserDNA = {
      id: this.generateId(),
      tasteVector,
      cognitiveStyle,
      interactionHistory: [],
      preferences: this.getDefaultPreferences(),
      generatedTheme: await this.generateTheme(cognitiveStyle),
      generatedLayout: await this.generateLayout(cognitiveStyle),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: 1,
    };

    await this.persistDNA(dna);
    return dna;
  }

  private detectCognitiveStyle(): CognitiveStyle {
    // Heuristic detection from device/browser signals
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = /Mobi|Android/i.test(navigator.userAgent);
    const isTouch = 'ontouchstart' in window;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const deviceMemory = (navigator as any).deviceMemory || 4;

    // Simple heuristic
    if (prefersReducedMotion) {
      return this.config.cognitiveStyles.find(s => s.id === 'critic')!;
    }
    if (isMobile && isTouch) {
      return this.config.cognitiveStyles.find(s => s.id === 'casual')!;
    }
    if (hardwareConcurrency >= 8 && deviceMemory >= 8) {
      return this.config.cognitiveStyles.find(s => s.id === 'explorer')!;
    }
    return this.config.cognitiveStyles.find(s => s.id === 'curator')!;
  }

  private getDefaultPreferences(): DNAPreferences {
    return {
      favoriteGenres: [],
      favoriteDirectors: [],
      favoriteActors: [],
      moodKeywords: [],
      avoidGenres: [],
      preferredViewingTimes: [19, 20, 21, 22],
      bingeTolerance: 0.5,
      reWatchRate: 0.2,
      trailerWatchRate: 0.6,
      reviewReadRate: 0.3,
      socialSharingRate: 0.1,
    };
  }

  // ============================================================
  // THEME GENERATION
  // ============================================================

  private async generateTheme(cognitiveStyle: CognitiveStyle): Promise<GeneratedTheme> {
    // Base palette from cognitive style
    const basePalette = this.generateBasePalette(cognitiveStyle);

    // Typography adapted to cognitive style
    const typography = this.adaptTypography(DEFAULT_TYPOGRAPHY, cognitiveStyle);

    // Spacing
    const spacing = this.adaptSpacing(DEFAULT_SPACING, cognitiveStyle);

    // Border radius
    const borderRadius = this.adaptBorderRadius(DEFAULT_BORDER_RADIUS, cognitiveStyle);

    // Shadows
    const shadows = this.adaptShadows(DEFAULT_SHADOWS, cognitiveStyle);

    // Animations
    const animations = this.adaptAnimations(DEFAULT_ANIMATIONS, cognitiveStyle);

    // Glass morphism
    const glass = this.adaptGlass(DEFAULT_GLASS, cognitiveStyle);

    // Generate CSS variables
    const cssVariables = this.generateCSSVariables({
      palette: basePalette,
      typography,
      spacing,
      borderRadius,
      shadows,
      animations,
      glass,
    });

    return {
      id: this.generateId(),
      name: `${cognitiveStyle.name} Theme`,
      cssVariables,
      colorPalette: basePalette,
      typography,
      spacing,
      borderRadius,
      shadows,
      animations,
      glassMorphism: glass,
      createdAt: Date.now(),
    };
  }

  private generateBasePalette(cognitiveStyle: CognitiveStyle): SynesthesiaColorPalette {
    const hueMap: Record<string, number> = {
      explorer: 0.55, // cyan
      curator: 0.95, // platinum
      binge: 0.02, // gold
      casual: 0.6, // blue
      critic: 0.0, // monochrome
    };

    const baseHue = hueMap[cognitiveStyle.id] || 0.5;
    const saturation = cognitiveStyle.prefersColorfulness === 'vibrant' ? 0.6 : 0.3;
    const lightness = cognitiveStyle.prefersContrast === 'high' ? 0.3 : 0.4;

    return {
      primary: new THREE.Color().setHSL(baseHue, 0.6, 0.4),
      secondary: new THREE.Color().setHSL((baseHue + 0.15) % 1, 0.5, 0.35),
      accent: new THREE.Color().setHSL((baseHue + 0.5) % 1, 0.7, 0.5),
      background: new THREE.Color(0x020408),
      text: new THREE.Color(0xf0f4fa),
      valence: 0,
      arousal: 0.5,
      dominance: 0.5,
    };
  }

  private adaptTypography(base: TypographySystem, style: CognitiveStyle): TypographySystem {
    const scale = { ...base.scale };

    if (style.prefersDensity === 'high') {
      // Smaller type for high density
      Object.keys(scale).forEach(key => {
        const val = parseFloat(scale[key as keyof typeof scale]);
        scale[key as keyof typeof scale] = `${val * 0.9}rem`;
      });
    } else if (style.prefersDensity === 'low') {
      Object.keys(scale).forEach(key => {
        const val = parseFloat(scale[key as keyof typeof scale]);
        scale[key as keyof typeof scale] = `${val * 1.15}rem`;
      });
    }

    if (style.processingSpeed === 'slow') {
      scale.base = `${parseFloat(scale.base) * 1.1}rem`;
      scale.lg = `${parseFloat(scale.lg) * 1.1}rem`;
    }

    return { ...base, scale };
  }

  private adaptSpacing(base: SpacingSystem, style: CognitiveStyle): SpacingSystem {
    const multiplier = style.prefersDensity === 'high' ? 0.8 : style.prefersDensity === 'low' ? 1.3 : 1;

    return {
      base: base.base * multiplier,
      scale: base.scale.map(v => v * multiplier),
      components: {
        section: base.components.section * multiplier,
        card: base.components.card * multiplier,
        inline: base.components.inline * multiplier,
        stack: base.components.stack * multiplier,
      },
    };
  }

  private adaptBorderRadius(base: BorderRadiusSystem, style: CognitiveStyle): BorderRadiusSystem {
    // Softer for casual/explorer, sharper for critic/curator
    const factor = style.id === 'critic' ? 0.7 : style.id === 'casual' ? 1.3 : 1;

    const adapted: BorderRadiusSystem = { ...base };
    Object.keys(adapted).forEach(key => {
      const val = parseInt(adapted[key as keyof BorderRadiusSystem]);
      if (!isNaN(val)) {
        adapted[key as keyof BorderRadiusSystem] = `${Math.round(val * factor)}px`;
      }
    });
    return adapted;
  }

  private adaptShadows(base: ShadowSystem, style: CognitiveStyle): ShadowSystem {
    const intensity = style.prefersMotion === 'immersive' ? 1.3 : style.prefersMotion === 'minimal' ? 0.6 : 1;

    const adapted: ShadowSystem = { ...base };
    Object.keys(adapted).forEach(key => {
      if (key !== 'glow' && typeof adapted[key] === 'string' && adapted[key].includes('rgba')) {
        // Would need to parse and adjust opacity - simplified
      }
    });
    return adapted;
  }

  private adaptAnimations(base: AnimationSystem, style: CognitiveStyle): AnimationSystem {
    const factor = style.prefersMotion === 'immersive' ? 1.5 : style.prefersMotion === 'minimal' ? 0.5 : 1;

    return {
      durations: {
        instant: 0,
        fast: Math.round(base.durations.fast * factor),
        normal: Math.round(base.durations.normal * factor),
        slow: Math.round(base.durations.slow * factor),
        cinematic: Math.round(base.durations.cinematic * factor),
      },
      easings: base.easings,
      stagger: {
        base: Math.round(base.stagger.base * factor),
        max: Math.round(base.stagger.max * factor),
      },
    };
  }

  private adaptGlass(base: GlassMorphismSystem, style: CognitiveStyle): GlassMorphismSystem {
    const opacity = style.prefersColorfulness === 'monochrome' ? 0.9 : 1;

    const adapted: GlassMorphismSystem = { ...base };
    Object.keys(base.levels).forEach(key => {
      const level = base.levels[key as keyof typeof base.levels];
      adapted.levels[key as keyof typeof base.levels] = {
        ...level,
        background: level.background.replace(/0\.\d+\)/, `0.${Math.round(parseFloat(level.background.match(/0\.(\d+)\)/)?.[1] || '5') * opacity)})`),
      };
    });
    return adapted;
  }

  private generateCSSVariables(systems: any): Record<string, string> {
    const vars: Record<string, string> = {};

    // Colors
    const p = systems.palette;
    vars['--dna-primary'] = `#${p.primary.getHexString()}`;
    vars['--dna-secondary'] = `#${p.secondary.getHexString()}`;
    vars['--dna-accent'] = `#${p.accent.getHexString()}`;
    vars['--dna-background'] = `#${p.background.getHexString()}`;
    vars['--dna-text'] = `#${p.text.getHexString()}`;

    // Typography
    Object.entries(systems.typography.scale).forEach(([key, val]) => {
      vars[`--dna-text-${key}`] = val;
    });
    vars['--dna-font-display'] = systems.typography.fontFamilies.display;
    vars['--dna-font-body'] = systems.typography.fontFamilies.body;
    vars['--dna-font-mono'] = systems.typography.fontFamilies.mono;

    // Spacing
    systems.spacing.scale.forEach((v: number, i: number) => {
      vars[`--dna-space-${i}`] = `${v}px`;
    });

    // Border radius
    Object.entries(systems.borderRadius).forEach(([key, val]) => {
      vars[`--dna-radius-${key}`] = val;
    });

    // Shadows
    Object.entries(systems.shadows).forEach(([key, val]) => {
      if (key !== 'glow' && typeof val === 'string') {
        vars[`--dna-shadow-${key}`] = val;
      }
    });
    vars['--dna-glow-gold'] = systems.shadows.glow.gold;
    vars['--dna-glow-cyan'] = systems.shadows.glow.cyan;
    vars['--dna-glow-subtle'] = systems.shadows.glow.subtle;

    // Animations
    Object.entries(systems.animations.durations).forEach(([key, val]) => {
      vars[`--dna-duration-${key}`] = `${val}ms`;
    });
    Object.entries(systems.animations.easings).forEach(([key, val]) => {
      vars[`--dna-easing-${key}`] = val;
    });

    // Glass
    Object.entries(systems.glass.levels).forEach(([key, val]) => {
      vars[`--dna-glass-${key}-bg`] = val.background;
      vars[`--dna-glass-${key}-blur`] = val.backdropFilter;
      vars[`--dna-glass-${key}-border`] = val.border;
      vars[`--dna-glass-${key}-shadow`] = val.boxShadow;
    });

    return vars;
  }

  // ============================================================
  // LAYOUT GENERATION
  // ============================================================

  private async generateLayout(cognitiveStyle: CognitiveStyle): Promise<GeneratedLayout> {
    const homepage = this.generateHomepageSections(cognitiveStyle);
    const navigation = this.generateNavigation(cognitiveStyle);
    const sidebar = this.generateSidebar(cognitiveStyle);
    const grid = this.generateGridSystem(cognitiveStyle);
    const components = this.generateComponentSizes(cognitiveStyle);
    const breakpoints = this.generateBreakpoints(cognitiveStyle);

    return {
      id: this.generateId(),
      name: `${cognitiveStyle.name} Layout`,
      homepage,
      navigation,
      contentDensity: cognitiveStyle.prefersDensity,
      sidebar,
      gridSystem: grid,
      componentSizes: components,
      breakpoints,
    };
  }

  private generateHomepageSections(style: CognitiveStyle): LayoutSection[] {
    const baseSections: LayoutSection[] = [
      {
        id: 'hero',
        type: 'hero',
        position: 0,
        config: { autoRotate: true, cinematicMode: true },
        visible: true,
        adaptive: true,
      },
      {
        id: 'universes',
        type: 'carousel',
        position: 1,
        config: { type: 'hubs' },
        visible: true,
        adaptive: true,
      },
      {
        id: 'top10',
        type: 'carousel',
        position: 2,
        config: { type: 'top10' },
        visible: true,
        adaptive: true,
      },
    ];

    // Add sections based on cognitive style
    if (style.id === 'explorer') {
      baseSections.push(
        { id: 'mood', type: 'mood', position: 3, config: {}, visible: true, adaptive: true },
        { id: 'galaxy', type: 'galaxy', position: 4, config: {}, visible: true, adaptive: true },
        { id: 'constellation', type: 'constellation', position: 5, config: {}, visible: true, adaptive: true },
      );
    }

    if (style.id === 'curator') {
      baseSections.push(
        { id: 'shelf', type: 'shelf', position: 3, config: {}, visible: true, adaptive: true },
        { id: 'collections', type: 'grid', position: 4, config: { type: 'collections' }, visible: true, adaptive: true },
        { id: 'providers', type: 'carousel', position: 6, config: { type: 'providers' }, visible: true, adaptive: true },
      );
    }

    if (style.id === 'binge') {
      baseSections.push(
        { id: 'continue', type: 'carousel', position: 3, config: { type: 'continue_watching' }, visible: true, adaptive: true },
        { id: 'franchises', type: 'constellation', position: 4, config: {}, visible: true, adaptive: true },
        { id: 'timeline', type: 'timeline', position: 5, config: {}, visible: true, adaptive: true },
      );
    }

    if (style.id === 'casual') {
      baseSections.push(
        { id: 'mood', type: 'mood', position: 3, config: {}, visible: true, adaptive: true },
        { id: 'trending', type: 'grid', position: 4, config: { type: 'trending' }, visible: true, adaptive: true },
        { id: 'skyepicks', type: 'carousel', position: 5, config: { type: 'skye' }, visible: true, adaptive: true },
      );
    }

    if (style.id === 'critic') {
      baseSections.push(
        { id: 'acclaimed', type: 'grid', position: 3, config: { type: 'top_rated' }, visible: true, adaptive: true },
        { id: 'awards', type: 'timeline', position: 4, config: { type: 'awards' }, visible: true, adaptive: true },
        { id: 'directors', type: 'grid', position: 5, config: { type: 'directors' }, visible: true, adaptive: true },
      );
    }

    // Common sections for all
    baseSections.push(
      { id: 'providers', type: 'carousel', position: 99, config: { type: 'providers' }, visible: true, adaptive: true },
      { id: 'continue', type: 'carousel', position: 100, config: { type: 'continue_watching' }, visible: true, adaptive: true },
    );

    return baseSections.map((s, i) => ({ ...s, position: i }));
  }

  private generateNavigation(style: CognitiveStyle): NavigationLayout {
    const navTypes: Record<string, NavigationLayout['type']> = {
      explorer: 'rail',
      curator: 'topbar',
      binge: 'floating',
      casual: 'gesture',
      critic: 'topbar',
    };

    const positions: Record<string, NavigationLayout['position']> = {
      explorer: 'left',
      curator: 'top',
      binge: 'bottom',
      casual: 'radial',
      critic: 'top',
    };

    return {
      type: navTypes[style.id] || 'rail',
      position: positions[style.id] || 'left',
      persistent: style.id !== 'casual',
      adaptive: true,
      items: [
        { id: 'home', label: 'Home', icon: 'home', action: 'navigate:home', adaptive: false, contextRules: [] },
        { id: 'movies', label: 'Movies', icon: 'film', action: 'navigate:movies', adaptive: true, contextRules: [] },
        { id: 'tv', label: 'TV Shows', icon: 'tv', action: 'navigate:tv', adaptive: true, contextRules: [] },
        { id: 'discover', label: 'Discover', icon: 'compass', action: 'navigate:discover', adaptive: true, contextRules: [] },
        { id: 'universes', label: 'Universes', icon: 'layers', action: 'navigate:universes', adaptive: true, contextRules: [{ condition: 'hasWatchlist > 0', action: 'show' }] },
        { id: 'providers', label: 'Providers', icon: 'grid', action: 'navigate:providers', adaptive: true, contextRules: [] },
        { id: 'mylist', label: 'My List', icon: 'bookmark', action: 'navigate:mylist', adaptive: true, contextRules: [{ condition: 'watchlistCount > 0', action: 'show' }] },
      ],
    };
  }

  private generateSidebar(style: CognitiveStyle): SidebarConfig {
    return {
      enabled: style.id !== 'casual',
      width: {
        collapsed: style.id === 'explorer' ? 88 : 72,
        expanded: style.id === 'curator' ? 280 : 260,
      },
      position: 'left',
      behavior: style.id === 'explorer' ? 'hover' : 'click',
      sections: [
        { id: 'nav', type: 'navigation', collapsible: false, defaultOpen: true, order: 0 },
        { id: 'skye', type: 'skye', collapsible: true, defaultOpen: true, order: 1 },
        { id: 'watchlist', type: 'watchlist', collapsible: true, defaultOpen: style.id === 'curator', order: 2 },
        { id: 'providers', type: 'providers', collapsible: true, defaultOpen: false, order: 3 },
        { id: 'history', type: 'history', collapsible: true, defaultOpen: false, order: 4 },
        { id: 'mood', type: 'mood', collapsible: true, defaultOpen: style.id === 'explorer', order: 5 },
      ],
    };
  }

  private generateGridSystem(style: CognitiveStyle): GridSystem {
    const densityMultiplier = style.prefersDensity === 'high' ? 1 : style.prefersDensity === 'low' ? 0.7 : 1;

    return {
      columns: {
        mobile: Math.round(2 * densityMultiplier),
        tablet: Math.round(4 * densityMultiplier),
        desktop: Math.round(6 * densityMultiplier),
        ultrawide: Math.round(8 * densityMultiplier),
      },
      gutter: {
        mobile: 12,
        tablet: 16,
        desktop: 24,
        ultrawide: 32,
      },
      maxWidth: 1520,
      fluid: true,
    };
  }

  private generateComponentSizes(style: CognitiveStyle): ComponentSizeMap {
    const density = style.prefersDensity === 'high' ? 0.85 : style.prefersDensity === 'low' ? 1.15 : 1;

    return {
      poster: {
        width: Math.round(200 * density),
        height: Math.round(300 * density),
        aspectRatio: 2 / 3,
      },
      hero: {
        height: {
          mobile: Math.round(500 * density),
          desktop: Math.round(700 * density),
        },
        aspectRatio: 16 / 9,
      },
      card: {
        padding: Math.round(16 * density),
        borderRadius: 16,
      },
      modal: {
        maxWidth: 600,
        maxHeight: 800,
      },
      tooltip: {
        maxWidth: 320,
      },
    };
  }

  private generateBreakpoints(style: CognitiveStyle): BreakpointMap {
    return {
      mobile: 640,
      tablet: 1024,
      desktop: 1440,
      ultrawide: 1920,
    };
  }

  // ============================================================
  // APPLICATION
  // ============================================================

  private async applyGeneratedTheme(theme: GeneratedTheme): Promise<void> {
    const root = document.documentElement;
    Object.entries(theme.cssVariables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Apply to synesthesia controller
    this.synesthesia.transitionToPalette(theme.colorPalette);

    this.emit('themeApplied', { theme });
  }

  private async applyGeneratedLayout(layout: GeneratedLayout): Promise<void> {
    // Apply layout CSS variables
    const root = document.documentElement;

    // Grid
    root.style.setProperty('--dna-grid-columns-mobile', layout.gridSystem.columns.mobile.toString());
    root.style.setProperty('--dna-grid-columns-tablet', layout.gridSystem.columns.tablet.toString());
    root.style.setProperty('--dna-grid-columns-desktop', layout.gridSystem.columns.desktop.toString());
    root.style.setProperty('--dna-grid-columns-ultrawide', layout.gridSystem.columns.ultrawide.toString());
    root.style.setProperty('--dna-grid-gutter-mobile', `${layout.gridSystem.gutter.mobile}px`);
    root.style.setProperty('--dna-grid-gutter-tablet', `${layout.gridSystem.gutter.tablet}px`);
    root.style.setProperty('--dna-grid-gutter-desktop', `${layout.gridSystem.gutter.desktop}px`);
    root.style.setProperty('--dna-grid-gutter-ultrawide', `${layout.gridSystem.gutter.ultrawide}px`);
    root.style.setProperty('--dna-grid-max-width', `${layout.gridSystem.maxWidth}px`);

    // Component sizes
    root.style.setProperty('--dna-poster-width', `${layout.componentSizes.poster.width}px`);
    root.style.setProperty('--dna-poster-height', `${layout.componentSizes.poster.height}px`);
    root.style.setProperty('--dna-hero-height-mobile', `${layout.componentSizes.hero.height.mobile}px`);
    root.style.setProperty('--dna-hero-height-desktop', `${layout.componentSizes.hero.height.desktop}px`);
    root.style.setProperty('--dna-card-padding', `${layout.componentSizes.card.padding}px`);

    // Navigation
    root.style.setProperty('--dna-nav-type', layout.navigation.type);
    root.style.setProperty('--dna-nav-position', layout.navigation.position);
    root.style.setProperty('--dna-sidebar-width-collapsed', `${layout.sidebar.width.collapsed}px`);
    root.style.setProperty('--dna-sidebar-width-expanded', `${layout.sidebar.width.expanded}px`);

    // Apply to poster system
    this.posterSystem.config.columns = layout.gridSystem.columns.desktop;
    this.posterSystem.config.posterWidth = layout.componentSizes.poster.width;
    this.posterSystem.config.posterHeight = layout.componentSizes.poster.height;
    this.posterSystem.config.gap = layout.gridSystem.gutter.desktop;

    this.emit('layoutApplied', { layout });
  }

  // ============================================================
  // INTERACTION RECORDING
  // ============================================================

  recordInteraction(event: Omit<InteractionEvent, 'id' | 'timestamp'>): void {
    if (!this.dna) return;

    const interaction: InteractionEvent = {
      id: this.generateId(),
      timestamp: Date.now(),
      ...event,
    };

    this.dna.interactionHistory.push(interaction);

    // Trim history
    if (this.dna.interactionHistory.length > this.config.maxHistoryLength) {
      this.dna.interactionHistory = this.dna.interactionHistory.slice(-this.config.maxHistoryLength);
    }

    this.interactionBuffer.push(interaction);
    this.dna.updatedAt = Date.now();

    // Trigger inference if enough interactions
    if (this.dna.interactionHistory.length >= this.config.minInteractionsForPersonalization) {
      this.scheduleInference();
    }

    this.emit('interactionRecorded', { interaction });
  }

  private scheduleInference(): void {
    if (this.inferenceWorker) {
      this.inferenceWorker.postMessage({
        type: 'infer',
        history: this.dna!.interactionHistory.slice(-100),
        tasteVector: Array.from(this.dna!.tasteVector),
        cognitiveStyle: this.dna!.cognitiveStyle.id,
      });
    }
  }

  // ============================================================
  // INFERENCE WORKER
  // ============================================================

  private async initInferenceWorker(): Promise<void> {
    if (typeof Worker === 'undefined') return;

    try {
      // In production, this would be a separate worker file
      // For now, inline the worker logic
      const workerCode = `
        self.onmessage = async (e) => {
          const { type, history, tasteVector, cognitiveStyle } = e.data;
          if (type === 'infer') {
            const result = await inferTaste(history, tasteVector, cognitiveStyle);
            self.postMessage({ type: 'inference', result });
          }
        };

        async function inferTaste(history, tasteVector, cognitiveStyle) {
          // Simplified inference - in production use TF.js
          const genreCounts = {};
          const directorCounts = {};
          const timePatterns = {};

          for (const event of history) {
            if (event.context.metadata?.genres) {
              for (const g of event.context.metadata.genres) {
                genreCounts[g] = (genreCounts[g] || 0) + 1;
              }
            }
            if (event.context.metadata?.director) {
              directorCounts[event.context.metadata.director] = (directorCounts[event.context.metadata.director] || 0) + 1;
            }
            if (event.timestamp) {
              const hour = new Date(event.timestamp).getHours();
              timePatterns[hour] = (timePatterns[hour] || 0) + 1;
            }
          }

          // Update taste vector (simplified)
          const newVector = new Float32Array(tasteVector.length);
          // ... inference logic

          return {
            updatedVector: Array.from(tasteVector), // placeholder
            preferences: {
              favoriteGenres: Object.entries(genreCounts).sort((a,b) => b[1]-a[1]).slice(0,5).map(([g]) => g),
              favoriteDirectors: Object.entries(directorCounts).sort((a,b) => b[1]-a[1]).slice(0,3).map(([d]) => d),
              preferredViewingTimes: Object.entries(timePatterns).sort((a,b) => b[1]-a[1]).slice(0,4).map(([h]) => parseInt(h)),
            },
            cognitiveStyleUpdate: null, // Could suggest style change
          };
        }
      `;

      const blob = new Blob([workerCode], { type: 'application/javascript' });
      this.inferenceWorker = new Worker(URL.createObjectURL(blob));

      this.inferenceWorker.onmessage = (e) => {
        if (e.data.type === 'inference') {
          this.handleInferenceResult(e.data.result);
        }
      };

    } catch (error) {
      console.warn('[DNA] Failed to create inference worker', error);
    }
  }

  private handleInferenceResult(result: any): void {
    if (!this.dna) return;

    // Update taste vector
    if (result.updatedVector) {
      this.dna.tasteVector = new Float32Array(result.updatedVector);
    }

    // Update preferences
    if (result.preferences) {
      this.dna.preferences = { ...this.dna.preferences, ...result.preferences };
    }

    // Regenerate theme if significant change
    if (result.preferences?.favoriteGenres) {
      this.regenerateTheme();
    }

    this.dna.updatedAt = Date.now();
    this.dna.version++;
    this.persistDNA(this.dna);

    this.emit('inferenceComplete', { result });
  }

  private async regenerateTheme(): Promise<void> {
    if (!this.dna) return;

    const newTheme = await this.generateTheme(this.dna.cognitiveStyle);
    this.dna.generatedTheme = newTheme;
    await this.applyGeneratedTheme(newTheme);
    this.persistDNA(this.dna);
  }

  // ============================================================
  // PERSISTENCE
  // ============================================================

  private async persistDNA(dna: UserDNA): Promise<void> {
    try {
      const serializable = {
        ...dna,
        tasteVector: Array.from(dna.tasteVector),
        interactionHistory: dna.interactionHistory.map(e => ({
          ...e,
          timestamp: e.timestamp,
        })),
      };
      localStorage.setItem(this.config.persistenceKey, JSON.stringify(serializable));
    } catch (error) {
      console.warn('[DNA] Failed to persist DNA', error);
    }
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  getDNA(): UserDNA | null {
    return this.dna;
  }

  getCognitiveStyle(): CognitiveStyle | null {
    return this.dna?.cognitiveStyle || null;
  }

  getGeneratedTheme(): GeneratedTheme | null {
    return this.dna?.generatedTheme || null;
  }

  getGeneratedLayout(): GeneratedLayout | null {
    return this.dna?.generatedLayout || null;
  }

  getTasteVector(): Float32Array | null {
    return this.dna?.tasteVector || null;
  }

  updateCognitiveStyle(styleId: string): void {
    if (!this.dna) return;

    const newStyle = this.config.cognitiveStyles.find(s => s.id === styleId);
    if (!newStyle) return;

    this.dna.cognitiveStyle = newStyle;
    this.regenerateTheme();
    this.regenerateLayout();
  }

  private async regenerateLayout(): Promise<void> {
    if (!this.dna) return;

    const newLayout = await this.generateLayout(this.dna.cognitiveStyle);
    this.dna.generatedLayout = newLayout;
    await this.applyGeneratedLayout(newLayout);
    this.persistDNA(this.dna);
  }

  updatePreferences(prefs: Partial<DNAPreferences>): void {
    if (!this.dna) return;
    this.dna.preferences = { ...this.dna.preferences, ...prefs };
    this.persistDNA(this.dna);
  }

  // ============================================================
  // EVENT SYSTEM
  // ============================================================

  on(event: string, callback: Function): () => void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, new Set());
    }
    this.callbacks.get(event)!.add(callback);
    return () => this.callbacks.get(event)!.delete(callback);
  }

  emit(event: string, data: any): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      for (const cb of callbacks) {
        try {
          cb(data);
        } catch (error) {
          console.warn(`[DNA] Callback error for ${event}`, error);
        }
      }
    }
  }

  once(event: string, callback: Function): void {
    const wrapper = (data: any) => {
      callback(data);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  off(event: string, callback: Function): void {
    this.callbacks.get(event)?.delete(callback);
  }

  // ============================================================
  // UTILITIES
  // ============================================================

  private generateId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  private startPeriodicUpdates(): void {
    this.updateInterval = window.setInterval(() => {
      this.persistDNA(this.dna!);
    }, this.config.updateInterval);
  }

  // ============================================================
  // CLEANUP
  // ============================================================

  destroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    if (this.inferenceWorker) {
      this.inferenceWorker.terminate();
    }
    this.callbacks.clear();
    this.isInitialized = false;
  }
}

// ============================================================
// FACTORY
// ============================================================

export function createDNAPersonalizationEngine(
  spatialEngine: SpatialEngine,
  posterSystem: LivingPosterSystem,
  synesthesia: SynesthesiaController,
  config: Partial<DNAConfig> = {}
): DNAPersonalizationEngine {
  return new DNAPersonalizationEngine(spatialEngine, posterSystem, synesthesia, config);
}