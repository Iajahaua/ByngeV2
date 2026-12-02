/**
 * BYNGE v2 — SYNESTHESIA CONTROLLER
 * Multi-sensory film preview: Color + Sound + Haptic + Emotion
 * Bypass rational decision-making — let your body choose
 */

import * as THREE from 'three';

// ============================================================
// TYPES & INTERFACES
// ============================================================

export interface SynesthesiaConfig {
  // Color
  enableColor: boolean;
  colorIntensity: number;
  transitionDuration: number;
  // Audio
  enableAudio: boolean;
  audioContext: AudioContext | null;
  spatialAudio: boolean;
  masterVolume: number;
  // Haptic
  enableHaptic: boolean;
  gamepadIndex: number;
  hapticIntensity: number;
  // Emotion
  enableEmotion: boolean;
  emotionModel: 'transformers' | 'heuristic';
  // Performance
  updateRate: number; // Hz
}

export interface SynesthesiaState {
  isActive: boolean;
  currentFilm: FilmSynesthesiaProfile | null;
  colorPalette: SynesthesiaColorPalette;
  audioPlaying: boolean;
  hapticActive: boolean;
  emotionLabels: EmotionLabel[];
}

export interface FilmSynesthesiaProfile {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  // Color
  dominantColors: THREE.Color[];
  emotionalPalette: SynesthesiaColorPalette;
  colorShifts: ColorShift[];
  // Audio
  leitmotifUrl: string | null;
  leitmotifKey: string | null;
  leitmotifBpm: number;
  spatialPosition: THREE.Vector3;
  // Haptic
  hapticPattern: HapticPattern;
  heartbeatBpm: number;
  // Emotion
  emotionVector: Float32Array; // 28-dim GoEmotions
  emotionLabels: EmotionLabel[];
  essence: string; // 3-word essence
  // Metadata
  genres: string[];
  voteAverage: number;
  year: number;
}

export interface SynesthesiaColorPalette {
  primary: THREE.Color;
  secondary: THREE.Color;
  accent: THREE.Color;
  background: THREE.Color;
  text: THREE.Color;
  // Emotional mapping
  valence: number; // -1 to 1 (negative to positive)
  arousal: number; // 0 to 1 (calm to excited)
  dominance: number; // 0 to 1 (submissive to dominant)
}

export interface ColorShift {
  trigger: 'hover' | 'time' | 'audio' | 'haptic';
  from: THREE.Color;
  to: THREE.Color;
  duration: number;
  easing: string;
}

export interface HapticPattern {
  type: 'heartbeat' | 'rhythm' | 'texture' | 'impact' | 'ambient';
  bpm: number;
  pattern: number[]; // durations in ms
  intensity: number; // 0-1
  duration: number; // ms, 0 = infinite
}

export interface EmotionLabel {
  name: string;
  intensity: number; // 0-1
  category: 'positive' | 'negative' | 'ambiguous' | 'surprise';
}

