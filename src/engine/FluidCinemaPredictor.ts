/**
 * BYNGE v2 — FLUID CINEMA PREDICTOR
 * ML-driven intent prediction from micro-gestures
 * Pre-renders next state before user acts — zero perceived latency
 */

import * as tf from '@tensorflow/tfjs';
// Using Transformers.js style API for on-device inference

// ============================================================
// TYPES & INTERFACES
// ============================================================

export interface MicroGesture {
  type: 'hover' | 'scroll' | 'cursor' | 'eye' | 'gesture' | 'keyboard';
  timestamp: number;
  data: Record<string, unknown>;
  duration?: number;
  intensity?: number;
}

export interface IntentPrediction {
  intent: UserIntent;
  confidence: number;
  nextState: PredictedState;
  preloadAssets: string[];
  reasoning: string;
}

export type UserIntent =
  | 'explore_similar'
  | 'watch_trailer'
  | 'read_details'
  | 'save_to_list'
  | 'ask_skye'
  | 'browse_genre'
  | 'search_specific'
  | 'mood_shift'
  | 'temporal_travel'
  | 'spatial_explore'
  | 'idle';

export interface PredictedState {
  view: string;
  component: string;
  props: Record<string, unknown>;
  transition: TransitionConfig;
}

export interface TransitionConfig {
  type: 'morph' | 'slide' | 'fade' | 'zoom' | 'spatial' | 'temporal';
  duration: number;
  easing: string;
  direction?: 'forward' | 'backward' | 'up' | 'down' | 'left' | 'right';
}

export interface UserProfile {
  id: string;
  tasteVector: Float32Array;
  viewingPatterns: ViewingPattern[];
  microGestures: MicroGesture[];
  preferences: UserPreferences;
  lastUpdated: number;
}

export interface ViewingPattern {
  timeOfDay: number; // 0-23
  dayOfWeek: number; // 0-6
  genre: string;
  duration: number;
  completionRate: number;
  mood?: string;
}

export interface UserPreferences {
  preferredGenres: string[];
  preferredDirectors: string[];
  preferredActors: string[];
  moodPreferences: string[];
  viewingTimes: number[];
  bingeThreshold: number; // episodes in a row
  reWatchRate: number;
  trailerWatchRate: number;
  reviewReadRate: number;
}

export interface PredictionContext {
  currentView: string;
  hoveredElement?: string;
  scrollPosition: { x: number; y: number };
  scrollVelocity: { x: number; y: number };
  cursorPosition: { x: number; y: number };
  cursorVelocity: { x: number; y: number };
  timeOnView: number;
  recentGestures: MicroGesture[];
  eyeGaze?: { x: number; y: number; confidence: number };
  keyboardState: Set<string>;
  viewportSize: { width: number; height: number };
  timeOfDay: number;
  dayOfWeek: number;
}

// ============================================================
// INTENT CLASSIFIER (Lightweight Neural Network)
// ============================================================

class IntentClassifier {
  private model: tf.LayersModel | null = null;
  private isLoaded = false;
  private inputShape = 128; // Feature vector size
  private intents: UserIntent[] = [
    'explore_similar',
    'watch_trailer',
    'read_details',
    'save_to_list',
    'ask_skye',
    'browse_genre',
    'search_specific',
    'mood_shift',
    'temporal_travel',
    'spatial_explore',
    'idle',
  ];

