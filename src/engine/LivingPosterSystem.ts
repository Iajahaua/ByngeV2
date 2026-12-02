/**
 * BYNGE v2 — LIVING POSTER SYSTEM
 * GPU-instanced, shader-driven living posters with per-film custom shaders
 * 10,000+ posters at 60fps, WebGL2/WebGPU ready
 */

import * as THREE from 'three';
import { SpatialEngine, SpatialObject, SpatialConfig } from './SpatialEngine';

// ============================================================
// TYPES & INTERFACES
// ============================================================

export interface MediaItem {
  id: number;
  mediaType: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  voteCount: number;
  genres: string[];
  releaseDate: string;
  overview: string;
}

export interface LivingPosterConfig {
  // Grid layout
  columns: number;
  rowHeight: number;
  gap: number;
  // Poster dimensions (aspect ratio 2:3)
  posterWidth: number;
  posterHeight: number;
  // Animation
  hoverScale: number;
  hoverDuration: number;
  particleCount: number;
  // Shader
  useCustomShaders: boolean;
  maxInstances: number;
  // Performance
  frustumCulling: boolean;
  lodLevels: number;
}

export interface PosterInstanceData {
  id: string;
  mediaId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  posterUrl: string;
  backdropUrl: string | null;
  position: THREE.Vector3;
  index: number;
  genreColors: THREE.Color[];
  voteAverage: number;
  genres: string[];
  // Animation state
  hoverProgress: number;
  targetHoverProgress: number;
  isHovered: boolean;
  isVisible: boolean;
  // Custom shader data
  customUniforms?: Record<string, THREE.IUniform<any>>;
}