export interface SpatialAudioConfig {
  position: THREE.Vector3;
  orientation: THREE.Euler;
  distanceModel: 'linear' | 'inverse' | 'exponential';
  rolloffFactor: number;
  maxDistance: number;
  coneInnerAngle: number;
  coneOuterAngle: number;
  coneOuterGain: number;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

const DEFAULT_SYNESTHESIA_CONFIG: SynesthesiaConfig = {
  enableColor: true,
  colorIntensity: 1.0,
  transitionDuration: 800,
  enableAudio: true,
  audioContext: null,
  spatialAudio: true,
  masterVolume: 0.6,
  enableHaptic: true,
  gamepadIndex: 0,
  hapticIntensity: 0.7,
  enableEmotion: true,
  emotionModel: 'heuristic',
  updateRate: 60,
};

// ============================================================
// EMOTION TAXONOMY (GoEmotions 28 categories)
// ============================================================

const EMOTION_CATEGORIES: Record<string, 'positive' | 'negative' | 'ambiguous' | 'surprise'> = {
  admiration: 'positive',
  amusement: 'positive',
  anger: 'negative',
  annoyance: 'negative',
  approval: 'positive',
  caring: 'positive',
  confusion: 'ambiguous',
  curiosity: 'positive',
  desire: 'positive',
  disappointment: 'negative',
  disapproval: 'negative',
  disgust: 'negative',
  embarrassment: 'negative',
  excitement: 'positive',
  fear: 'negative',
  gratitude: 'positive',
  grief: 'negative',
  joy: 'positive',
  love: 'positive',
  nervousness: 'negative',
  optimism: 'positive',
  pride: 'positive',
  realization: 'surprise',
  relief: 'positive',
  remorse: 'negative',
  sadness: 'negative',
  surprise: 'surprise',
  neutral: 'ambiguous',
};

const EMOTION_COLORS: Record<string, THREE.Color> = {
  admiration: new THREE.Color(0xffd700),
  amusement: new THREE.Color(0xffcc00),
  anger: new THREE.Color(0xff3333),
  annoyance: new THREE.Color(0xff6600),
  approval: new THREE.Color(0x00cc66),
  caring: new THREE.Color(0xff66cc),
  confusion: new THREE.Color(0x9966ff),
  curiosity: new THREE.Color(0x00ccff),
  desire: new THREE.Color(0xff3399),
  disappointment: new THREE.Color(0x666699),
  disapproval: new THREE.Color(0x993333),
  disgust: new THREE.Color(0x663300),
  embarrassment: new THREE.Color(0xff9999),
  excitement: new THREE.Color(0xff6600),
  fear: new THREE.Color(0x330066),
  gratitude: new THREE.Color(0x99cc00),
  grief: new THREE.Color(0x333366),
  joy: new THREE.Color(0xffff33),
  love: new THREE.Color(0xff3366),
  nervousness: new THREE.Color(0xffcc99),
  optimism: new THREE.Color(0x66ff66),
  pride: new THREE.Color(0xffaa00),
  realization: new THREE.Color(0x00ffff),
  relief: new THREE.Color(0x66ff99),
  remorse: new THREE.Color(0x993366),
  sadness: new THREE.Color(0x336699),
  surprise: new THREE.Color(0xffccff),
  neutral: new THREE.Color(0x999999),
};

// ============================================================
// GENRE → EMOTION MAPPING
// ============================================================

const GENRE_EMOTION_PROFILES: Record<string, Partial<Record<string, number>>> = {
  Action: { excitement: 0.8, excitement: 0.7, fear: 0.3, surprise: 0.4 },
  Adventure: { excitement: 0.7, curiosity: 0.6, joy: 0.5, optimism: 0.4 },
  Animation: { joy: 0.7, amusement: 0.5, caring: 0.4, surprise: 0.3 },
  Comedy: { amusement: 0.8, joy: 0.7, amusement: 0.6 },
  Crime: { curiosity: 0.6, fear: 0.4, tension: 0.5, realization: 0.4 },
  Documentary: { curiosity: 0.7, realization: 0.5, admiration: 0.3 },
  Drama: { sadness: 0.5, empathy: 0.6, realization: 0.4, grief: 0.3 },
  Family: { joy: 0.6, caring: 0.6, love: 0.5, warmth: 0.4 },
  Fantasy: { wonder: 0.8, curiosity: 0.6, excitement: 0.5, surprise: 0.4 },
  History: { admiration: 0.5, realization: 0.5, sadness: 0.3 },
  Horror: { fear: 0.9, tension: 0.8, surprise: 0.6, disgust: 0.4 },
  Music: { joy: 0.7, excitement: 0.5, love: 0.4, nostalgia: 0.3 },
  Mystery: { curiosity: 0.8, tension: 0.6, surprise: 0.5, realization: 0.4 },
  Romance: { love: 0.9, desire: 0.7, joy: 0.6, longing: 0.5 },
  'Science Fiction': { wonder: 0.7, curiosity: 0.8, realization: 0.5, fear: 0.3 },
  'TV Movie': { comfort: 0.5, nostalgia: 0.4 },
  Thriller: { tension: 0.8, fear: 0.6, surprise: 0.5, excitement: 0.4 },
  War: { grief: 0.6, fear: 0.5, sadness: 0.5, admiration: 0.4 },
  Western: { nostalgia: 0.5, grit: 0.5, freedom: 0.4 },
};

// ============================================================
// SYNESTHESIA CONTROLLER CLASS
// ============================================================

export class SynesthesiaController {
  private config: SynesthesiaConfig;
  private state: SynesthesiaState;
  private audioContext: AudioContext;
  private audioNodes: Map<string, AudioNode> = new Map();
  private leitmotifSource: AudioBufferSourceNode | null = null;
  private leitmotifGain: GainNode | null = null;
  private leitmotifPanner: PannerNode | null = null;
  private hapticGamepad: Gamepad | null = null;
  private hapticInterval: number | null = null;
  private colorTransition: ColorTransition | null = null;
  private emotionAnalyzer: EmotionAnalyzer | null = null;
  private currentProfile: FilmSynesthesiaProfile | null = null;
  private updateInterval: number | null = null;
  private isInitialized: boolean;
  private callbacks: Map<string, Set<Function>> = new Map();
  private currentColorPalette: SynesthesiaColorPalette;

