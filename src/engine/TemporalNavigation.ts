/**
 * BYNGE v2 — TEMPORAL NAVIGATION ENGINE
 * Time as the primary navigation axis — cinematic history at your fingertips
 */

import * as THREE from 'three';
import { SpatialEngine, SpatialObject } from './SpatialEngine';
import { LivingPosterSystem, LivingPosterConfig } from './LivingPosterSystem';

// ============================================================
// TYPES & INTERFACES
// ============================================================

export interface TemporalConfig {
  // Timeline
  startYear: number;
  endYear: number;
  defaultYear: number;
  // Visual
  timelineHeight: number;
  markerSize: number;
  decadeMarkerSize: number;
  centuryMarkerSize: number;
  // Animation
  scrubSpeed: number;
  zoomDuration: number;
  transitionDuration: number;
  // Layout
  timelineRadius: number; // For circular mode
  verticalSpacing: number;
  horizontalSpacing: number;
}

export interface TemporalEvent {
  id: string;
  year: number;
  month?: number;
  day?: number;
  type: 'release' | 'premiere' | 'festival' | 'anniversary' | 'personal' | 'milestone';
  title: string;
  description: string;
  mediaId?: number;
  mediaType?: 'movie' | 'tv';
  posterUrl?: string;
  backdropUrl?: string;
  genres: string[];
  voteAverage: number;
  // Personal
  isWatched?: boolean;
  isWatchlisted?: boolean;
  personalRating?: number;
  watchDate?: number;
  // Metadata
  color: THREE.Color;
  importance: number; // 0-1
}

export interface TemporalViewState {
  mode: 'linear' | 'circular' | 'spiral' | 'galaxy';
  currentYear: number;
  zoomLevel: number; // 1 = decade, 10 = year, 100 = month
  centerDate: Date;
  visibleRange: { start: number; end: number };
  selectedEvent: TemporalEvent | null;
  filters: TemporalFilters;
}

export interface TemporalFilters {
  genres: string[];
  minRating: number;
  mediaTypes: ('movie' | 'tv')[];
  watched: 'all' | 'watched' | 'unwatched';
  watchlisted: 'all' | 'watchlisted' | 'not_watchlisted';
  personalOnly: boolean;
}

export interface ScrubberState {
  isDragging: boolean;
  dragStart: { x: number; y: number; year: number };
  currentYear: number;
  velocity: number;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

const DEFAULT_TEMPORAL_CONFIG: TemporalConfig = {
  startYear: 1895, // First film
  endYear: new Date().getFullYear() + 2,
  defaultYear: new Date().getFullYear(),
  timelineHeight: 60,
  markerSize: 8,
  decadeMarkerSize: 16,
  centuryMarkerSize: 24,
  scrubSpeed: 0.5,
  zoomDuration: 500,
  transitionDuration: 400,
  timelineRadius: 400,
  verticalSpacing: 120,
  horizontalSpacing: 200,
};

// ============================================================
// TEMPORAL NAVIGATION ENGINE
// ============================================================

export class TemporalNavigation {
  private engine: SpatialEngine;
  private posterSystem: LivingPosterSystem;
  private config: TemporalConfig;
  private events: Map<string, TemporalEvent>;
  private eventsByYear: Map<number, TemporalEvent[]>;
  private state: TemporalViewState;
  private scrubber: ScrubberState;
  private timelineMesh: THREE.Group | null;
  private yearMarkers: Map<number, THREE.Mesh>;
  private decadeMarkers: Map<number, THREE.Mesh>;
  private eventMarkers: Map<string, THREE.Mesh>;
  private timelineCurve: THREE.CatmullRomCurve3 | null;
  private animationId: number | null;
  private isInitialized: boolean;
  private callbacks: Map<string, Set<Function>>;