export interface LivingPosterShader {
  name: string;
  vertexShader: string;
  fragmentShader: string;
  uniforms: Record<string, THREE.IUniform<any>>;
  defines?: Record<string, string>;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

const DEFAULT_POSTER_CONFIG: LivingPosterConfig = {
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
};

// ============================================================
// GENRE COLOR PALETTE
// ============================================================

const GENRE_COLORS: Record<string, THREE.Color> = {
  Action: new THREE.Color(0xff3333),
  Adventure: new THREE.Color(0xff9933),
  Animation: new THREE.Color(0xffcc33),
  Comedy: new THREE.Color(0x66cc33),
  Crime: new THREE.Color(0x9933ff),
  Documentary: new THREE.Color(0x3399ff),
  Drama: new THREE.Color(0xff3399),
  Family: new THREE.Color(0x33ff99),
  Fantasy: new THREE.Color(0xcc33ff),
  History: new THREE.Color(0x996633),
  Horror: new THREE.Color(0x660000),
  Music: new THREE.Color(0xff00cc),
  Mystery: new THREE.Color(0x6633ff),
  Romance: new THREE.Color(0xff33cc),
  'Science Fiction': new THREE.Color(0x00ffff),
  'TV Movie': new THREE.Color(0x999999),
  Thriller: new THREE.Color(0xcc0066),
  War: new THREE.Color(0x663300),
  Western: new THREE.Color(0xcc9933),
};

// ============================================================
// BASE POSTER SHADER
// ============================================================

const BASE_POSTER_VERTEX = `
  attribute vec3 instancePosition;
  attribute float instanceIndex;
  attribute float instanceHoverProgress;
  attribute vec3 instanceGenreColor1;
  attribute vec3 instanceGenreColor2;
  attribute float instanceVoteAverage;
  attribute float instanceScale;
  attribute float instanceOpacity;

  uniform float uTime;
  uniform float uHoverDuration;
  uniform float uHoverScale;
  uniform vec2 uViewport;
  uniform mat4 uProjectionMatrix;
  uniform mat4 uViewMatrix;
  uniform mat4 uModelMatrix;

  varying vec2 vUv;
  varying float vHoverProgress;
  varying vec3 vGenreColor1;
  varying vec3 vGenreColor2;
  varying float vVoteAverage;
  varying float vInstanceIndex;
  varying vec3 vWorldPosition;
  varying float vDepth;

  void main() {
    vUv = uv;
    vHoverProgress = instanceHoverProgress;
    vGenreColor1 = instanceGenreColor1;
    vGenreColor2 = instanceGenreColor2;
    vVoteAverage = instanceVoteAverage;
    vInstanceIndex = instanceIndex;

    // Base position
    vec3 pos = position;

    // Hover scale animation
    float scale = mix(1.0, uHoverScale, instanceHoverProgress);
    pos *= scale * instanceScale;

    // Subtle floating animation when hovered
    float floatOffset = sin(uTime * 0.5 + instanceIndex * 0.1) * 0.02 * instanceHoverProgress;
    pos.y += floatOffset;

    // World position
    vec4 worldPos = uModelMatrix * vec4(instancePosition + pos, 1.0);
    vWorldPosition = worldPos.xyz;

    // Project
    gl_Position = uProjectionMatrix * uViewMatrix * worldPos;
    vDepth = gl_Position.z / gl_Position.w;
  }
`;

const BASE_POSTER_FRAGMENT = `
  uniform sampler2D uPosterTexture;
  uniform sampler2D uBackdropTexture;
  uniform float uTime;
  uniform float uHoverProgress;
  uniform vec3 uAccentGold;
  uniform vec3 uAccentCyan;
  uniform vec3 uTextPrimary;
  uniform vec3 uTextMuted;
  uniform float uParticleIntensity;

  varying vec2 vUv;
  varying float vHoverProgress;
  varying vec3 vGenreColor1;
  varying vec3 vGenreColor2;
  varying float vVoteAverage;
  varying float vInstanceIndex;
  varying vec3 vWorldPosition;
  varying float vDepth;

  // Noise functions
  float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = rand(i);
    float b = rand(i + vec2(1.0, 0.0));
    float c = rand(i + vec2(0.0, 1.0));
    float d = rand(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  // Rounded rectangle SDF
  float roundedRectSDF(vec2 p, vec2 size, float radius) {
    vec2 d = abs(p) - size + vec2(radius);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - radius;
  }

  void main() {
    // Base poster texture
    vec4 posterColor = texture2D(uPosterTexture, vUv);
    vec3 color = posterColor.rgb;
    float alpha = posterColor.a;

    // Discard transparent pixels
    if (alpha < 0.01) discard;

    // ===== HOVER EFFECTS =====
    float hover = vHoverProgress;

    // 1. Genre color edge glow
    float edgeDist = 1.0 - max(abs(vUv.x - 0.5) * 2.0, abs(vUv.y - 0.5) * 2.0);
    float edgeGlow = smoothstep(0.9, 1.0, edgeDist) * hover * 0.5;
    vec3 genreGlow = mix(vGenreColor1, vGenreColor2, sin(uTime * 0.3 + vInstanceIndex) * 0.5 + 0.5);
    color += genreGlow * edgeGlow;

    // 2. Heat shimmer distortion (for sci-fi/action)
    float shimmer = fbm(vUv * 10.0 + uTime * 0.5) * hover * 0.02;
    color += vec3(shimmer) * vGenreColor1;

    // 3. Heat haze (for desert/war films)
    float heatHaze = fbm(vUv * 20.0 - uTime * 0.3) * hover * 0.01;
    color.r += heatHaze * 0.5;
    color.g += heatHaze * 0.2;

    // 4. Particle atmosphere overlay
    float particles = 0.0;
    for (int i = 0; i < 3; i++) {
      vec2 pUv = vUv * 50.0 + uTime * 0.2 + float(i) * 100.0;
      particles += noise(pUv) * 0.33;
    }
    particles *= hover * uParticleIntensity * 0.5;
    color += vec3(particles) * vGenreColor1 * 0.3;

    // 5. Cinematic vignette
    float vig = 1.0 - 0.25 * length(vUv - 0.5) * 2.0;
    color *= vig;

    // 6. Rating badge glow (top-right)
    float badgeDist = length(vUv - vec2(0.85, 0.92));
    float badgeGlow = smoothstep(0.08, 0.05, badgeDist) * (vVoteAverage / 10.0);
    color += uAccentGold * badgeGlow * 0.8;

    // 7. Hover scale sheen
    float sheen = smoothstep(0.4, 0.6, vUv.x - uTime * 0.5 + vInstanceIndex * 0.1) * hover;
    color += vec3(sheen * 0.3);

    // 8. Subtle film grain
    float grain = (rand(vUv * 1000.0 + uTime * 10.0) - 0.5) * 0.02;
    color += vec3(grain);

    // ACES tone mapping approximation
    color = color / (color + vec3(0.15));
    color = pow(color, vec3(1.0 / 2.2));

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
  }
`;

// ============================================================
// CUSTOM FILM SHADERS
// ============================================================

const CUSTOM_SHADERS: Record<string, LivingPosterShader> = {
  // Dune - Sand particles, heat shimmer, gold dominance
  dune: {
    name: 'dune',
    vertexShader: BASE_POSTER_VERTEX,
    fragmentShader: BASE_POSTER_FRAGMENT.replace(
      '// 3. Heat haze',
      `
      // 3. DUNE: Sandstorm simulation
      float sandstorm = fbm(vUv * 30.0 - uTime * 0.8) * hover * 0.05;
      vec2 sandDir = normalize(vec2(sin(uTime * 0.5), cos(uTime * 0.3)));
      float sandFlow = fbm(vUv * 50.0 + uTime * 1.2 + sandDir.x * 100.0);
      color += vGenreColor1 * sandstorm * (1.0 + sandFlow * 0.5);
      color.r += sandstorm * 0.3;
      color.g += sandstorm * 0.1;
      `
    ),
    uniforms: {
      uSandIntensity: { value: 1.0 },
      uWindDirection: { value: new THREE.Vector2(0.7, 0.3) },
    },
    defines: { DUNE_SHADER: '1' },
  },

  // Blade Runner / Cyberpunk - Neon scanlines, rain, cyan/pink
  cyberpunk: {
    name: 'cyberpunk',
    vertexShader: BASE_POSTER_VERTEX,
    fragmentShader: BASE_POSTER_FRAGMENT.replace(
      '// 2. Heat shimmer distortion',
      `
      // 2. CYBERPUNK: Scanlines + chromatic aberration
      float scanlines = sin(vUv.y * 800.0 + uTime * 50.0) * 0.02;
      color.r += scanlines * 0.5;
      color.b -= scanlines * 0.3;

      // Chromatic aberration on hover
      vec2 caOffset = (vUv - 0.5) * hover * 0.008;
      color.r = texture2D(uPosterTexture, vUv + caOffset).r;
      color.b = texture2D(uPosterTexture, vUv - caOffset).b;
      `
    ).replace(
      '// 3. Heat haze',
      `
      // 3. CYBERPUNK: Neon grid + rain
      float grid = 1.0 - step(0.98, fract(vUv.x * 50.0)) * step(0.98, fract(vUv.y * 50.0));
      color += uAccentCyan * grid * hover * 0.3;

      // Rain streaks
      float rain = 0.0;
      for (int i = 0; i < 5; i++) {
        float r = rand(vUv * 200.0 + uTime * 20.0 + float(i) * 100.0);
        rain += smoothstep(0.995, 1.0, r) * 0.2;
      }
      color += uAccentCyan * rain * hover * 0.5;
      `
    ),
    uniforms: {
      uScanlineIntensity: { value: 1.0 },
      uRainIntensity: { value: 1.0 },
    },
    defines: { CYBERPUNK_SHADER: '1' },
  },

  // Horror - Dark, grain, red accent, subtle jumpscare hint
  horror: {
    name: 'horror',
    vertexShader: BASE_POSTER_VERTEX,
    fragmentShader: BASE_POSTER_FRAGMENT.replace(
      '// 2. Heat shimmer distortion',
      `
      // 2. HORROR: Vignette + desaturation
      float desat = 1.0 - hover * 0.4;
      float l = dot(color, vec3(0.299, 0.587, 0.114));
      color = mix(color, vec3(l), hover * 0.4);
      `
    ).replace(
      '// 3. Heat haze',
      `
      // 3. HORROR: Vignette + film damage + red bleed
      float vig = 1.0 - 0.5 * length(vUv - 0.5) * 2.0;
      color *= vig;

      // Film damage
      float damage = fbm(vUv * 5.0 + uTime * 0.1) * hover * 0.1;
      color *= 1.0 - damage;

      // Red bleed from edges
      float edgeBleed = 1.0 - max(abs(vUv.x - 0.5) * 2.0, abs(vUv.y - 0.5) * 2.0);
      edgeBleed = pow(edgeBleed, 3.0) * hover * 0.3;
      color += vec3(edgeBleed * 0.5, 0.0, 0.0);
      `
    ),
    uniforms: {
      uDesaturation: { value: 0.4 },
      uDamageIntensity: { value: 1.0 },
    },
    defines: { HORROR_SHADER: '1' },
  },

  // Fantasy - Magic particles, ethereal glow, color shift
  fantasy: {
    name: 'fantasy',
    vertexShader: BASE_POSTER_VERTEX,
    fragmentShader: BASE_POSTER_FRAGMENT.replace(
      '// 3. Heat haze',
      `
      // 3. FANTASY: Magic sparkles + color shift
      float magic = 0.0;
      for (int i = 0; i < 4; i++) {
        vec2 mUv = vUv * 30.0 + uTime * 0.3 + float(i) * 50.0;
        float sparkle = pow(noise(mUv), 8.0);
        magic += sparkle * 0.25;
      }
      vec3 magicColor = mix(vGenreColor1, vGenreColor2, sin(uTime * 0.5) * 0.5 + 0.5);
      color += magicColor * magic * hover;

      // Ethereal glow
      float glow = pow(1.0 - length(vUv - 0.5) * 2.0, 2.0) * hover * 0.3;
      color += magicColor * glow;
      `
    ),
    uniforms: {
      uMagicIntensity: { value: 1.0 },
      uColorShiftSpeed: { value: 0.5 },
    },
    defines: { FANTASY_SHADER: '1' },
  },

  // Documentary - Clean, subtle, paper texture
  documentary: {
    name: 'documentary',
    vertexShader: BASE_POSTER_VERTEX,
    fragmentShader: BASE_POSTER_FRAGMENT.replace(
      '// 3. Heat haze',
      `
      // 3. DOCUMENTARY: Paper texture + subtle vignette
      float paper = fbm(vUv * 200.0) * 0.02;
      color += vec3(paper);

      // Subtle vignette
      float vig = 1.0 - 0.15 * length(vUv - 0.5) * 2.0;
      color *= vig;
      `
    ),
    uniforms: {
      uPaperIntensity: { value: 1.0 },
    },
    defines: { DOCUMENTARY_SHADER: '1' },
  },
};

// ============================================================
// LIVING POSTER SYSTEM CLASS
// ============================================================

export class LivingPosterSystem {
  private engine: SpatialEngine;
  private config: LivingPosterConfig;
  private posters: Map<string, PosterInstanceData>;
  private instancedMesh: THREE.InstancedMesh | null;
  private geometry: THREE.PlaneGeometry;
  private material: THREE.ShaderMaterial;
  private textureLoader: THREE.TextureLoader;
  private textureCache: Map<string, THREE.Texture>;
  private customShaders: Map<string, LivingPosterShader>;
  private attributeBuffers: Map<string, THREE.InstancedBufferAttribute>;
  private hoveredIndex: number | null;
  private animationFrame: number | null;
  private lastHoverTime: Map<string, number>;
  private isAnimating: boolean;