  constructor(config: Partial<SynesthesiaConfig> = {}) {
    this.config = { ...DEFAULT_SYNESTHESIA_CONFIG, ...config };
    this.state = {
      isActive: false,
      currentFilm: null,
      colorPalette: this.getDefaultPalette(),
      audioPlaying: false,
      hapticActive: false,
      emotionLabels: [],
    };
    this.currentColorPalette = this.getDefaultPalette();
    this.isInitialized = false;
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

  async initialize(): Promise<void> {
    // Initialize AudioContext
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.config.audioContext = this.audioContext;

    // Create audio nodes
    this.leitmotifGain = this.audioContext.createGain();
    this.leitmotifGain.gain.value = 0;
    this.leitmotifGain.connect(this.audioContext.destination);

    // Spatial panner
    if (this.config.spatialAudio) {
      this.leitmotifPanner = this.audioContext.createPanner();
      this.leitmotifPanner.panningModel = 'HRTF';
      this.leitmotifPanner.distanceModel = 'exponential';
      this.leitmotifPanner.rolloffFactor = 1;
      this.leitmotifPanner.maxDistance = 100;
      this.leitmotifPanner.coneInnerAngle = 90;
      this.leitmotifPanner.coneOuterAngle = 180;
      this.leitmotifPanner.coneOuterGain = 0.3;
      this.leitmotifGain.connect(this.leitmotifPanner);
      this.leitmotifPanner.connect(this.audioContext.destination);
    }

    // Initialize emotion analyzer
    this.emotionAnalyzer = new EmotionAnalyzer();

    // Setup gamepad haptics
    this.setupGamepadHaptics();

    // Set default palette
    this.currentColorPalette = this.getDefaultPalette();

    this.isInitialized = true;
    this.emit('initialized');
  }

  private setupGamepadHaptics(): void {
    const checkGamepad = () => {
      const gamepads = navigator.getGamepads();
      for (let i = 0; i < gamepads.length; i++) {
        const gp = gamepads[i];
        if (gp && gp.hapticActuators && gp.hapticActuators.length > 0) {
          this.hapticGamepad = gp;
          this.config.gamepadIndex = gp.index;
          break;
        }
      }
    };

    window.addEventListener('gamepadconnected', (e: GamepadEvent) => {
      if (e.gamepad.hapticActuators?.length) {
        this.hapticGamepad = e.gamepad;
        this.config.gamepadIndex = e.gamepad.index;
        this.emit('gamepadConnected', { gamepad: e.gamepad });
      }
    });

    window.addEventListener('gamepaddisconnected', (e: GamepadEvent) => {
      if (this.hapticGamepad?.index === e.gamepad.index) {
        this.hapticGamepad = null;
        this.emit('gamepadDisconnected');
      }
    });

    // Initial check
    checkGamepad();
    // Poll for gamepad
    setInterval(checkGamepad, 1000);
  }

  // ============================================================
  // FILM PROFILE MANAGEMENT
  // ============================================================

  async loadFilmProfile(mediaItem: any): Promise<FilmSynesthesiaProfile> {
    // Generate or fetch synesthesia profile
    const profile = await this.generateSynesthesiaProfile(mediaItem);
    this.currentProfile = profile;
    return profile;
  }

  private async generateSynesthesiaProfile(mediaItem: any): Promise<FilmSynesthesiaProfile> {
    // Extract colors from poster/backdrop
    const dominantColors = await this.extractDominantColors(mediaItem.posterPath);
    const emotionalPalette = this.generateEmotionalPalette(mediaItem.genres, mediaItem.voteAverage);

    // Generate color shifts
    const colorShifts = this.generateColorShifts(dominantColors);

    // Audio leitmotif (would be fetched from soundtrack API)
    const leitmotifData = await this.fetchLeitmotif(mediaItem.id, mediaItem.mediaType);

    // Haptic pattern from genre
    const hapticPattern = this.generateHapticPattern(mediaItem.genres, mediaItem.voteAverage);

    // Emotion analysis
    const emotionVector = await this.analyzeEmotions(mediaItem);
    const emotionLabels = this.vectorToEmotionLabels(emotionVector);

    // Generate essence
    const essence = this.generateEssence(emotionVector, mediaItem.genres);

    // Color palette
    const emotionalPalette = this.generateEmotionalPaletteFromVector(emotionVector);

    return {
      mediaId: mediaItem.id,
      mediaType: mediaItem.mediaType,
      title: mediaItem.title,
      dominantColors: dominantColors.map(c => new THREE.Color(c)),
      emotionalPalette,
      colorShifts: this.generateColorShifts(dominantColors.map(c => new THREE.Color(c))),
      leitmotifUrl: leitmotifData?.url || null,
      leitmotifKey: leitmotifData?.key || null,
      leitmotifBpm: leitmotifData?.bpm || 120,
      spatialPosition: new THREE.Vector3(0, 0, -2),
      hapticPattern: this.generateHapticPattern(mediaItem.genres, mediaItem.voteAverage),
      heartbeatBpm: this.calculateHeartbeatBpm(mediaItem.genres, mediaItem.voteAverage),
      emotionVector: emotionVector,
      emotionLabels: this.vectorToEmotionLabels(emotionVector),
      essence: this.generateEssence(emotionVector, mediaItem.genres),
      genres: mediaItem.genres,
      voteAverage: mediaItem.voteAverage,
      year: parseInt(mediaItem.releaseDate?.slice(0, 4) || '2024'),
    };
  }

  private async extractDominantColors(posterPath: string | null): Promise<string[]> {
    if (!posterPath) return ['#d4a843', '#00d4ff', '#1a1f2e'];

    // In production, use color-thief or similar
    // For now, return genre-based defaults
    return ['#d4a843', '#00d4ff', '#1a1f2e'];
  }

  private generateEmotionalPalette(genres: string[], rating: number): SynesthesiaColorPalette {
    const baseHue = this.getGenreHue(genres);
    const intensity = 0.3 + (rating / 10) * 0.5;

    return {
      primary: new THREE.Color().setHSL(baseHue, 0.6, 0.4 * intensity),
      secondary: new THREE.Color().setHSL((baseHue + 0.15) % 1, 0.5, 0.35 * intensity),
      accent: new THREE.Color().setHSL((baseHue + 0.5) % 1, 0.7, 0.5 * intensity),
      background: new THREE.Color(0x020408),
      text: new THREE Color(0xf0f4fa),
      valence: 0,
      arousal: 0.5,
      dominance: 0.5,
    };
  }

  private generateEmotionalPaletteFromVector(emotionVector: Float32Array): SynesthesiaColorPalette {
    // Map emotion vector to color palette
    let valence = 0, arousal = 0, dominance = 0;

    for (let i = 0; i < emotionVector.length; i++) {
      const emotion = this.indexToEmotion(i);
      const cat = EMOTION_CATEGORIES[emotion];
      const intensity = emotionVector[i];

      if (cat === 'positive') valence += intensity * 0.5;
      else if (cat === 'negative') valence -= intensity * 0.5;
      else valence += intensity * 0.1;

      arousal += intensity * 0.3;
      dominance += intensity * 0.2;
    }

    valence = THREE.MathUtils.clamp(valence, -1, 1);
    arousal = THREE.MathUtils.clamp(arousal, 0, 1);
    dominance = THREE.MathUtils.clamp(dominance, 0, 1);

    // Map to colors
    const hue = (valence + 1) / 2 * 0.6; // 0 to 0.6 (red to blue)
    const sat = 0.4 + arousal * 0.4;
    const light = 0.3 + dominance * 0.3;

    return {
      primary: new THREE.Color().setHSL(hue, sat, light),
      secondary: new THREE.Color().setHSL((hue + 0.15) % 1, sat * 0.8, light * 0.9),
      accent: new THREE.Color().setHSL((hue + 0.5) % 1, 0.7, 0.5),
      background: new THREE.Color(0x020408),
      text: new THREE.Color(0xf0f4fa),
      valence,
      arousal,
      dominance,
    };
  }

  private generateColorShifts(dominantColors: THREE.Color[]): ColorShift[] {
    return dominantColors.map((color, i) => ({
      trigger: i === 0 ? 'hover' : i === 1 ? 'time' : 'audio',
      from: color.clone(),
      to: color.clone().offsetHSL(0.1, 0.2, 0.1),
      duration: 800 + i * 200,
      easing: 'ease-out-cubic',
    }));
  }

  private async fetchLeitmotif(mediaId: number, mediaType: string): Promise<{ url: string; key: string; bpm: number } | null> {
    // In production, fetch from soundtrack API
    // For now, return null
    return null;
  }

  private generateHapticPattern(genres: string[], rating: number): HapticPattern {
    const isAction = genres.some(g => ['Action', 'Thriller', 'Horror', 'Adventure'].includes(g));
    const isDrama = genres.some(g => ['Drama', 'Romance', 'Mystery'].includes(g));

    if (genres.includes('Horror')) {
      return {
        type: 'heartbeat',
        bpm: 120,
        pattern: [100, 300, 100, 800],
        intensity: 0.8,
        duration: 0,
      };
    }

    if (genres.includes('Action') || genres.includes('Thriller')) {
      return {
        type: 'rhythm',
        bpm: 140,
        pattern: [50, 150, 50, 150, 50, 500],
        intensity: 0.7,
        duration: 0,
      };
    }

    if (genres.includes('Drama') || genres.includes('Romance')) {
      return {
        type: 'ambient',
        bpm: 60,
        pattern: [200, 800],
        intensity: 0.3,
        duration: 0,
      };
    }

    return {
      type: 'ambient',
      bpm: 80,
      pattern: [100, 500],
      intensity: 0.4,
      duration: 0,
    };
  }

  private calculateHeartbeatBpm(genres: string[], rating: number): number {
    let bpm = 70; // resting

    if (genres.includes('Action')) bpm += 30;
    if (genres.includes('Thriller')) bpm += 25;
    if (genres.includes('Horror')) bpm += 35;
    if (genres.includes('Adventure')) bpm += 15;
    if (genres.includes('Romance')) bpm += 10;
    if (genres.includes('Drama')) bpm += 5;

    // Rating influence
    bpm += (rating - 5) * 2;

    return THREE.MathUtils.clamp(bpm, 50, 180);
  }

  private async analyzeEmotions(mediaItem: any): Promise<Float32Array> {
    if (this.emotionAnalyzer) {
      return this.emotionAnalyzer.analyze(mediaItem);
    }

    // Heuristic fallback
    return this.heuristicEmotionVector(mediaItem.genres, mediaItem.voteAverage);
  }

  private heuristicEmotionVector(genres: string[], rating: number): Float32Array {
    const vector = new Float32Array(28);

    for (const genre of genres) {
      const profile = GENRE_EMOTION_PROFILES[genre];
      if (profile) {
        for (const [emotion, weight] of Object.entries(profile)) {
          const idx = this.emotionToIndex(emotion);
          if (idx >= 0) {
            vector[idx] = Math.max(vector[idx], weight * (rating / 10));
          }
        }
      }
    }

    // Normalize
    const sum = vector.reduce((a, b) => a + b, 0);
    if (sum > 0) {
      for (let i = 0; i < vector.length; i++) {
        vector[i] /= sum;
      }
    }

    return vector;
  }

  private vectorToEmotionLabels(vector: Float32Array): EmotionLabel[] {
    const labels: EmotionLabel[] = [];

    for (let i = 0; i < vector.length; i++) {
      if (vector[i] > 0.05) {
        const emotion = this.indexToEmotion(i);
        labels.push({
          name: emotion,
          intensity: vector[i],
          category: EMOTION_CATEGORIES[emotion] || 'ambiguous',
        });
      }
    }

    return labels.sort((a, b) => b.intensity - a.intensity).slice(0, 5);
  }

  private generateEssence(vector: Float32Array, genres: string[]): string {
    const topEmotions = this.vectorToEmotionLabels(vector)
      .slice(0, 3)
      .map(e => e.name);

    const essenceMap: Record<string, string> = {
      admiration: 'Inspiring',
      amusement: 'Delightful',
      anger: 'Intense',
      excitement: 'Thrilling',
      fear: 'Haunting',
      joy: 'Uplifting',
      love: 'Tender',
      sadness: 'Poignant',
      wonder: 'Mesmerizing',
      curiosity: 'Enigmatic',
      tension: 'Gripping',
      grief: 'Devastating',
      desire: 'Seductive',
      nostalgia: 'Timeless',
      realization: 'Revelatory',
    };

    const essenceWords = topEmotions.map(e => essenceMap[e] || e.charAt(0).toUpperCase() + e.slice(1));
    return essenceWords.join(' · ');
  }

  // ============================================================
  // ACTIVATION
  // ============================================================

  activate(profile: FilmSynesthesiaProfile): void {
    this.currentProfile = profile;
    this.state.isActive = true;
    this.state.currentFilm = profile;

    // Apply color palette
    this.transitionToPalette(profile.emotionalPalette);

    // Start audio
    this.startAudio(profile);

    // Start haptics
    this.startHaptics(profile.hapticPattern);

    // Update emotion labels
    this.state.emotionLabels = profile.emotionLabels;

    this.state.currentFilm = profile;
    this.emit('activated', { profile });
  }

  deactivate(): void {
    this.stopAudio();
    this.stopHaptics();
    this.transitionToPalette(this.getDefaultPalette());

    this.state.isActive = false;
    this.state.currentFilm = null;
    this.state.emotionLabels = [];
    this.currentProfile = null;

    this.emit('deactivated');
  }

  // ============================================================
  // COLOR SYSTEM
  // ============================================================

  private getDefaultPalette(): SynesthesiaColorPalette {
    return {
      primary: new THREE.Color(0x0d1118),
      secondary: new THREE.Color(0x141e30),
      accent: new THREE.Color(0xd4a843),
      background: new THREE.Color(0x020408),
      text: new THREE.Color(0xf0f4fa),
      valence: 0,
      arousal: 0,
      dominance: 0,
    };
  }

  private getGenreHue(genres: string[]): number {
    const hueMap: Record<string, number> = {
      Action: 0.02, // red
      Adventure: 0.08, // orange
      Animation: 0.15, // yellow
      Comedy: 0.2, // yellow-green
      Crime: 0.85, // purple
      Documentary: 0.55, // cyan
      Drama: 0.95, // magenta
      Family: 0.3, // green
      Fantasy: 0.8, // purple
      History: 0.1, // orange-brown
      Horror: 0.0, // red
      Music: 0.9, // pink
      Mystery: 0.75, // blue-purple
      Romance: 0.92, // pink-red
      'Science Fiction': 0.55, // cyan
      Thriller: 0.0, // red
      War: 0.05, // dark red
      Western: 0.08, // orange
    };

    let hue = 0.5; // default cyan
    let count = 0;

    for (const genre of this.currentProfile?.genres || []) {
      const h = GENRE_HUES[genre];
      if (h !== undefined) {
        hue += h;
        count++;
      }
    }

    return count > 0 ? hue / count : 0.5;
  }

  private transitionToPalette(target: SynesthesiaColorPalette): void {
    if (this.colorTransition) {
      this.colorTransition.cancel();
    }

    this.colorTransition = new ColorTransition(
      this.currentColorPalette,
      target,
      this.config.transitionDuration,
      (palette) => {
        this.currentColorPalette = palette;
        this.applyPaletteToCSS(palette);
      }
    );
    this.colorTransition.start();
  }

  private applyPaletteToCSS(palette: SynesthesiaColorPalette): void {
    const root = document.documentElement;
    root.style.setProperty('--syn-primary', `#${palette.primary.getHexString()}`);
    root.style.setProperty('--syn-secondary', `#${palette.secondary.getHexString()}`);
    root.style.setProperty('--syn-accent', `#${palette.accent.getHexString()}`);
    root.style.setProperty('--syn-background', `#${palette.background.getHexString()}`);
    root.style.setProperty('--syn-text', `#${palette.text.getHexString()}`);

    // Update data attributes for intensity
    document.documentElement.dataset.synValence = palette.valence.toFixed(2);
    document.documentElement.dataset.synArousal = palette.arousal.toFixed(2);
    document.documentElement.dataset.synDominance = palette.dominance.toFixed(2);
  }

  // ============================================================
  // AUDIO SYSTEM
  // ============================================================

  private startAudio(profile: FilmSynesthesiaProfile): void {
    if (!this.config.enableAudio || !this.audioContext) return;

    // Resume audio context if suspended
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    // Load leitmotif if available
    if (profile.leitmotifUrl) {
      this.loadAndPlayLeitmotif(profile);
    } else {
      // Generate procedural ambient
      this.startProceduralAmbient(profile);
    }

    this.state.audioPlaying = true;
  }

  private async loadAndPlayLeitmotif(profile: FilmSynesthesiaProfile): Promise<void> {
    if (!profile.leitmotifUrl) return;

    try {
      const response = await fetch(profile.leitmotifUrl);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);

      this.leitmotifSource = this.audioContext!.createBufferSource();
      this.leitmotifSource.buffer = audioBuffer;
      this.leitmotifSource.loop = true;

      // Set playback rate based on key
      if (profile.leitmotifKey && profile.leitmotifBpm) {
        this.leitmotifSource.playbackRate.value = this.calculatePlaybackRate(profile.leitmotifKey, profile.leitmotifBpm);
      }

      // Connect
      this.leitmotifSource.connect(this.leitmotifGain!);

      // Spatial positioning
      if (this.leitmotifPanner) {
        this.leitmotifPanner.positionX.setValueAtTime(profile.spatialPosition.x, this.audioContext!.currentTime);
        this.leitmotifPanner.positionY.setValueAtTime(profile.spatialPosition.y, this.audioContext!.currentTime);
        this.leitmotifPanner.positionZ.setValueAtTime(profile.spatialPosition.z, this.audioContext!.currentTime);
      }

      // Fade in
      this.leitmotifGain!.gain.setValueAtTime(0, this.audioContext!.currentTime);
      this.leitmotifGain!.gain.linearRampToValueAtTime(this.config.masterVolume * 0.5, this.audioContext!.currentTime + 2);

      this.leitmotifSource.start();
      this.state.audioPlaying = true;
    } catch (error) {
      console.warn('[Synesthesia] Failed to load leitmotif', error);
      this.startProceduralAmbient(this.currentProfile!);
    }
  }