  async load(): Promise<void> {
    if (this.isLoaded) return;

    try {
      // In production, load from IndexedDB or CDN
      // For now, create a lightweight model
      this.model = this.createModel();
      await this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy'],
      });
      this.isLoaded = true;
      console.log('[FluidCinema] Intent classifier loaded');
    } catch (error) {
      console.warn('[FluidCinema] Failed to load TF.js, using heuristic fallback', error);
      this.isLoaded = false;
    }
  }

  private createModel(): tf.LayersModel {
    const input = tf.input({ shape: [this.inputShape] });

    let x = tf.layers.dense({ units: 128, activation: 'relu', name: 'dense_1' }).apply(input);
    x = tf.layers.dropout({ rate: 0.3 }).apply(x);
    x = tf.layers.dense({ units: 64, activation: 'relu', name: 'dense_2' }).apply(x);
    x = tf.layers.dropout({ rate: 0.2 }).apply(x);
    x = tf.layers.dense({ units: 32, activation: 'relu', name: 'dense_3' }).apply(x);

    const output = tf.layers.dense({
      units: 11, // Number of intents
      activation: 'softmax',
      name: 'intent_output',
    }).apply(x);

    return tf.model({ inputs: input, outputs: output });
  }

  async predict(features: Float32Array): Promise<IntentPrediction | null> {
    if (!this.isLoaded || !this.model) {
      return this.heuristicFallback(features);
    }

    try {
      const tensor = tf.tensor2d([Array.from(features)], [1, this.inputShape]);
      const prediction = this.model.predict(tensor) as tf.Tensor;
      const probabilities = await prediction.data();
      tensor.dispose();

      const maxIdx = probabilities.indexOf(Math.max(...probabilities));
      const intent = this.intents[maxIdx];
      const confidence = probabilities[maxIdx];

      return {
        intent,
        confidence,
        nextState: this.generatePredictedState(intent, confidence),
        preloadAssets: this.getPreloadAssets(intent),
        reasoning: `ML confidence: ${(confidence * 100).toFixed(1)}%`,
      };
    } catch (error) {
      console.warn('[FluidCinema] Prediction failed, using fallback', error);
      return this.heuristicFallback(features);
    }
  }

  private heuristicFallback(features: Float32Array): IntentPrediction {
    // Extract key features from raw vector
    const hoverDuration = features[0] || 0;
    const scrollVelocity = features[1] || 0;
    const cursorVelocity = features[2] || 0;
    const timeOnView = features[3] || 0;
    const cursorX = features[4] || 0.5;
    const cursorY = features[5] || 0.5;

    // Heuristic rules
    if (hoverDuration > 800) {
      return {
        intent: 'explore_similar',
        confidence: 0.85,
        nextState: { view: 'similar', component: 'ContentStrip', props: {}, transition: { type: 'morph', duration: 300, easing: 'ease-out-cubic' } },
        preloadAssets: ['similar_poster_1', 'similar_poster_2'],
        reasoning: 'Long hover indicates exploration intent',
      };
    }

    if (hoverDuration > 300 && cursorY < 0.3) {
      return {
        intent: 'watch_trailer',
        confidence: 0.8,
        nextState: { view: 'trailer', component: 'CinematicHero', props: { autoPlay: true }, transition: { type: 'zoom', duration: 400, easing: 'ease-out-cubic' } },
        preloadAssets: ['trailer_mp4', 'trailer_poster'],
        reasoning: 'Hover near top area (trailer zone)',
      };
    }

    if (scrollVelocity > 500) {
      return {
        intent: 'browse_genre',
        confidence: 0.75,
        nextState: { view: 'genre', component: 'ContentStrip', props: { type: 'grid' }, transition: { type: 'slide', duration: 200, easing: 'ease-out-cubic' } },
        preloadAssets: ['genre_poster_batch'],
        reasoning: 'Fast scrolling indicates browsing',
      };
    }

    if (timeOnView > 10000 && cursorVelocity < 50) {
      return {
        intent: 'read_details',
        confidence: 0.7,
        nextState: { view: 'details', component: 'DetailsModal', props: {}, transition: { type: 'morph', duration: 350, easing: 'ease-out-cubic' } },
        preloadAssets: ['details_cast', 'details_crew', 'details_videos'],
        reasoning: 'Long dwell with low cursor activity',
      };
    }

    return {
      intent: 'idle',
      confidence: 0.5,
      nextState: { view: 'current', component: '', props: {}, transition: { type: 'fade', duration: 0, easing: 'linear' } },
      preloadAssets: [],
      reasoning: 'No strong signals',
    };
  }

  private generatePredictedState(intent: UserIntent, confidence: number): PredictedState {
    const baseTransition = { type: 'morph' as const, duration: 300, easing: 'ease-out-cubic' };

    const states: Record<UserIntent, PredictedState> = {
      explore_similar: {
        view: 'similar',
        component: 'ContentStrip',
        props: { type: 'grid', title: 'Similar Titles' },
        transition: { ...baseTransition, type: 'morph' },
      },
      watch_trailer: {
        view: 'trailer',
        component: 'CinematicHero',
        props: { autoPlay: true, cinematicMode: true },
        transition: { ...baseTransition, type: 'zoom' },
      },
      read_details: {
        view: 'details',
        component: 'DetailsModal',
        props: {},
        transition: { ...baseTransition, type: 'morph', duration: 350 },
      },
      save_to_list: {
        view: 'list',
        component: 'ToastCinematic',
        props: { tone: 'success', text: 'Saved to My List' },
        transition: { ...baseTransition, type: 'fade', duration: 100 },
      },
      ask_skye: {
        view: 'skye',
        component: 'SkyeDrawer',
        props: { initialPrompt: 'Tell me more about this film' },
        transition: { ...baseTransition, type: 'slide', duration: 300, direction: 'right' },
      },
      browse_genre: {
        view: 'genre',
        component: 'ContentStrip',
        props: { type: 'grid' },
        transition: { ...baseTransition, type: 'slide' },
      },
      search_specific: {
        view: 'search',
        component: 'GlassSearch',
        props: { mode: 'overlay' },
        transition: { ...baseTransition, type: 'fade', duration: 200 },
      },
      mood_shift: {
        view: 'mood',
        component: 'SkyeHomeCurator',
        props: { mood: 'auto' },
        transition: { ...baseTransition, type: 'morph' },
      },
      temporal_travel: {
        view: 'timeline',
        component: 'TemporalNavigation',
        props: {},
        transition: { ...baseTransition, type: 'temporal' },
      },
      spatial_explore: {
        view: 'spatial',
        component: 'SpatialCanvas',
        props: { mode: 'galaxy' },
        transition: { ...baseTransition, type: 'spatial' },
      },
      idle: {
        view: 'current',
        component: '',
        props: {},
        transition: { type: 'fade', duration: 0, easing: 'linear' },
      },
    };

    return states[intent] || states.idle;
  }

  private getPreloadAssets(intent: UserIntent): string[] {
    const assets: Record<UserIntent, string[]> = {
      explore_similar: ['similar_poster_1', 'similar_poster_2', 'similar_poster_3', 'similar_metadata'],
      watch_trailer: ['trailer_mp4', 'trailer_poster', 'trailer_subtitles'],
      read_details: ['details_cast', 'details_crew', 'details_videos', 'details_recommendations', 'details_similar'],
      save_to_list: [],
      ask_skye: ['skye_avatar', 'skye_voice_model'],
      browse_genre: ['genre_poster_batch_1', 'genre_poster_batch_2', 'genre_metadata'],
      search_specific: ['search_index', 'search_suggestions'],
      mood_shift: ['mood_palette', 'mood_recommendations'],
      temporal_travel: ['timeline_data', 'year_metadata'],
      spatial_explore: ['spatial_galaxy_model', 'constellation_data'],
      idle: [],
    };

    return assets[intent] || [];
  }
}