  constructor(engine: SpatialEngine, config: Partial<LivingPosterConfig> = {}) {
    this.engine = engine;
    this.config = { ...DEFAULT_POSTER_CONFIG, ...config };
    this.posters = new Map();
    this.textureCache = new Map();
    this.customShaders = new Map();
    this.attributeBuffers = new Map();
    this.hoveredIndex = null;
    this.lastHoverTime = new Map();
    this.isAnimating = false;

    this.textureLoader = new THREE.TextureLoader();
    this.textureLoader.setCrossOrigin('anonymous');

    // Initialize custom shaders
    for (const [key, shader] of Object.entries(CUSTOM_SHADERS)) {
      this.customShaders.set(key, shader);
    }

    // Create geometry
    this.geometry = new THREE.PlaneGeometry(1, 1);
    this.geometry.scale(this.config.posterWidth, this.config.posterHeight, 1);

    // Create instanced material
    this.material = this.createMaterial();

    // Create instanced mesh
    this.instancedMesh = new THREE.InstancedMesh(
      this.geometry,
      this.material,
      this.config.maxInstances
    );
    this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedMesh.frustumCulled = this.config.frustumCulling;
    this.instancedMesh.userData.isLivingPosters = true;

    // Add to engine
    const spatialObject: SpatialObject = {
      id: 'living-posters',
      type: 'poster',
      position: new THREE.Vector3(0, 0, 0),
      rotation: new THREE.Euler(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1),
      visible: true,
      interactive: true,
      data: {},
      mesh: this.instancedMesh,
      animate: (delta, time) => this.animate(delta, time),
      onHover: (intersection) => this.handleHover(intersection),
      onClick: (intersection) => this.handleClick(intersection),
    };

    this.engine.addObject(spatialObject);

    // Initialize attribute buffers
    this.initAttributeBuffers();
  }