  constructor(
    engine: SpatialEngine,
    posterSystem: LivingPosterSystem,
    config: Partial<TemporalConfig> = {}
  ) {
    this.engine = engine;
    this.posterSystem = posterSystem;
    this.config = { ...DEFAULT_TEMPORAL_CONFIG, ...config };
    this.events = new Map();
    this.eventsByYear = new Map();
    this.yearMarkers = new Map();
    this.decadeMarkers = new Map();
    this.eventMarkers = new Map();
    this.callbacks = new Map();

    // Default state
    this.state = {
      mode: 'linear',
      currentYear: this.config.defaultYear,
      zoomLevel: 10,
      centerDate: new Date(this.config.defaultYear, 0, 1),
      visibleRange: {
        start: this.config.defaultYear - 5,
        end: this.config.defaultYear + 5,
      },
      selectedEvent: null,
      filters: {
        genres: [],
        minRating: 0,
        mediaTypes: ['movie', 'tv'],
        watched: 'all',
        watchlisted: 'all',
        personalOnly: false,
      },
    };

    this.scrubber = {
      isDragging: false,
      dragStart: { x: 0, y: 0, year: this.config.defaultYear },
      currentYear: this.config.defaultYear,
      velocity: 0,
    };

    this.isInitialized = false;
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

  async initialize(events: TemporalEvent[]): Promise<void> {
    // Store events
    for (const event of events) {
      this.addEvent(event);
    }

    // Build year index
    this.buildYearIndex();

    // Create timeline visualization
    await this.createTimelineVisualization();

    // Setup interaction
    this.setupInteraction();

    this.isInitialized = true;
    this.emit('initialized', { state: this.state });
  }

  private buildYearIndex(): void {
    this.eventsByYear.clear();
    for (const event of this.events.values()) {
      const year = event.year;
      if (!this.eventsByYear.has(year)) {
        this.eventsByYear.set(year, []);
      }
      this.eventsByYear.get(year)!.push(event);
    }
  }

  // ============================================================
  // TIMELINE VISUALIZATION
  // ============================================================

  private async createTimelineVisualization(): Promise<void> {
    this.timelineMesh = new THREE.Group();
    this.timelineMesh.name = 'temporal-timeline';

    // Create main timeline track
    this.createTimelineTrack();

    // Create year markers
    this.createYearMarkers();

    // Create decade markers
    this.createDecadeMarkers();

    // Create event markers
    this.createEventMarkers();

    // Add to engine
    const spatialObject: any = {
      id: 'temporal-timeline',
      type: 'timeline',
      position: new THREE.Vector3(0, -100, 0),
      rotation: new THREE.Euler(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1),
      visible: false, // Hidden by default, shown on demand
      interactive: true,
      data: {},
      mesh: this.timelineMesh,
      animate: (delta, time) => this.animateTimeline(delta, time),
    };

    this.engine.addObject(spatialObject);
  }

  private createTimelineTrack(): void {
    const trackGroup = new THREE.Group();
    trackGroup.name = 'timeline-track';

    // Main line geometry
    const totalYears = this.config.endYear - this.config.startYear;
    const trackLength = totalYears * this.config.horizontalSpacing;

    // Main line - instanced for performance
    const lineGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array((totalYears + 1) * 3);
    const colors = new Float32Array((totalYears + 1) * 3);
    const sizes = new Float32Array(totalYears + 1);

    for (let i = 0; i <= totalYears; i++) {
      const year = this.config.startYear + i;
      const x = (i - totalYears / 2) * this.config.horizontalSpacing;

      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      // Color gradient by era
      const eraColor = this.getEraColor(this.config.startYear + i);
      colors[i * 3] = eraColor.r;
      colors[i * 3 + 1] = eraColor.g;
      colors[i * 3 + 2] = eraColor.b;

      sizes[i] = this.isDecadeYear(this.config.startYear + i) ? 4 : 2;
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    lineGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const lineMaterial = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    const line = new THREE.Points(lineGeo, lineMaterial);
    line.name = 'timeline-line';
    trackGroup.add(line);

    // Glow line underneath
    const glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const glowMaterial = new THREE.PointsMaterial({
      size: 8,
      color: 0xd4a843,
      transparent: true,
      opacity: 0.15,
      sizeAttenuation: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Points(glowGeo, glowMaterial);
    glow.name = 'timeline-glow';
    trackGroup.add(glow);

    this.timelineMesh!.add(trackGroup);
  }

  private createYearMarkers(): void {
    for (let year = this.config.startYear; year <= this.config.endYear; year++) {
      const isDecade = this.isDecadeYear(year);
      const isCentury = this.isCenturyYear(year);

      const size = isCentury
        ? this.config.centuryMarkerSize
        : isDecade
          ? this.config.decadeMarkerSize
          : this.config.markerSize;

      const geometry = new THREE.SphereGeometry(size * 0.5, 16, 16);
      const eraColor = this.getEraColor(year);
      const material = new THREE.MeshBasicMaterial({
        color: eraColor,
        transparent: true,
        opacity: year === new Date().getFullYear() ? 1 : 0.6,
      });

      const marker = new THREE.Mesh(geometry, material);
      marker.name = `year-marker-${year}`;
      marker.userData.year = year;

      const x = (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing;
      marker.position.set(
        (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing,
        0,
        0
      );

      this.yearMarkers.set(year, marker);
      this.timelineMesh!.add(marker);
    }
  }

  private createDecadeMarkers(): void {
    for (let year = this.config.startYear; year <= this.config.endYear; year += 10) {
      // Decade label (text sprite)
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#d4a843';
      ctx.font = 'bold 32px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${year}s`, 128, 40);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;

      const spriteMaterial = new THREE.SpriteMaterial({
        map: texture,
        color: 0xd4a843,
        transparent: true,
        opacity: 0.8,
      });

      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.name = `decade-label-${year}`;
      sprite.scale.set(200, 50, 1);
      sprite.position.set(
        (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing,
        40,
        0
      );

      this.decadeMarkers.set(year, sprite);
      this.timelineMesh!.add(sprite);
    }
  }

  private createEventMarkers(): void {
    for (const event of this.events.values()) {
      if (!this.passesFilters(event)) continue;

      const year = event.year;
      const x = (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing;
      const y = this.getEventYPosition(event);

      const size = this.config.markerSize * event.importance * 1.5;
      const geometry = new THREE.OctahedronGeometry(size * 0.5, 0);
      const material = new THREE.MeshBasicMaterial({
        color: event.color,
        transparent: true,
        opacity: 0.8,
      });

      const marker = new THREE.Mesh(geometry, material);
      marker.name = `event-marker-${event.id}`;
      marker.userData.eventId = event.id;
      marker.position.set(
        (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing,
        y,
        0
      );
      marker.userData.event = event;

      // Pulse animation
      marker.userData.baseScale = 1;
      marker.userData.pulsePhase = Math.random() * Math.PI * 2;

      this.eventMarkers.set(event.id, marker);
      this.timelineMesh!.add(marker);
    }
  }

  private getEventYPosition(event: TemporalEvent): number {
    // Stack events by month/day to avoid overlap
    const eventsInYear = this.eventsByYear.get(event.year) || [];
    const index = eventsInYear.findIndex(e => e.id === event.id);
    return (index % 5 - 2) * this.config.verticalSpacing;
  }

  // ============================================================
  // INTERACTION
  // ============================================================

  private setupInteraction(): void {
    const canvas = this.engine.getRenderer().domElement;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
      const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;

      const year = this.screenToYear(clientX);
      this.scrubber.isDragging = true;
      this.scrubber.dragStart = { x: clientX, y: clientY, year: this.state.currentYear };
      this.scrubber.currentYear = this.state.currentYear;

      canvas.style.cursor = 'grabbing';
    };

    const onPointerMove = (event: MouseEvent | TouchEvent) => {
      if (!this.scrubber.isDragging) return;

      const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
      const deltaX = ('touches' in event ? event.touches[0].clientX : event.clientX) - this.scrubber.dragStart.x;

      const yearDelta = -deltaX / this.config.horizontalSpacing * this.config.scrubSpeed;
      const newYear = THREE.MathUtils.clamp(
        this.scrubber.dragStart.year + yearDelta,
        this.config.startYear,
        this.config.endYear
      );

      this.setCurrentYear(newYear, false);
    };

    const onPointerUp = () => {
      this.scrubber.isDragging = false;
      const canvas = this.engine.getRenderer().domElement;
      canvas.style.cursor = '';
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const zoomDelta = event.deltaY > 0 ? 0.9 : 1.1;
      this.setZoomLevel(this.state.zoomLevel * zoomDelta);
    };

    const canvas = this.engine.getRenderer().domElement;
    canvas.addEventListener('mousedown', onPointerDown);
    canvas.addEventListener('touchstart', (e: TouchEvent) => onPointerDown(e), { passive: true });
    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('touchmove', (e: TouchEvent) => onPointerMove(e), { passive: true });
    canvas.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchend', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    // Keyboard navigation
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft':
          this.stepYear(-1);
          break;
        case 'ArrowRight':
          this.stepYear(1);
          break;
        case 'ArrowUp':
          this.setZoomLevel(this.state.zoomLevel * 1.5);
          break;
        case 'ArrowDown':
          this.setZoomLevel(this.state.zoomLevel / 1.5);
          break;
        case 'Home':
          this.goToYear(this.config.startYear);
          break;
        case 'End':
          this.goToYear(this.config.endYear);
          break;
        case ' ':
          this.togglePlayback();
          break;
      }
    };

    document.addEventListener('keydown', onKeyDown);

    // Cleanup
    this.once('destroy', () => {
      canvas.removeEventListener('mousedown', (e: MouseEvent) => onPointerDown(e));
      canvas.removeEventListener('touchstart', (e: TouchEvent) => onPointerDown(e));
      canvas.removeEventListener('mousemove', onPointerMove);
      canvas.removeEventListener('touchmove', (e: TouchEvent) => onPointerMove(e));
      canvas.removeEventListener('mouseup', onPointerUp);
      canvas.removeEventListener('touchend', onPointerUp);
      canvas.removeEventListener('wheel', (e: WheelEvent) => onWheel(e));
      document.removeEventListener('keydown', onKeyDown);
    });
  }

  private screenToYear(clientX: number): number {
    const canvas = this.engine.getRenderer().domElement;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const centerX = rect.width / 2;
    const yearPerPixel = this.config.horizontalSpacing / (rect.width / 2);
    const year = this.state.currentYear + (x - centerX) * yearPerPixel;
    return THREE.MathUtils.clamp(year, this.config.startYear, this.config.endYear);
  }

  // ============================================================
  // ANIMATION
  // ============================================================

  private animateTimeline(delta: number, time: number): void {
    if (!this.timelineMesh) return;

    // Animate event markers
    for (const [id, marker] of this.eventMarkers) {
      const event = marker.userData.event;
      if (!event) continue;

      const pulsePhase = marker.userData.pulsePhase + delta * 2;
      marker.userData.pulsePhase = pulsePhase;
      const pulse = Math.sin(pulsePhase) * 0.1 + 1;
      marker.scale.setScalar(marker.userData.baseScale * pulse);

      // Rotate octahedron
      marker.rotation.y += delta * 0.5;
      marker.rotation.x += delta * 0.3;
    }

    // Animate current year marker
    const currentMarker = this.yearMarkers.get(Math.round(this.state.currentYear));
    if (currentMarker) {
      currentMarker.scale.setScalar(1 + Math.sin(time * 4) * 0.2);
      currentMarker.material.opacity = 1;
    }

    // Update decade label visibility based on zoom
    for (const [year, sprite] of this.decadeMarkers) {
      const isVisible = this.state.zoomLevel <= 20;
      sprite.visible = isVisible;
      if (isVisible) {
        sprite.material.opacity = THREE.MathUtils.lerp(0.4, 1, 1 - this.state.zoomLevel / 20);
      }
    }
  }

  // ============================================================
  // NAVIGATION METHODS
  // ============================================================

  setCurrentYear(year: number, animate = true): void {
    const clamped = THREE.MathUtils.clamp(year, this.config.startYear, this.config.endYear);
    const oldYear = this.state.currentYear;
    this.state.currentYear = Math.round(clamped);

    if (this.state.currentYear !== oldYear) {
      this.updateVisibleRange();
      this.updateYearMarkers();
      this.updateEventVisibility();
      this.emit('yearChange', { year: this.state.currentYear, oldYear });
    }
  }

  stepYear(delta: number): void {
    this.setCurrentYear(this.state.currentYear + delta);
  }

  goToYear(year: number): void {
    this.setCurrentYear(year, true);
  }

  goToCurrentYear(): void {
    this.goToYear(new Date().getFullYear());
  }

  setZoomLevel(zoom: number): void {
    const clamped = THREE.MathUtils.clamp(zoom, 1, 100);
    if (clamped !== this.state.zoomLevel) {
      this.state.zoomLevel = clamped;
      this.updateVisibleRange();
      this.updateDecadeLabels();
      this.emit('zoomChange', { zoom: this.state.zoomLevel });
    }
  }

  zoomIn(): void {
    this.setZoomLevel(this.state.zoomLevel * 1.5);
  }

  zoomOut(): void {
    this.setZoomLevel(this.state.zoomLevel / 1.5);
  }

  setMode(mode: 'linear' | 'circular' | 'spiral' | 'galaxy'): void {
    if (mode !== this.state.mode) {
      this.state.mode = mode;
      this.rebuildTimelineForMode();
      this.emit('modeChange', { mode });
    }
  }

  // ============================================================
  // FILTERING
  // ============================================================

  setFilters(filters: Partial<TemporalFilters>): void {
    this.state.filters = { ...this.state.filters, ...filters };
    this.rebuildEventMarkers();
    this.emit('filtersChange', { filters: this.state.filters });
  }

  private passesFilters(event: TemporalEvent): boolean {
    const f = this.state.filters;

    if (f.genres.length > 0 && !event.genres.some(g => f.genres.includes(g))) return false;
    if (event.voteAverage < f.minRating) return false;
    if (!f.mediaTypes.includes(event.mediaType || 'movie')) return false;
    if (f.watched === 'watched' && !event.isWatched) return false;
    if (f.watched === 'unwatched' && event.isWatched) return false;
    if (f.watchlisted === 'watchlisted' && !event.isWatchlisted) return false;
    if (f.watchlisted === 'not_watchlisted' && event.isWatchlisted) return false;
    if (f.personalOnly && !event.isWatched && !event.isWatchlisted) return false;

    return true;
  }

  // ============================================================
  // EVENT MANAGEMENT
  // ============================================================

  addEvent(event: TemporalEvent): void {
    this.events.set(event.id, event);

    if (!this.eventsByYear.has(event.year)) {
      this.eventsByYear.set(event.year, []);
    }
    this.eventsByYear.get(event.year)!.push(event);

    // Create marker if initialized
    if (this.isInitialized) {
      this.createEventMarker(event);
    }
  }

  private createEventMarker(event: TemporalEvent): void {
    if (!this.passesFilters(event)) return;

    const year = event.year;
    const x = (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing;
    const y = this.getEventYPosition(event);

    const size = this.config.markerSize * event.importance * 1.5;
    const geometry = new THREE.OctahedronGeometry(size * 0.5, 0);
    const material = new THREE.MeshBasicMaterial({
      color: event.color,
      transparent: true,
      opacity: 0.8,
    });

    const marker = new THREE.Mesh(geometry, material);
    marker.name = `event-marker-${event.id}`;
    marker.userData.eventId = event.id;
    marker.userData.event = event;
    marker.userData.baseScale = 1;
    marker.userData.pulsePhase = Math.random() * Math.PI * 2;

    marker.position.set(
      (year - this.config.startYear - (this.config.endYear - this.config.startYear) / 2) * this.config.horizontalSpacing,
      this.getEventYPosition(event),
      0
    );

    this.eventMarkers.set(event.id, marker);
    this.timelineMesh!.add(marker);
  }

  private rebuildEventMarkers(): void {
    // Remove all existing
    for (const marker of this.eventMarkers.values()) {
      this.timelineMesh!.remove(marker);
      marker.geometry.dispose();
      marker.material.dispose();
    }
    this.eventMarkers.clear();

    // Recreate
    for (const event of this.events.values()) {
      if (this.passesFilters(event)) {
        this.createEventMarker(event);
      }
    }
  }

  // ============================================================
  // VISIBILITY UPDATES
  // ============================================================

  private updateVisibleRange(): void {
    const halfRange = 50 / this.state.zoomLevel;
    this.state.visibleRange = {
      start: Math.max(this.config.startYear, this.state.currentYear - halfRange),
      end: Math.min(this.config.endYear, this.state.currentYear + halfRange),
    };
  }

  private updateYearMarkers(): void {
    for (const [year, marker] of this.yearMarkers) {
      const isCurrent = year === Math.round(this.state.currentYear);
      const inRange = year >= this.state.visibleRange.start && year <= this.state.visibleRange.end;

      marker.visible = inRange;
      marker.scale.setScalar(inRange ? (year === Math.round(this.state.currentYear) ? 1.5 : 1) : 0);
      marker.material.opacity = inRange ? (year === Math.round(this.state.currentYear) ? 1 : 0.6) : 0;
    }
  }

  private updateDecadeLabels(): void {
    for (const [year, sprite] of this.decadeMarkers) {
      const isVisible = this.state.zoomLevel <= 20 && year >= this.state.visibleRange.start && year <= this.state.visibleRange.end;
      sprite.visible = isVisible;
    }
  }

  private updateEventVisibility(): void {
    for (const marker of this.eventMarkers.values()) {
      const event = marker.userData.event;
      const inRange = event.year >= this.state.visibleRange.start && event.year <= this.state.visibleRange.end;
      const passes = this.passesFilters(event);
      marker.visible = inRange && passes;
    }
  }

  // ============================================================
  // EVENT SELECTION
  // ============================================================

  selectEvent(eventId: string): void {
    const event = this.events.get(eventId);
    if (!event) return;

    this.state.selectedEvent = event;
    this.setCurrentYear(event.year);

    // Focus camera on event
    const marker = this.eventMarkers.get(eventId);
    if (marker) {
      this.engine.focusOnObject({
        id: `event-${eventId}`,
        type: 'timeline-event',
        position: marker.position.clone(),
        rotation: new THREE.Euler(0, 0, 0),
        scale: new THREE.Vector3(1, 1, 1),
        visible: true,
        interactive: true,
        data: { event },
        mesh: marker,
      }, 800);
    }

    this.emit('eventSelect', { event });
  }

  clearSelection(): void {
    this.state.selectedEvent = null;
    this.emit('eventDeselect');
  }

  // ============================================================
  // PLAYBACK
  // ============================================================

  private playbackInterval: number | null = null;
  private playbackDirection = 1;
  private playbackSpeed = 1; // years per second

  togglePlayback(): void {
    if (this.playbackInterval) {
      this.stopPlayback();
    } else {
      this.startPlayback();
    }
  }

  startPlayback(): void {
    if (this.playbackInterval) return;

    this.playbackInterval = window.setInterval(() => {
      const nextYear = this.state.currentYear + this.playbackDirection * this.playbackSpeed;
      if (nextYear >= this.config.endYear) {
        this.playbackDirection = -1;
      } else if (nextYear <= this.config.startYear) {
        this.playbackDirection = 1;
      }
      this.setCurrentYear(nextYear, false);
    }, 1000 / this.playbackSpeed);
  }

  stopPlayback(): void {
    if (this.playbackInterval) {
      clearInterval(this.playbackInterval);
      this.playbackInterval = null;
    }
  }

  setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.1, Math.min(10, speed));
    if (this.playbackInterval) {
      this.stopPlayback();
      this.startPlayback();
    }
  }

  // ============================================================
  // UTILITIES
  // ============================================================

  private getEraColor(year: number): THREE.Color {
    // Color by cinematic era
    if (year < 1930) return new THREE.Color(0x8b7d6b); // Silent era - sepia
    if (year < 1960) return new THREE.Color(0xd4a843); // Golden age - gold
    if (year < 1980) return new THREE.Color(0xff6b35); // New Hollywood - orange
    if (year < 2000) return new THREE.Color(0x00d4ff); // Blockbuster era - cyan
    if (year < 2010) return new THREE.Color(0x9b59b6); // Modern - purple
    return new THREE.Color(0x00ff88); // Streaming era - emerald
  }

  private isDecadeYear(year: number): boolean {
    return year % 10 === 0;
  }

  private isCenturyYear(year: number): boolean {
    return year % 100 === 0;
  }

  // ============================================================
  // REBUILD FOR MODE CHANGE
  // ============================================================

  private rebuildTimelineForMode(): void {
    if (!this.timelineMesh) return;

    // Clear existing
    this.timelineMesh.clear();

    // Recreate based on mode
    switch (this.state.mode) {
      case 'linear':
        this.createTimelineTrack();
        break;
      case 'circular':
        this.createCircularTimeline();
        break;
      case 'spiral':
        this.createSpiralTimeline();
        break;
      case 'galaxy':
        this.createGalaxyTimeline();
        break;
    }

    this.createYearMarkers();
    this.createDecadeMarkers();
    this.rebuildEventMarkers();
  }

  private createCircularTimeline(): void {
    const totalYears = this.config.endYear - this.config.startYear;
    const radius = this.config.timelineRadius;
    const points: THREE.Vector3[] = [];

    for (let i = 0; i <= totalYears; i++) {
      const angle = (i / totalYears) * Math.PI * 2 - Math.PI / 2;
      const year = this.config.startYear + i;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      points.push(new THREE.Vector3(x, y, 0));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    this.timelineCurve = curve;

    // Create tube geometry
    const tubeGeometry = new THREE.TubeGeometry(curve, totalYears * 2, 2, 8, true);
    const tubeMaterial = new THREE.MeshBasicMaterial({
      color: 0xd4a843,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
    tube.name = 'circular-timeline';
    this.timelineMesh!.add(tube);
  }

  private createSpiralTimeline(): void {
    const totalYears = this.config.endYear - this.config.startYear;
    const points: THREE.Vector3[] = [];

    for (let i = 0; i <= totalYears; i++) {
      const t = i / totalYears;
      const angle = t * Math.PI * 6 - Math.PI / 2; // 3 full rotations
      const radius = this.config.timelineRadius * (0.5 + t * 0.5);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = t * 200 - 100;
      points.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    this.timelineCurve = curve;

    const tubeGeometry = new THREE.TubeGeometry(curve, totalYears * 3, 1.5, 8, false);
    const tubeMaterial = new THREE.MeshBasicMaterial({
      color: 0xd4a843,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
    tube.name = 'spiral-timeline';
    this.timelineMesh!.add(tube);
  }

  private createGalaxyTimeline(): void {
    // Events as stars in a galaxy
    const galaxyGroup = new THREE.Group();
    galaxyGroup.name = 'galaxy-timeline';

    const particleCount = this.events.size;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const years = new Float32Array(particleCount);
    const eventIds = new Float32Array(particleCount);

    let i = 0;
    for (const event of this.events.values()) {
      if (!this.passesFilters(event)) continue;

      // Position based on year (angle) and rating (radius)
      const yearNorm = (event.year - this.config.startYear) / (this.config.endYear - this.config.startYear);
      const angle = yearNorm * Math.PI * 8; // 4 rotations
      const radius = 100 + (event.voteAverage / 10) * 300;

      const x = Math.cos(angle) * radius;
      const y = (Math.random() - 0.5) * 50;
      const z = Math.sin(angle) * radius;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      colors[i * 3] = event.color.r;
      colors[i * 3 + 1] = event.color.g;
      colors[i * 3 + 2] = event.color.b;

      sizes[i] = 2 + event.importance * 4;
      years[i] = event.year;
      eventIds[i] = i; // Index

      i++;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('year', new THREE.BufferAttribute(years, 1));
    geo.setAttribute('eventId', new THREE.BufferAttribute(eventIds, 1));

    const mat = new THREE.PointsMaterial({
      size: 4,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    points.name = 'galaxy-events';
    galaxyGroup.add(points);

    this.timelineMesh!.add(galaxyGroup);
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  getState(): TemporalViewState {
    return { ...this.state };
  }

  getEvents(): TemporalEvent[] {
    return Array.from(this.events.values());
  }

  getEvent(id: string): TemporalEvent | undefined {
    return this.events.get(id);
  }

  getEventsInRange(startYear: number, endYear: number): TemporalEvent[] {
    const results: TemporalEvent[] = [];
    for (const event of this.events.values()) {
      if (event.year >= startYear && event.year <= endYear && this.passesFilters(event)) {
        results.push(event);
      }
    }
    return results.sort((a, b) => a.year - b.year);
  }

  getEventsByGenre(genre: string): TemporalEvent[] {
    return Array.from(this.events.values())
      .filter(e => e.genres.includes(genre) && this.passesFilters(e))
      .sort((a, b) => a.year - b.year);
  }

  getTimelineMesh(): THREE.Group | null {
    return this.timelineMesh;
  }

  showTimeline(): void {
    if (this.timelineMesh) {
      this.timelineMesh.visible = true;
    }
  }

  hideTimeline(): void {
    if (this.timelineMesh) {
      this.timelineMesh.visible = false;
    }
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
          console.warn(`[TemporalNavigation] Callback error for ${event}`, error);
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
    if (this.timelineMesh) {
      this.engine.removeObject('temporal-timeline');
      this.timelineMesh.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      this.timelineMesh = null;
    }

    this.yearMarkers.clear();
    this.decadeMarkers.clear();
    this.eventMarkers.clear();
    this.events.clear();
    this.eventsByYear.clear();
    this.callbacks.clear();

    if (this.playbackInterval) {
      clearInterval(this.playbackInterval);
    }

    this.isInitialized = false;
  }
}

// ============================================================
// FACTORY
// ============================================================

export function createTemporalNavigation(
  engine: SpatialEngine,
  posterSystem: LivingPosterSystem,
  config: Partial<TemporalConfig> = {}
): TemporalNavigation {
  return new TemporalNavigation(engine, posterSystem, config);
}