// ============================================================
// FEATURE EXTRACTOR
// ============================================================

export class FeatureExtractor {
  private gestureBuffer: MicroGesture[] = [];
  private maxBufferSize = 50;
  private lastCursorPos = { x: 0, y: 0 };
  private lastCursorTime = 0;
  private hoverStartTime: Map<string, number> = new Map();
  private scrollVelocity = { x: 0, y: 0 };
  private lastScrollPos = { x: 0, y: 0 };
  private lastScrollTime = 0;
  private viewStartTime = Date.now();

  recordGesture(gesture: MicroGesture): void {
    this.gestureBuffer.push(gesture);
    if (this.gestureBuffer.length > this.maxBufferSize) {
      this.gestureBuffer.shift();
    }
  }

  recordCursorMove(x: number, y: number): void {
    const now = Date.now();
    const dt = now - this.lastCursorTime;

    if (dt > 0) {
      const vx = (x - this.lastCursorPos.x) / dt * 1000; // px/s
      const vy = (y - this.lastCursorPos.y) / dt * 1000;
      // Exponential moving average
      this.cursorVelocity.x = this.cursorVelocity.x * 0.8 + vx * 0.2;
      this.cursorVelocity.y = this.cursorVelocity.y * 0.8 + vy * 0.2;
    }

    this.lastCursorPos = { x, y };
    this.lastCursorTime = now;
  }