  private startProceduralAmbient(profile: FilmSynesthesiaProfile): void {
    // Generate procedural ambient using Web Audio API
    const oscillator = this.audioContext!.createOscillator();
    const gain = this.audioContext!.createGain();
    const filter = this.audioContext!.createBiquadFilter();

    oscillator.type = 'sine';
    oscillator.frequency.value = this.getGenreFrequency(profile.genres);

    filter.type = 'lowpass';
    filter.frequency.value = 800;
    filter.Q.value = 2;

    gain.gain.value = 0;

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(this.leitmotifGain!);

    // Fade in
    gain.gain.setValueAtTime(0, this.audioContext!.currentTime);
    gain.gain.linearRampToValueAtTime(this.config.masterVolume * 0.15, this.audioContext!.currentTime + 3);

    oscillator.start();
    this.state.audioPlaying = true;

    // Store for cleanup
    this.audioNodes.set('ambient-osc', oscillator);
    this.audioNodes.set('ambient-gain', gain);
    this.audioNodes.set('ambient-filter', filter);
  }

  private stopAudio(): void {
    // Stop leitmotif
    if (this.leitmotifSource) {
      this.leitmotifGain!.gain.cancelScheduledValues(this.audioContext!.currentTime);
      this.leitmotifGain!.gain.linearRampToValueAtTime(0, this.audioContext!.currentTime + 1);
      setTimeout(() => {
        this.leitmotifSource!.stop();
        this.leitmotifSource!.disconnect();
        this.leitmotifSource = null;
      }, 1000);
    }

    // Stop ambient
    for (const [name, node] of this.audioNodes) {
      if (node instanceof AudioScheduledSourceNode) {
        node.stop();
      }
      node.disconnect();
    }
    this.audioNodes.clear();

    this.state.audioPlaying = false;
  }