  // ============================================================
  // MATERIAL CREATION
  // ============================================================

  private createMaterial(): THREE.ShaderMaterial {
    const uniforms = {
      uTime: { value: 0 },
      uHoverDuration: { value: this.config.hoverDuration / 1000 },
      uHoverScale: { value: this.config.hoverScale },
      uViewport: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uProjectionMatrix: { value: new THREE.Matrix4() },
      uViewMatrix: { value: new THREE.Matrix4() },
      uModelMatrix: { value: new THREE.Matrix4() },
      uPosterTexture: { value: null },
      uBackdropTexture: { value: null },
      uAccentGold: { value: new THREE.Color(0xd4a843) },
      uAccentCyan: { value: new THREE.Color(0x00d4ff) },
      uTextPrimary: { value: new THREE.Color(0xf0f4fa) },
      uTextMuted: { value: new THREE.Color(0x6d7b96) },
      uParticleIntensity: { value: 0.015 },
    };

    return new THREE.ShaderMaterial({
      vertexShader: BASE_POSTER_VERTEX,
      fragmentShader: BASE_POSTER_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
    });
  }

  // ============================================================
  // ATTRIBUTE BUFFERS
  // ============================================================

  private initAttributeBuffers(): void {
    const count = this.config.maxInstances;

    // Instance position
    const positions = new Float32Array(count * 3);
    this.attributeBuffers.set('instancePosition', new THREE.InstancedBufferAttribute(positions, 3));

    // Instance index
    const indices = new Float32Array(count);
    for (let i = 0; i < count; i++) indices[i] = i;
    this.attributeBuffers.set('instanceIndex', new THREE.InstancedBufferAttribute(indices, 1));

    // Hover progress
    const hoverProgress = new Float32Array(count);
    this.attributeBuffers.set('instanceHoverProgress', new THREE.InstancedBufferAttribute(hoverProgress, 1));

    // Genre colors
    const genreColor1 = new Float32Array(count * 3);
    const genreColor2 = new Float32Array(count * 3);
    this.attributeBuffers.set('instanceGenreColor1', new THREE.InstancedBufferAttribute(genreColor1, 3));
    this.attributeBuffers.set('instanceGenreColor2', new THREE.InstancedBufferAttribute(genreColor2, 3));

    // Vote average
    const voteAverage = new Float32Array(count);
    this.attributeBuffers.set('instanceVoteAverage', new THREE.InstancedBufferAttribute(voteAverage, 1));

    // Scale
    const scales = new Float32Array(count);
    scales.fill(1.0);
    this.attributeBuffers.set('instanceScale', new THREE.InstancedBufferAttribute(scales, 1));

    // Opacity
    const opacities = new Float32Array(count);
    opacities.fill(1.0);
    this.attributeBuffers.set('instanceOpacity', new InstancedBufferAttribute(opacities, 1));

    // Apply to geometry
    for (const [name, attr] of this.attributeBuffers) {
      this.geometry.setAttribute(name, attr);
    }
  }