  recordScroll(x: number, y: number): void {
    const now = Date.now();
    const dt = now - this.lastScrollTime;

    if (dt > 0) {
      const vx = (x - this.lastScrollPos.x) / dt * 1000;
      const vy = (y - this.lastScrollPos.y) / dt * 1000;
      this.scrollVelocity.x = this.scrollVelocity.x * 0.7 + vx * 0.3;
      this.scrollVelocity.y = this.scrollVelocity.y * 0.7 + vy * 0.3;
    }

    this.lastScrollPos = { x, y };
    this.lastScrollTime = now;
  }

  recordHoverStart(elementId: string): void {
    this.hoverStartTime.set(elementId, Date.now());
  }

  recordHoverEnd(elementId: string): number {
    const start = this.hoverStartTime.get(elementId);
    if (start) {
      const duration = Date.now() - start;
      this.hoverStartTime.delete(elementId);
      return duration;
    }
    return 0;
  }

  extractFeatures(context: PredictionContext): Float32Array {
    const features = new Float32Array(128);

    // 0-3: Hover metrics
    const hoverDurations = Array.from(this.hoverStartTime.values())
      .map(start => Date.now() - start);
    features[0] = hoverDurations.length > 0 ? Math.max(...hoverDurations) : 0;
    features[1] = hoverDurations.length > 0 ? hoverDurations.reduce((a, b) => a + b, 0) / hoverDurations.length : 0;
    features[2] = this.hoverStartTime.size;
    features[3] = hoverDurations.length > 0 ? Math.min(...hoverDurations) : 0;

    // 4-7: Scroll metrics
    features[4] = Math.abs(context.scrollVelocity.x);
    features[5] = Math.abs(context.scrollVelocity.y);
    features[6] = Math.sqrt(features[4] ** 2 + features[5] ** 2);
    features[7] = context.scrollPosition.y / Math.max(1, document.body.scrollHeight - window.innerHeight);

    // 8-11: Cursor metrics
    features[8] = Math.abs(context.cursorVelocity.x);
    features[9] = Math.abs(context.cursorVelocity.y);
    features[10] = Math.sqrt(features[8] ** 2 + features[9] ** 2);
    features[11] = context.cursorPosition.x / context.viewportSize.width;

    // 12-15: Time metrics
    features[12] = (Date.now() - context.timeOnView) / 1000;
    features[13] = context.timeOfDay / 24;
    features[14] = context.dayOfWeek / 7;
    features[14] = context.recentGestures.length / 10;

    // 16-23: Gesture history (last 8 gestures encoded)
    const recentGestures = context.recentGestures.slice(-8);
    for (let i = 0; i < 8; i++) {
      const g = recentGestures[i];
      if (g) {
        features[16 + i] = this.encodeGestureType(g.type);
        features[24 + i] = g.intensity || 0;
        features[32 + i] = g.duration ? Math.min(g.duration / 1000, 10) : 0;
        features[40 + i] = (Date.now() - g.timestamp) / 10000;
      }
    }

    // 48-55: Eye gaze (if available)
    if (context.eyeGaze) {
      features[48] = context.eyeGaze.x / context.viewportSize.width;
      features[49] = context.eyeGaze.y / context.viewportSize.height;
      features[50] = context.eyeGaze.confidence;
      features[51] = 1; // has eye gaze
    } else {
      features[51] = 0;
    }

    // 52-63: Keyboard state
    const keyCodes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ControlLeft', 'MetaLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    for (let i = 0; i < 12; i++) {
      features[52 + i] = context.keyboardState.has(keyCodes[i]) ? 1 : 0;
    }

    // 64-71: Viewport & layout
    features[64] = context.viewportSize.width / 3840;
    features[65] = context.viewportSize.height / 2160;
    features[66] = context.viewportSize.width / context.viewportSize.height;
    features[67] = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    features[68] = window.innerWidth / window.innerHeight;
    features[69] = 0; // reserved
    features[70] = 0; // reserved
    features[71] = 0; // reserved

    // 72-127: User profile embeddings (56 dims)
    // In production, these come from user's taste vector
    // For now, pad with zeros - will be filled by personalization engine
    for (let i = 72; i < 128; i++) {
      features[i] = 0;
    }

    return features;
  }