  private calculatePlaybackRate(key: string, bpm: number): number {
    // Simplified - would use actual key detection
    return 1.0;
  }

  private getGenreFrequency(genres: string[]): number {
    const freqMap: Record<string, number> = {
      Horror: 55, // Low A
      Thriller: 82, // Low E
      Action: 110, // A2
      Adventure: 147, // D3
      Drama: 196, // G3
      Romance: 262, // C4
      Fantasy: 330, // E4
      SciFi: 440, // A4
      Comedy: 523, // C5
    };

    for (const genre of this.currentProfile?.genres || []) {
      if (freqMap[genre]) return freqMap[genre];
    }
    return 110; // Default A2
  }

  // ============================================================
  // HAPTIC SYSTEM
  // ============================================================

  private startHaptics(pattern: HapticPattern): void {
    if (!this.config.enableHaptic || !this.hapticGamepad) return;

    this.state.hapticActive = true;

    if (pattern.type === 'heartbeat') {
      this.startHeartbeatHaptics(pattern);
    } else if (pattern.type === 'rhythm') {
      this.startRhythmHaptics(pattern);
    } else {
      this.startAmbientHaptics(pattern);
    }
  }

  private startHeartbeatHaptics(pattern: HapticPattern): void {
    const playBeat = () => {
      if (!this.state.hapticActive) return;

      const actuator = this.hapticGamepad!.hapticActuators[0];
      if (actuator) {
        actuator.pulse(pattern.intensity, pattern.pattern[0]).catch(() => {});
      }

      // Schedule next beat
      const interval = 60000 / pattern.bpm;
      this.hapticInterval = window.setTimeout(playBeat, interval);
    };

    playBeat();
  }