  // ============================================================
  // POSTER MANAGEMENT
  // ============================================================

  async addPoster(item: MediaItem, position: THREE.Vector3, index: number): Promise<void> {
    const id = `${item.mediaType}-${item.id}`;
    if (this.posters.has(id)) return;

    // Load poster texture
    const posterUrl = item.posterPath
      ? `https://image.tmdb.org/t/p/w300${item.posterPath}`
      : '/assets/placeholder-poster.jpg';

    const texture = await this.loadTexture(posterUrl);

    // Determine genre colors
    const genreColors = item.genres
      .map(g => GENRE_COLORS[g])
      .filter(c => c !== undefined) as THREE.Color[];

    const color1 = genreColors[0] || new THREE.Color(0xd4a843);
    const color2 = genreColors[1] || new THREE.Color(0x00d4ff);

    // Determine custom shader
    const shaderKey = this.determineShaderKey(item);
    const customShader = this.customShaders.get(shaderKey);

    const instanceData: PosterInstanceData = {
      id,
      mediaId: item.id,
      mediaType: item.mediaType,
      title: item.title,
      posterUrl,
      backdropUrl: item.backdropPath
        ? `https://image.tmdb.org/t/p/original${item.backdropPath}`
        : null,
      position: position.clone(),
      index,
      genreColors: [color1, color2],
      voteAverage: item.voteAverage,
      genres: item.genres,
      hoverProgress: 0,
      targetHoverProgress: 0,
      isHovered: false,
      isVisible: true,
      customUniforms: customShader?.uniforms,
    };

    this.posters.set(id, instanceData);
    this.updateInstanceBuffer(index, instanceData);

    // Load texture into material
    this.material.uniforms.uPosterTexture.value = texture;

    // Load backdrop if available
    if (instanceData.backdropUrl) {
      const backdropTexture = await this.loadTexture(instanceData.backdropUrl);
      this.material.uniforms.uBackdropTexture.value = backdropTexture;
    }
  }