  private encodeGestureType(type: string): number {
    const types: Record<string, number> = {
      hover: 0.1,
      scroll: 0.2,
      cursor: 0.3,
      eye: 0.4,
      gesture: 0.5,
      keyboard: 0.6,
    };
    return types[type] || 0;
  }

  getGestureBuffer(): MicroGesture[] {
    return [...this.gestureBuffer];
  }

  clear(): void {
    this.gestureBuffer = [];
    this.hoverStartTime.clear();
    this.scrollVelocity = { x: 0, y: 0 };
    this.cursorVelocity = { x: 0, y: 0 };
    this.viewStartTime = Date.now();
  }
}

// ============================================================
// PRELOAD MANAGER
// ============================================================

export class PreloadManager {
  private preloadQueue: Map<string, PreloadTask> = new Map();
  private activePreloads = 0;
  private maxConcurrent = 4;
  private cache: Map<string, PreloadResult> = new Map();
  private priorityQueue: PreloadTask[] = [];

  async preload(assets: string[], priority = 'normal'): Promise<PreloadResult[]> {
    const tasks: PreloadTask[] = assets.map(asset => ({
      id: asset,
      asset,
      priority,
      status: 'pending',
      startTime: 0,
      endTime: 0,
      error: null,
      result: null,
    }));

    for (const task of tasks) {
      this.preloadQueue.set(task.id, task);
      this.priorityQueue.push(task);
    }

    this.priorityQueue.sort((a, b) => {
      const priorityOrder = { high: 3, normal: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    this.processQueue();

    return Promise.all(tasks.map(t => this.waitForTask(t.id)));
  }

  private async processQueue(): Promise<void> {
    while (this.priorityQueue.length > 0 && this.activePreloads < this.maxConcurrent) {
      const task = this.priorityQueue.shift()!;
      this.executePreload(task);
    }
  }

  private async executePreload(task: PreloadTask): Promise<void> {
    if (task.status !== 'pending') return;

    this.activePreloads++;
    task.status = 'loading';
    task.startTime = Date.now();

    try {
      const result = await this.loadAsset(task.asset);
      task.status = 'completed';
      task.endTime = Date.now();
      task.result = result;
      this.cache.set(task.asset, result);
    } catch (error) {
      task.status = 'failed';
      task.endTime = Date.now();
      task.error = error as Error;
    } finally {
      this.activePreloads--;
      this.processQueue();
    }
  }

  private async loadAsset(asset: string): Promise<PreloadResult> {
    // Determine asset type from extension/name
    if (asset.endsWith('.mp4') || asset.endsWith('.webm')) {
      return this.preloadVideo(asset);
    }
    if (asset.endsWith('.jpg') || asset.endsWith('.png') || asset.endsWith('.webp') || asset.includes('poster')) {
      return this.preloadImage(asset);
    }
    if (asset.endsWith('.json') || asset.includes('metadata') || asset.includes('data')) {
      return this.preloadJSON(asset);
    }
    if (asset.includes('audio') || asset.endsWith('.mp3') || asset.endsWith('.ogg')) {
      return this.preloadAudio(asset);
    }

    // Default: fetch
    const response = await fetch(asset);
    return { data: await response.blob(), type: 'blob' };
  }

  private async preloadImage(url: string): Promise<PreloadResult> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve({ data: img, type: 'image', width: img.width, height: img.height });
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });
  }