  private startRhythmHaptics(pattern: HapticPattern): void {
    let patternIndex = 0;

    const playPattern = () => {
      if (!this.state.hapticActive) return;

      const actuator = this.hapticGamepad!.hapticActuators[0];
      if (actuator) {
        actuator.pulse(pattern.intensity, pattern.pattern[patternIndex]).catch(() => {});
      }

      patternIndex = (patternIndex + 1) % pattern.pattern.length;

      const interval = 60000 / pattern.bpm;
      this.hapticInterval = window.setTimeout(playPattern, pattern.pattern[patternIndex] + interval);
    };

    playPattern();
  }

  private startAmbientHaptics(pattern: HapticPattern): void {
    const playAmbient = () => {
      if (!this.state.hapticActive) return;

      const actuator = this.hapticGamepad!.hapticActuators[0];
      if (actuator) {
        actuator.pulse(pattern.intensity * 0.3, pattern.pattern[0]).catch(() => {});
      }

      const interval = 60000 / pattern.bpm;
      this.hapticInterval = window.setTimeout(playAmbient, interval);
    };

    playAmbient();
  }

  private stopHaptics(): void {
    this.state.hapticActive = false;
    if (this.hapticInterval) {
      clearTimeout(this.hapticInterval);
      this.hapticInterval = null;
    }
  }