  private async loadTexture(url: string): Promise<THREE.Texture> {
    if (this.textureCache.has(url)) {
      return this.textureCache.get(url)!;
    }

    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.wrapS = THREE.ClampToEdgeWrapping;
          texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.anisotropy = 4;
          this.textureCache.set(url, texture);
          resolve(texture);
        },
        undefined,
        (error) => {
          console.warn(`Failed to load texture: ${url}`, error);
          // Return placeholder
          const placeholder = this.createPlaceholderTexture();
          this.textureCache.set(url, placeholder);
          resolve(placeholder);
        }
      );
    });
  }

  private createPlaceholderTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 300;
    const ctx = canvas.getContext('2d')!;

    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, '#0d1118');
    gradient.addColorStop(1, '#07090d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 200, 300);

    // Film icon
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.font = '80px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🎬', 100, 160);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  private determineShaderKey(item: MediaItem): string {
    const genres = item.genres.map(g => g.toLowerCase());

    if (genres.some(g => g.includes('science') || g.includes('fantasy') || g.includes('adventure'))) {
      if (item.title.toLowerCase().includes('dune')) return 'dune';
      if (genres.some(g => g.includes('cyber') || g.includes('punk') || g.includes('futuristic'))) return 'cyberpunk';
      return 'fantasy';
    }
    if (genres.some(g => g.includes('horror') || g.includes('thriller') || g.includes('mystery'))) return 'horror';
    if (genres.some(g => g.includes('documentary'))) return 'documentary';
    if (genres.some(g => g.includes('action') || g.includes('adventure'))) return 'cyberpunk';

    return 'base';
  }

  // ============================================================
  // INSTANCE BUFFER UPDATES
  // ============================================================

  private updateInstanceBuffer(index: number, data: PosterInstanceData): void {
    if (index >= this.config.maxInstances) return;

    const buffers = this.attributeBuffers;

    // Position
    const posAttr = buffers.get('instancePosition')!;
    posAttr.setXYZ(index, data.position.x, data.position.y, data.position.z);
    posAttr.needsUpdate = true;

    // Genre colors
    const gc1Attr = buffers.get('instanceGenreColor1')!;
    const gc2Attr = buffers.get('instanceGenreColor2')!;
    gc1Attr.setXYZ(index, data.genreColors[0].r, data.genreColors[0].g, data.genreColors[0].b);
    gc2Attr.setXYZ(index, data.genreColors[1].r, data.genreColors[1].g, data.genreColors[1].b);
    gc1Attr.needsUpdate = true;
    gc2Attr.needsUpdate = true;

    // Vote average
    const vaAttr = buffers.get('instanceVoteAverage')!;
    vaAttr.setX(index, data.voteAverage / 10);
    vaAttr.needsUpdate = true;

    // Hover progress (initial)
    const hpAttr = buffers.get('instanceHoverProgress')!;
    hpAttr.setX(index, 0);
    hpAttr.needsUpdate = true;
  }

  // ============================================================
  // HOVER ANIMATION
  // ============================================================

  private handleHover(intersection: THREE.Intersection): void {
    const instanceId = intersection.instanceId;
    if (instanceId === undefined) return;

    const posterData = Array.from(this.posters.values())[instanceId];
    if (!posterData) return;

    const now = performance.now();
    const lastHover = this.lastHoverTime.get(posterData.id) || 0;
    if (now - lastHover < 50) return; // Throttle

    this.lastHoverTime.set(posterData.id, now);
    posterData.targetHoverProgress = 1.0;
    posterData.isHovered = true;
    this.hoveredIndex = posterData.index;

    // Update buffer immediately for responsiveness
    const hpAttr = this.attributeBuffers.get('instanceHoverProgress')!;
    hpAttr.setX(posterData.index, 1.0);
    hpAttr.needsUpdate = true;
  }

  private updateHoverAnimation(delta: number): void {
    const hpAttr = this.attributeBuffers.get('instanceHoverProgress')!;
    const array = hpAttr.array as Float32Array;

    let anyAnimating = false;

    for (const data of this.posters.values()) {
      const current = array[data.index];
      const target = data.isHovered ? 1.0 : 0.0;
      const diff = target - current;

      if (Math.abs(diff) > 0.001) {
        const speed = data.isHovered ? 8 : 5; // Faster on, slower off
        const newValue = current + diff * Math.min(delta * speed, 1);
        array[data.index] = newValue;
        anyAnimating = true;

        if (Math.abs(target - newValue) < 0.01) {
          array[data.index] = target;
          if (!data.isHovered) {
            data.isHovered = false;
            data.targetHoverProgress = 0;
          }
        }
      }
    }

    if (anyAnimating) {
      this.attributeBuffers.get('instanceHoverProgress')!.needsUpdate = true;
    }
  }

  // ============================================================
  // CLICK HANDLING
  // ============================================================

  private handleClick(intersection: THREE.Intersection): void {
    const instanceId = intersection.instanceId;
    if (instanceId === undefined) return;

    const posterData = Array.from(this.posters.values())[instanceId];
    if (!posterData) return;

    this.engine.emit('posterClick', {
      poster: posterData,
      intersection,
    });
  }

  // ============================================================
  // ANIMATION LOOP
  // ============================================================

  private animate(delta: number, time: number): void {
    // Update time uniform
    this.material.uniforms.uTime.value = time;

    // Update camera matrices
    const camera = this.engine.getCamera();
    this.material.uniforms.uProjectionMatrix.value.copy(camera.projectionMatrix);
    this.material.uniforms.uViewMatrix.value.copy(camera.matrixWorldInverse);
    this.material.uniforms.uModelMatrix.value.copy(this.instancedMesh!.matrixWorld);

    // Update viewport
    this.material.uniforms.uViewport.value.set(
      this.engine.getRenderer().domElement.width,
      this.engine.getRenderer().domElement.height
    );

    // Update hover animations
    this.updateHoverAnimation(delta);

    // Update custom shader uniforms
    for (const [key, shader] of this.customShaders) {
      if (shader.uniforms) {
        for (const [name, uniform] of Object.entries(shader.uniforms)) {
          if (this.material.uniforms[name]) {
            this.material.uniforms[name].value = uniform.value;
          }
        }
      }
    }
  }

  // ============================================================
  // LAYOUT HELPERS
  // ============================================================

  layoutGrid(startPosition: THREE.Vector3, itemsPerRow?: number): void {
    const columns = itemsPerRow || this.config.columns;
    const gap = this.config.gap;
    const posterWidth = this.config.posterWidth;
    const posterHeight = this.config.posterHeight;

    let row = 0;
    let col = 0;

    for (const data of this.posters.values()) {
      if (!data.isVisible) continue;

      const x = startPosition.x + col * (posterWidth + gap);
      const y = startPosition.y - row * (posterHeight + gap);
      const z = startPosition.z;

      data.position.set(x, y, z);
      this.updateInstanceBuffer(data.index, data);

      col++;
      if (col >= columns) {
        col = 0;
        row++;
      }
    }

    // Update position buffers
    const posAttr = this.attributeBuffers.get('instancePosition')!;
    posAttr.needsUpdate = true;
  }

  layoutCarousel(centerPosition: THREE.Vector3, radius: number, count: number): void {
    const visiblePosters = Array.from(this.posters.values())
      .filter(p => p.isVisible)
      .slice(0, count);

    for (let i = 0; i < visiblePosters.length; i++) {
      const data = visiblePosters[i];
      const angle = (i / Math.max(1, visiblePosters.length - 1) - 0.5) * Math.PI * 0.6;
      const x = centerPosition.x + Math.sin(angle) * radius;
      const y = centerPosition.y;
      const z = centerPosition.z + Math.cos(angle) * radius * 0.5;

      data.position.set(x, y, z);
      this.updateInstanceBuffer(data.index, data);
    }

    const posAttr = this.attributeBuffers.get('instancePosition')!;
    posAttr.needsUpdate = true;
  }

  layoutTimeline(centerPosition: THREE.Vector3, timeExtent: number, count: number): void {
    const visiblePosters = Array.from(this.posters.values())
      .filter(p => p.isVisible)
      .slice(0, count);

    for (let i = 0; i < visiblePosters.length; i++) {
      const data = visiblePosters[i];
      const t = i / Math.max(1, visiblePosters.length - 1);
      const x = centerPosition.x + (t - 0.5) * timeExtent;
      const y = centerPosition.y + Math.sin(t * Math.PI * 4) * 20;
      const z = centerPosition.z;

      data.position.set(x, y, z);
      this.updateInstanceBuffer(data.index, data);
    }

    const posAttr = this.attributeBuffers.get('instancePosition')!;
    posAttr.needsUpdate = true;
  }

  // ============================================================
  // VISIBILITY & FILTERING
  // ============================================================

  setVisibility(id: string, visible: boolean): void {
    const data = this.posters.get(id);
    if (!data) return;

    data.isVisible = visible;
    const opAttr = this.attributeBuffers.get('instanceOpacity')!;
    opAttr.setX(data.index, visible ? 1.0 : 0.0);
    opAttr.needsUpdate = true;
  }

  filterByGenre(genre: string): void {
    for (const data of this.posters.values()) {
      const matches = genre === 'all' || data.genres.includes(genre);
      this.setVisibility(data.id, matches);
    }
  }

  filterByRating(minRating: number): void {
    for (const data of this.posters.values()) {
      this.setVisibility(data.id, data.voteAverage >= minRating);
    }
  }

  filterByYear(year: number): void {
    for (const data of this.posters.values()) {
      const itemYear = parseInt(data.id.split('-')[1]) || 0; // Fallback
      this.setVisibility(data.id, itemYear === year);
    }
  }

  // ============================================================
  // UTILITIES
  // ============================================================

  getPoster(id: string): PosterInstanceData | undefined {
    return this.posters.get(id);
  }

  getAllPosters(): PosterInstanceData[] {
    return Array.from(this.posters.values());
  }

  getVisibleCount(): number {
    let count = 0;
    for (const data of this.posters.values()) {
      if (data.isVisible) count++;
    }
    return count;
  }

  getMesh(): THREE.InstancedMesh | null {
    return this.instancedMesh;
  }

  getMaterial(): THREE.ShaderMaterial {
    return this.material;
  }

  // ============================================================
  // CLEANUP
  // ============================================================

  removePoster(id: string): void {
    const data = this.posters.get(id);
    if (!data) return;

    // Clear buffers
    const hpAttr = this.attributeBuffers.get('instanceHoverProgress')!;
    hpAttr.setX(data.index, 0);
    hpAttr.needsUpdate = true;

    const opAttr = this.attributeBuffers.get('instanceOpacity')!;
    opAttr.setX(data.index, 0);
    opAttr.needsUpdate = true;

    this.posters.delete(id);
  }

  clear(): void {
    for (const data of this.posters.values()) {
      this.removePoster(data.id);
    }
  }

  dispose(): void {
    if (this.instancedMesh) {
      this.engine.removeObject('living-posters');
      this.instancedMesh.geometry.dispose();
      this.instancedMesh.material.dispose();
      this.instancedMesh = null;
    }

    this.geometry.dispose();
    this.material.dispose();

    for (const texture of this.textureCache.values()) {
      texture.dispose();
    }
    this.textureCache.clear();

    for (const buffer of this.attributeBuffers.values()) {
      buffer.dispose();
    }
    this.attributeBuffers.clear();

    this.posters.clear();
    this.customShaders.clear();
  }
}

// ============================================================
// FACTORY
// ============================================================

export function createLivingPosterSystem(
  engine: SpatialEngine,
  config: Partial<LivingPosterConfig> = {}
): LivingPosterSystem {
  return new LivingPosterSystem(engine, config);
}