  private async preloadVideo(url: string): Promise<PreloadResult> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.preload = 'metadata';
      video.onloadedmetadata = () => resolve({ data: video, type: 'video', duration: video.duration });
      video.onerror = () => reject(new Error(`Failed to load video: ${url}`));
      video.src = url;
    });
  }

  private async preloadJSON(url: string): Promise<PreloadResult> {
    const response = await fetch(url);
    const data = await response.json();
    return { data, type: 'json' };
  }

  private async preloadAudio(url: string): Promise<PreloadResult> {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => resolve({ data: audio, type: 'audio', duration: audio.duration });
      audio.onerror = () => reject(new Error(`Failed to load audio: ${url}`));
      audio.src = url;
    });
  }

  private waitForTask(id: string): Promise<PreloadResult> {
    const task = this.preloadQueue.get(id);
    if (!task) return Promise.reject(new Error(`Task not found: ${id}`));

    if (task.status === 'completed') return Promise.resolve(task.result!);
    if (task.status === 'failed') return Promise.reject(task.error);

    return new Promise((resolve, reject) => {
      const check = setInterval(() => {
        const t = this.preloadQueue.get(id);
        if (t?.status === 'completed') {
          clearInterval(check);
          resolve(t.result!);
        } else if (t?.status === 'failed') {
          clearInterval(check);
          reject(t.error);
        }
      }, 50);
    });
  }

  isCached(asset: string): boolean {
    return this.cache.has(asset);
  }

  getCached(asset: string): PreloadResult | undefined {
    return this.cache.get(asset);
  }

  clearCache(): void {
    this.cache.clear();
  }
}

interface PreloadTask {
  id: string;
  asset: string;
  priority: 'high' | 'normal' | 'low';
  status: 'pending' | 'loading' | 'completed' | 'failed';
  startTime: number;
  endTime: number;
  error: Error | null;
  result: PreloadResult | null;
}

interface PreloadResult {
  data: any;
  type: 'image' | 'video' | 'json' | 'audio' | 'blob';
  width?: number;
  height?: number;
  duration?: number;
}

// ============================================================
// FLUID CINEMA PREDICTOR — MAIN CLASS
// ============================================================

export class FluidCinemaPredictor {
  private classifier: IntentClassifier;
  private featureExtractor: FeatureExtractor;
  private preloadManager: PreloadManager;
  private userProfile: UserProfile | null;
  private predictionCache: Map<string, IntentPrediction> = new Map();
  private lastPrediction: IntentPrediction | null = null;
  private predictionCallbacks: Set<(prediction: IntentPrediction) => void> = new Set();
  private isInitialized = false;
  private predictionInterval: number | null = null;
  private contextProvider: (() => PredictionContext) | null = null;

  constructor() {
    this.classifier = new IntentClassifier();
    this.featureExtractor = new FeatureExtractor();
    this.preloadManager = new PreloadManager();
  }

  async initialize(contextProvider: () => PredictionContext): Promise<void> {
    this.contextProvider = contextProvider;

    await Promise.all([
      this.classifier.load(),
      tf.ready(),
    ]);

    this.isInitialized = true;

    // Start prediction loop
    this.startPredictionLoop();

    console.log('[FluidCinema] Predictor initialized');
  }