  // ============================================================
  // EMOTION DISPLAY
  // ============================================================

  getEmotionLabels(): EmotionLabel[] {
    return this.state.emotionLabels;
  }

  getEssence(): string {
    return this.currentProfile?.essence || '';
  }

  getCurrentPalette(): SynesthesiaColorPalette {
    return this.currentColorPalette;
  }

  // ============================================================
  // UTILITIES
  // ============================================================

  private getGenreHue(genres: string[]): number {
    const hueMap: Record<string, number> = {
      Action: 0.02,
      Adventure: 0.08,
      Animation: 0.15,
      Comedy: 0.2,
      Crime: 0.85,
      Documentary: 0.55,
      Drama: 0.95,
      Family: 0.3,
      Fantasy: 0.8,
      History: 0.1,
      Horror: 0.0,
      Music: 0.9,
      Mystery: 0.75,
      Romance: 0.92,
      'Science Fiction': 0.55,
      Thriller: 0.0,
      War: 0.05,
      Western: 0.08,
    };

    let hue = 0.5;
    let count = 0;

    for (const genre of this.currentProfile?.genres || []) {
      const h = GENRE_HUES[genre];
      if (h !== undefined) {
        hue += h;
        count++;
      }
    }

    return count > 0 ? hue / count : 0.5;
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
          console.warn(`[Synesthesia] Callback error for ${event}`, error);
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
  // CLEANUP
  // ============================================================

  destroy(): void {
    this.deactivate();

    if (this.audioContext) {
      this.audioContext.close();
    }

    if (this.hapticInterval) {
      clearTimeout(this.hapticInterval);
    }

    this.callbacks.clear();
    this.isInitialized = false;
  }
}

// ============================================================
// COLOR TRANSITION HELPER
// ============================================================

class ColorTransition {
  private from: SynesthesiaColorPalette;
  private to: SynesthesiaColorPalette;
  private duration: number;
  private onUpdate: (palette: SynesthesiaColorPalette) => void;
  private startTime: number = 0;
  private animationId: number | null = null;
  private cancelled = false;

  constructor(
    from: SynesthesiaColorPalette,
    to: SynesthesiaColorPalette,
    duration: number,
    onUpdate: (palette: SynesthesiaColorPalette) => void
  ) {
    this.from = from;
    this.to = to;
    this.duration = duration;
    this.onUpdate = onUpdate;
  }

  start(): void {
    this.startTime = performance.now();
    this.animate();
  }

  private animate(): void {
    if (this.cancelled) return;

    const elapsed = performance.now() - this.startTime;
    const progress = Math.min(elapsed / this.duration, 1);
    const eased = this.easeOutCubic(progress);

    const palette = this.lerpPalette(this.from, this.to, eased);
    this.onUpdate(palette);

    if (progress < 1) {
      requestAnimationFrame(() => this.animate());
    }
  }

  cancel(): void {
    this.cancelled = true;
  }

  private lerpPalette(from: SynesthesiaColorPalette, to: SynesthesiaColorPalette, t: number): SynesthesiaColorPalette {
    return {
      primary: from.primary.clone().lerp(to.primary, t),
      secondary: from.secondary.clone().lerp(to.secondary, t),
      accent: from.accent.clone().lerp(to.accent, t),
      background: from.background.clone().lerp(to.background, t),
      text: from.text.clone().lerp(to.text, t),
      valence: THREE.MathUtils.lerp(from.valence, to.valence, t),
      arousal: THREE.MathUtils.lerp(from.arousal, to.arousal, t),
      dominance: THREE.MathUtils.lerp(from.dominance, to.dominance, t),
    };
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}

// ============================================================
// EMOTION ANALYZER (Heuristic fallback)
// ============================================================

class EmotionAnalyzer {
  async analyze(mediaItem: any): Promise<Float32Array> {
    // In production, use Transformers.js with GoEmotions model
    // For now, return heuristic
    return this.heuristicVector(mediaItem.genres, mediaItem.voteAverage);
  }

  private heuristicVector(genres: string[], rating: number): Float32Array {
    const vector = new Float32Array(28);

    for (const genre of genres) {
      const profile = GENRE_EMOTION_PROFILES[genre];
      if (profile) {
        for (const [emotion, weight] of Object.entries(profile)) {
          const idx = this.emotionToIndex(emotion);
          if (idx >= 0) {
            vector[idx] = Math.max(vector[idx], weight * (rating / 10));
          }
        }
      }
    }

    // Add some base emotions
    vector[this.emotionToIndex('curiosity')] = Math.max(vector[this.emotionToIndex('curiosity')], 0.3);
    vector[this.emotionToIndex('realization')] = Math.max(vector[this.emotionToIndex('realization')], 0.2);

    // Normalize
    const sum = vector.reduce((a, b) => a + b, 0);
    if (sum > 0) {
      for (let i = 0; i < vector.length; i++) {
        vector[i] /= sum;
      }
    }

    return vector;
  }

  private emotionToIndex(emotion: string): number {
    const emotions = [
      'admiration', 'amusement', 'anger', 'annoyance', 'approval',
      'caring', 'confusion', 'curiosity', 'desire', 'disappointment',
      'disapproval', 'disgust', 'embarrassment', 'excitement', 'fear',
      'gratitude', 'grief', 'joy', 'love', 'nervousness', 'optimism',
      'pride', 'realization', 'relief', 'remorse', 'sadness', 'surprise', 'neutral'
    ];
    return emotions.indexOf(emotion);
  }

  private indexToEmotion(index: number): string {
    const emotions = [
      'admiration', 'amusement', 'anger', 'annoyance', 'approval',
      'caring', 'confusion', 'curiosity', 'desire', 'disappointment',
      'disapproval', 'disgust', 'embarrassment', 'excitement', 'fear',
      'gratitude', 'grief', 'joy', 'love', 'nervousness', 'optimism',
      'pride', 'realization', 'relief', 'remorse', 'sadness', 'surprise', 'neutral'
    ];
    return emotions[index] || 'neutral';
  }
}

// ============================================================
// GENRE HUES
// ============================================================

const GENRE_HUES: Record<string, number> = {
  Action: 0.02,
  Adventure: 0.08,
  Animation: 0.15,
  Comedy: 0.2,
  Crime: 0.85,
  Documentary: 0.55,
  Drama: 0.95,
  Family: 0.3,
  Fantasy: 0.8,
  History: 0.1,
  Horror: 0.0,
  Music: 0.9,
  Mystery: 0.75,
  Romance: 0.92,
  'Science Fiction': 0.55,
  Thriller: 0.0,
  War: 0.05,
  Western: 0.08,
};

// ============================================================
// FACTORY
// ============================================================

export function createSynesthesiaController(config: Partial<SynesthesiaConfig> = {}): SynesthesiaController {
  return new SynesthesiaController(config);
}