  private startPredictionLoop(): void {
    const predict = async () => {
      if (!this.isInitialized || !this.contextProvider) return;

      try {
        const context = this.contextProvider();
        const prediction = await this.predict(context);

        if (prediction && prediction !== this.lastPrediction) {
          this.lastPrediction = prediction;
          this.notifyCallbacks(prediction);

          // Preload assets for predicted intent
          if (prediction.confidence > 0.7) {
            await this.preloadManager.preload(prediction.preloadAssets, 'high');
          }
        }
      } catch (error) {
        console.warn('[FluidCinema] Prediction loop error', error);
      }
    };

    // Run at 10Hz (every 100ms)
    this.predictionInterval = window.setInterval(predict, 100);

    // Initial prediction
    predict();
  }

  async predict(context: PredictionContext): Promise<IntentPrediction | null> {
    if (!this.isInitialized) return null;

    // Generate cache key
    const cacheKey = this.generateCacheKey(context);
    const cached = this.predictionCache.get(cacheKey);
    if (cached) return cached;

    // Extract features
    const features = this.featureExtractor.extractFeatures(context);

    // Add user profile embeddings if available
    if (this.userProfile) {
      this.injectUserEmbeddings(features);
    }

    // Predict
    const prediction = await this.classifier.predict(features);

    if (prediction) {
      // Cache with TTL
      this.predictionCache.set(cacheKey, prediction);
      setTimeout(() => this.predictionCache.delete(cacheKey), 5000);
    }

    return prediction;
  }

  private generateCacheKey(context: PredictionContext): string {
    // Simplified cache key based on key context features
    return `${context.currentView}_${Math.round(context.scrollPosition.y / 100)}_${context.hoveredElement || 'none'}_${Math.round(context.timeOnView / 1000)}`;
  }

  private injectUserEmbeddings(features: Float32Array): void {
    if (!this.userProfile?.tasteVector) return;

    const embeddings = this.userProfile.tasteVector;
    const startIdx = 72; // User embedding starts at index 72
    const len = Math.min(embeddings.length, 56);

    for (let i = 0; i < len; i++) {
      features[72 + i] = embeddings[i];
    }
  }

  onPrediction(callback: (prediction: IntentPrediction) => void): () => void {
    this.predictionCallbacks.add(callback);
    return () => this.predictionCallbacks.delete(callback);
  }

  private notifyCallbacks(prediction: IntentPrediction): void {
    for (const callback of this.predictionCallbacks) {
      try {
        callback(prediction);
      } catch (error) {
        console.warn('[FluidCinema] Callback error', error);
      }
    }
  }

  setUserProfile(profile: UserProfile): void {
    this.userProfile = profile;
  }

  getLastPrediction(): IntentPrediction | null {
    return this.lastPrediction;
  }

  recordGesture(gesture: MicroGesture): void {
    this.featureExtractor.recordGesture(gesture);
  }

  recordCursorMove(x: number, y: number): void {
    this.featureExtractor.recordCursorMove(x, y);
  }

  recordScroll(x: number, y: number): void {
    this.featureExtractor.recordScroll(x, y);
  }

  recordHoverStart(elementId: string): void {
    this.featureExtractor.recordHoverStart(elementId);
  }

  recordHoverEnd(elementId: string): number {
    return this.featureExtractor.recordHoverEnd(elementId);
  }

  async preloadForIntent(intent: UserIntent): Promise<void> {
    const assets = this.getPreloadAssetsForIntent(intent);
    await this.preloadManager.preload(assets, 'high');
  }

  private getPreloadAssetsForIntent(intent: UserIntent): string[] {
    // This would be dynamically generated based on current context
    return [];
  }

  destroy(): void {
    if (this.predictionInterval) {
      clearInterval(this.predictionInterval);
      this.predictionInterval = null;
    }
    this.predictionCache.clear();
    this.predictionCallbacks.clear();
    this.preloadManager.clearCache();
    this.isInitialized = false;
  }
}

// ============================================================
// FACTORY
// ============================================================

export function createFluidCinemaPredictor(): FluidCinemaPredictor {
  return new FluidCinemaPredictor();
}