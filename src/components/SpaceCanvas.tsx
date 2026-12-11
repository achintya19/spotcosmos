import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SPACE_IMAGES, type CategoryId } from '../data/spaceData';

export type AnimationSpeedMode = 'nebula' | 'warp' | 'calm' | 'paused';

interface SpaceCanvasProps {
  activeCategory: CategoryId | 'all';
  speedMode: AnimationSpeedMode;
}

interface TailParticleMeta {
  age: number;
  maxAge: number;
  speed: number;
  spreadY: number;
  spreadZ: number;
  curveBias: number;
  isIon: boolean;
}

interface DistantMeteor {
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  positions: Float32Array;
  startPos: THREE.Vector3;
  velocity: THREE.Vector3;
  length: number;
  active: boolean;
  age: number;
  duration: number;
  cooldown: number;
}

// Pre-allocated math helpers (zero GC inside animation tick)
const _targetCameraPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _cometPos = new THREE.Vector3();
const _cometNextPos = new THREE.Vector3();
const _cometVelDir = new THREE.Vector3();
const _tailDir = new THREE.Vector3();
const _toCamera = new THREE.Vector3();
const _tailUp = new THREE.Vector3();
const _tailNormal = new THREE.Vector3();
const _sunDir = new THREE.Vector3(-0.62, -0.42, 0.25).normalize();
const _tailRotMatrix = new THREE.Matrix4();
const _tailQuat = new THREE.Quaternion();

// Subtle camera framing offsets per category while preserving the deep-space vista & distant comet
const CATEGORY_CAMERA_BIAS: Record<CategoryId | 'all', [number, number, number]> = {
  all: [0, 0, 0],
  missions: [-1.8, 0.9, -1.0],
  'solar-system': [1.2, 1.4, 0.8],
  'deep-universe': [2.0, -0.8, -1.5],
  observatories: [-1.6, 1.2, 0.6],
  'human-spaceflight': [1.0, -0.9, -1.2],
};

/**
 * Generates an instant high-detail procedural deep-space fallback canvas texture
 * so frame 0 renders seamlessly while the 8K astrophotography panorama decodes.
 */
function createProceduralDeepSpaceFallback(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 576;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#02040a';
  ctx.fillRect(0, 0, width, height);

  // Subtle diagonal Milky Way stardust band
  ctx.save();
  ctx.translate(width * 0.5, height * 0.52);
  ctx.rotate(-0.14);
  const bandGrad = ctx.createLinearGradient(0, -130, 0, 130);
  bandGrad.addColorStop(0, 'rgba(10, 18, 34, 0)');
  bandGrad.addColorStop(0.32, 'rgba(32, 54, 84, 0.24)');
  bandGrad.addColorStop(0.5, 'rgba(128, 114, 96, 0.22)');
  bandGrad.addColorStop(0.68, 'rgba(28, 48, 76, 0.22)');
  bandGrad.addColorStop(1, 'rgba(10, 18, 34, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(-width * 0.7, -140, width * 1.4, 280);
  ctx.restore();

  // Pinpoint deterministic-feel star scatter
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() < 0.92 ? 0.5 + Math.random() * 0.65 : 1.1 + Math.random() * 0.7;
    const alpha = 0.25 + Math.random() * 0.75;
    const tintRoll = Math.random();
    ctx.fillStyle =
      tintRoll < 0.35
        ? `rgba(196, 224, 255, ${alpha})`
        : tintRoll < 0.78
          ? `rgba(248, 251, 255, ${alpha})`
          : `rgba(255, 229, 196, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Custom GLSL shader for the high-resolution photographic deep-space backdrop.
 * Blends smoothly from the instant procedural fallback to the photographic panorama
 * and adds delicate micro-contrast without losing deep-black space fidelity.
 */
function createDeepSpacePanoramaMaterial(
  fallbackTex: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFallbackMap: { value: fallbackTex },
      uPhotoMap: { value: fallbackTex },
      uPhotoMix: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uFallbackMap;
      uniform sampler2D uPhotoMap;
      uniform float uPhotoMix;
      uniform float uTime;

      varying vec2 vUv;

      void main() {
        // Very subtle celestial breathing zoom so the high-res background stays razor sharp
        vec2 centered = vUv - vec2(0.5);
        float zoom = 0.965 - sin(uTime * 0.025) * 0.008;
        vec2 sampleUv = centered * zoom + vec2(0.5);

        vec3 fallbackCol = texture2D(uFallbackMap, sampleUv).rgb;
        vec3 photoCol = texture2D(uPhotoMap, sampleUv).rgb;
        vec3 col = mix(fallbackCol, photoCol, uPhotoMix);

        // Preserve rich obsidian space blacks while lifting crisp starlight & Milky Way dust detail
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = pow(max(col, vec3(0.0)), vec3(1.04)) * 1.12;
        col += vec3(0.004, 0.009, 0.018) * smoothstep(0.02, 0.35, lum);

        // Gentle edge darkening for seamless framing
        float edgeDist = length(centered * vec2(1.12, 1.28));
        float vignette = 1.0 - smoothstep(0.52, 0.96, edgeDist) * 0.42;

        gl_FragColor = vec4(col * vignette, 1.0);
      }
    `,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/**
 * Custom GLSL shader for multi-magnitude pinpoint astronomical stars with
 * Airy-disk falloff, subtle scintillation, and crisp 4-point diffraction spikes on bright stars.
 */
function createPinpointStarMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uPixelRatio: { value: pixelRatio },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPixelRatio;

      attribute float aSize;
      attribute vec3 aColor;
      attribute float aPhase;
      attribute float aTwinkleSpeed;
      attribute float aSpike;

      varying vec3 vColor;
      varying float vTwinkle;
      varying float vSpike;

      void main() {
        vColor = aColor;
        vSpike = aSpike;

        // Subtle physical scintillation (stronger on smaller/fainter stars)
        float wave = 0.5 + 0.5 * sin(uTime * aTwinkleSpeed + aPhase);
        vTwinkle = mix(0.76, 1.16, wave);

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(8.0, -mvPosition.z);
        gl_PointSize = clamp(aSize * uPixelRatio * (115.0 / dist), 1.0, 26.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      varying float vSpike;

      void main() {
        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        // Razor-sharp Airy star core + delicate optical bloom halo
        float core = exp(-r2 * 44.0);
        float halo = exp(-r2 * 8.5) * 0.28;

        // Authentic 4-point Hubble/JWST diffraction spikes only for brightest magnitude stars
        float spikeH = exp(-abs(p.y) * 52.0) * exp(-abs(p.x) * 6.5);
        float spikeV = exp(-abs(p.x) * 52.0) * exp(-abs(p.y) * 6.5);
        float spikes = (spikeH + spikeV) * 0.42 * vSpike;

        float intensity = (core + halo + spikes) * vTwinkle;
        vec3 finalCol = mix(vColor, vec3(1.0), clamp(core * 0.72, 0.0, 1.0)) * intensity;
        float alpha = clamp(intensity, 0.0, 1.0);
        if (alpha < 0.01) discard;

        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Custom GLSL volumetric interstellar dust & faint nebula veil shader for 3D parallax depth.
 */
function createNebulaVeilMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          val += amp * noise(p);
          p = p * 2.02 + vec2(1.7, 9.2);
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        vec2 uv = vUv;
        float t = uTime * 0.012;

        float n1 = fbm(uv * vec2(3.4, 2.2) + vec2(t, -t * 0.5));
        float n2 = fbm(uv * vec2(5.2, 3.6) - vec2(t * 0.7, t * 0.4) + n1 * 0.8);

        float edgeFade = smoothstep(0.0, 0.25, uv.x) * smoothstep(1.0, 0.75, uv.x)
                       * smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.75, uv.y);

        float cloud = smoothstep(0.46, 0.82, n2) * edgeFade;
        vec3 slateBlue = vec3(0.14, 0.28, 0.48);
        vec3 warmDust = vec3(0.42, 0.34, 0.26);
        vec3 col = mix(slateBlue, warmDust, smoothstep(0.35, 0.72, n1));

        float alpha = cloud * 0.14;
        if (alpha < 0.002) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Custom GLSL shader for the distant comet's glowing nucleus & asymmetric icy coma.
 */
function createCometComaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uFade: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uFade;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv - vec2(0.5);
        float r = length(p) * 2.0;
        if (r > 1.0) discard;

        // Pinpoint brilliant icy nucleus + soft cyan-white inner coma + subtle outer outgassing halo
        float nucleus = exp(-r * r * 68.0);
        float innerComa = exp(-r * r * 11.5) * 0.85;
        float outerHalo = exp(-r * r * 3.6) * 0.36;
        float shimmer = 0.94 + 0.06 * sin(uTime * 3.1 + r * 8.0);

        vec3 coreCol = vec3(1.0, 0.99, 0.96);
        vec3 comaCol = vec3(0.68, 0.91, 1.0);
        vec3 haloCol = vec3(0.32, 0.66, 0.98);

        vec3 col = coreCol * nucleus * 1.45 + comaCol * innerComa + haloCol * outerHalo;
        float alpha = clamp((nucleus + innerComa + outerHalo) * shimmer * uFade, 0.0, 1.0);
        if (alpha < 0.004) discard;

        gl_FragColor = vec4(col * uFade, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Custom GLSL shader for the distant comet's dual tails:
 * - Ion (plasma) tail: slender, straight, luminous icy-cyan with faint animated solar-wind filaments.
 * - Dust tail: gently curving, slightly broader pale silver-gold haze tapering into deep space.
 */
function createCometTailMaterial(
  headColorHex: number,
  midColorHex: number,
  curvature: number,
  spreadFactor: number,
  intensity: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0.0 },
      uFade: { value: 1.0 },
      uHeadColor: { value: new THREE.Color(headColorHex) },
      uMidColor: { value: new THREE.Color(midColorHex) },
      uCurvature: { value: curvature },
      uSpread: { value: spreadFactor },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uFade;
      uniform vec3 uHeadColor;
      uniform vec3 uMidColor;
      uniform float uCurvature;
      uniform float uSpread;
      uniform float uIntensity;

      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        // vUv.x = 0 at comet coma -> 1 at distant tail tip
        float x = vUv.x;
        // Subtle parabolic curvature for dust tail; near-zero for straight plasma ion tail
        float centerY = 0.5 + uCurvature * x * x;
        float width = mix(0.045, uSpread, pow(x, 0.72));
        float distY = abs(vUv.y - centerY) / max(0.001, width);

        // Smooth Gaussian cross-section
        float crossProfile = exp(-distY * distY * 3.4);

        // Smooth onset at coma + graceful exponential taper to tail tip
        float headOnset = smoothstep(0.0, 0.055, x);
        float lengthFalloff = pow(1.0 - x, 1.85) * exp(-x * 1.15);

        // Delicate animated solar-wind streamers flowing outward from the coma
        float streamA = noise(vec2(x * 7.5 - uTime * 0.42, (vUv.y - centerY) * 18.0));
        float streamB = noise(vec2(x * 14.0 - uTime * 0.75, (vUv.y - centerY) * 28.0 + 4.2));
        float filaments = 0.68 + 0.32 * (streamA * 0.65 + streamB * 0.35);

        float alpha = crossProfile * headOnset * lengthFalloff * filaments * uIntensity * uFade;
        if (alpha < 0.003) discard;

        vec3 col = mix(uHeadColor, uMidColor, smoothstep(0.06, 0.65, x));
        gl_FragColor = vec4(col * alpha * 1.35, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Evaluates the distant comet's graceful curved trajectory far in deep space.
 * u in [0, 1] sweeps slowly from the far upper-right quadrant across the upper sky to the far upper-left.
 */
function evaluateCometPosition(u: number, target: THREE.Vector3) {
  const x = THREE.MathUtils.lerp(38, -38, u);
  const arcY = Math.sin(u * Math.PI) * 6.5;
  const y = THREE.MathUtils.lerp(18.5, 8.5, u) + arcY;
  const z = -78 - Math.sin(u * Math.PI) * 7.5 - u * 3.5;
  target.set(x, y, z);
}

export function SpaceCanvas({ activeCategory, speedMode }: SpaceCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const speedModeRef = useRef<AnimationSpeedMode>(speedMode);
  const categoryRef = useRef<CategoryId | 'all'>(activeCategory);

  useEffect(() => {
    speedModeRef.current = speedMode;
  }, [speedMode]);

  useEffect(() => {
    categoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL (SwiftShader/llvmpipe/WARP) strictly for rendering cost & frame pacing
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.0016);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.2,
      500
    );
    camera.position.set(0, 1.2, 28);

    const disposables: { dispose: () => void }[] = [];
    const textureLoader = new THREE.TextureLoader();

    // =========================================================================
    // 1. ULTRA-HIGH-RESOLUTION DEEP-SPACE PANORAMA BACKDROP
    // =========================================================================
    const fallbackPanoramaTex = createProceduralDeepSpaceFallback(maxAnisotropy);
    const panoramaMat = createDeepSpacePanoramaMaterial(fallbackPanoramaTex);
    // Wide plane deep in space that covers ultrawide desktop & tall mobile viewports seamlessly
    const panoramaGeo = new THREE.PlaneGeometry(340, 192, 1, 1);
    const panoramaMesh = new THREE.Mesh(panoramaGeo, panoramaMat);
    panoramaMesh.position.set(0, 0, -135);
    scene.add(panoramaMesh);
    disposables.push(fallbackPanoramaTex, panoramaGeo, panoramaMat);

    let photoLoaded = false;
    let photoFade = 0;

    textureLoader.load(SPACE_IMAGES.deepSpacePanorama, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      panoramaMat.uniforms.uPhotoMap.value = tex;
      photoLoaded = true;
      disposables.push(tex);
    });

    // =========================================================================
    // 2. SUBTLE 3D VOLUMETRIC INTERSTELLAR NEBULA VEILS
    // =========================================================================
    const nebulaMat = createNebulaVeilMaterial();
    const nebulaGeo = new THREE.PlaneGeometry(220, 125, 1, 1);
    const nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebulaMesh.position.set(0, -2, -96);
    scene.add(nebulaMesh);
    disposables.push(nebulaGeo, nebulaMat);

    // =========================================================================
    // 3. 4,600 PINPOINT MULTI-DEPTH ASTRONOMICAL STARFIELD (CUSTOM GLSL)
    // =========================================================================
    const starCount = 4600;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    const starTwinkleSpeeds = new Float32Array(starCount);
    const starSpikes = new Float32Array(starCount);

    // Authentic Harvard O/B/A/F/G/K/M stellar spectral palette
    const spectralPalette = [
      new THREE.Color(0x9ec5ff), // B-type icy blue
      new THREE.Color(0xcce2ff), // A-type blue-white
      new THREE.Color(0xf8fbff), // F-type pure white
      new THREE.Color(0xfff4e0), // G-type warm ivory
      new THREE.Color(0xffdcb2), // K-type pale gold
      new THREE.Color(0xffc39c), // M-type soft amber
    ];

    for (let i = 0; i < starCount; i++) {
      // Three depth shells: distant micro-dust stars, mid-field clusters, near crisp pinpoint stars
      const depthBand = Math.random();
      const z =
        depthBand < 0.62
          ? -125 + Math.random() * 45
          : depthBand < 0.90
            ? -80 + Math.random() * 52
            : -28 + Math.random() * 34;

      // Spread proportional to distance so stars evenly fill wide & tall viewports
      const depthScale = (28 - z) / 60;
      const x = (Math.random() - 0.5) * 140 * Math.max(0.75, depthScale);
      const y = (Math.random() - 0.5) * 86 * Math.max(0.75, depthScale);

      starPositions[i * 3] = x;
      starPositions[i * 3 + 1] = y;
      starPositions[i * 3 + 2] = z;

      const c = spectralPalette[Math.floor(Math.random() * spectralPalette.length)];
      const magRoll = Math.random();
      const isBrightBeacon = magRoll > 0.968;
      const brightness = isBrightBeacon
        ? 0.92 + Math.random() * 0.2
        : 0.34 + Math.pow(Math.random(), 1.6) * 0.62;

      starColors[i * 3] = c.r * brightness;
      starColors[i * 3 + 1] = c.g * brightness;
      starColors[i * 3 + 2] = c.b * brightness;

      starSizes[i] = isBrightBeacon
        ? 4.6 + Math.random() * 2.8
        : 1.15 + Math.pow(Math.random(), 2.2) * 2.5;
      starPhases[i] = Math.random() * Math.PI * 2;
      starTwinkleSpeeds[i] = 0.55 + Math.random() * 1.9;
      starSpikes[i] = isBrightBeacon ? 1.0 : 0.0;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
    starGeo.setAttribute('aTwinkleSpeed', new THREE.BufferAttribute(starTwinkleSpeeds, 1));
    starGeo.setAttribute('aSpike', new THREE.BufferAttribute(starSpikes, 1));

    const starMat = createPinpointStarMaterial(pixelRatio);
    const starField = new THREE.Points(starGeo, starMat);
    starField.frustumCulled = false;
    scene.add(starField);
    disposables.push(starGeo, starMat);

    // =========================================================================
    // 4. SMALL DISTANT COMET FAR IN DEEP SPACE (COMPOSITE 5-PART MODEL)
    // =========================================================================
    const cometRoot = new THREE.Group();
    scene.add(cometRoot);

    // Part A: Glowing Nucleus & Compact Cyan-White Coma
    const comaGeo = new THREE.PlaneGeometry(3.4, 3.4, 1, 1);
    const comaMat = createCometComaMaterial();
    const comaMesh = new THREE.Mesh(comaGeo, comaMat);
    cometRoot.add(comaMesh);
    disposables.push(comaGeo, comaMat);

    // Part B: Tail Orientation Pivot (aligns local +X along the anti-solar / trailing tail vector)
    const cometTailPivot = new THREE.Group();
    cometRoot.add(cometTailPivot);

    // Part C: Slender Straight Blue Ion (Plasma) Tail (starts at local x = 0 -> extends to +16)
    const ionTailLength = 16.5;
    const ionTailGeo = new THREE.PlaneGeometry(ionTailLength, 2.2, 1, 1);
    ionTailGeo.translate(ionTailLength * 0.5, 0, 0);
    const ionTailMat = createCometTailMaterial(0xdcf6ff, 0x3b82f6, 0.015, 0.24, 0.92);
    const ionTailMesh = new THREE.Mesh(ionTailGeo, ionTailMat);
    cometTailPivot.add(ionTailMesh);
    disposables.push(ionTailGeo, ionTailMat);

    // Part D: Slightly Curved Pale Silver-Gold Dust Tail (diverges ~9 deg from ion tail)
    const dustTailLength = 13.5;
    const dustTailGeo = new THREE.PlaneGeometry(dustTailLength, 3.8, 1, 1);
    dustTailGeo.translate(dustTailLength * 0.5, 0, -0.05);
    const dustTailMat = createCometTailMaterial(0xfff8eb, 0x9ab3cc, 0.14, 0.42, 0.56);
    const dustTailMesh = new THREE.Mesh(dustTailGeo, dustTailMat);
    dustTailMesh.rotation.z = 0.13;
    cometTailPivot.add(dustTailMesh);
    disposables.push(dustTailGeo, dustTailMat);

    // Part E: Shimmering Outgassed Micro-Dust & Ice Particles streaming off the distant comet
    const tailParticleCount = 260;
    const tailParticlePos = new Float32Array(tailParticleCount * 3);
    const tailParticleCol = new Float32Array(tailParticleCount * 3);
    const tailParticleSizes = new Float32Array(tailParticleCount);
    const tailParticlePhases = new Float32Array(tailParticleCount);
    const tailParticleSpeeds = new Float32Array(tailParticleCount);
    const tailParticleSpikes = new Float32Array(tailParticleCount);
    const tailMeta: TailParticleMeta[] = [];

    for (let i = 0; i < tailParticleCount; i++) {
      const isIon = i % 2 === 0;
      const maxAge = 1.6 + Math.random() * 2.6;
      tailMeta.push({
        age: Math.random() * maxAge,
        maxAge,
        speed: isIon ? 4.4 + Math.random() * 2.6 : 2.6 + Math.random() * 1.8,
        spreadY: (Math.random() - 0.5) * (isIon ? 0.34 : 0.72),
        spreadZ: (Math.random() - 0.5) * 0.35,
        curveBias: isIon ? 0.04 : 0.36 + Math.random() * 0.25,
        isIon,
      });

      tailParticleSizes[i] = isIon ? 0.9 + Math.random() * 1.1 : 1.0 + Math.random() * 1.3;
      tailParticlePhases[i] = Math.random() * Math.PI * 2;
      tailParticleSpeeds[i] = 1.6 + Math.random() * 2.2;
      tailParticleSpikes[i] = 0.0;
    }

    const tailParticleGeo = new THREE.BufferGeometry();
    tailParticleGeo.setAttribute('position', new THREE.BufferAttribute(tailParticlePos, 3));
    tailParticleGeo.setAttribute('aColor', new THREE.BufferAttribute(tailParticleCol, 3));
    tailParticleGeo.setAttribute('aSize', new THREE.BufferAttribute(tailParticleSizes, 1));
    tailParticleGeo.setAttribute('aPhase', new THREE.BufferAttribute(tailParticlePhases, 1));
    tailParticleGeo.setAttribute('aTwinkleSpeed', new THREE.BufferAttribute(tailParticleSpeeds, 1));
    tailParticleGeo.setAttribute('aSpike', new THREE.BufferAttribute(tailParticleSpikes, 1));

    const tailParticleMat = createPinpointStarMaterial(pixelRatio);
    const tailParticles = new THREE.Points(tailParticleGeo, tailParticleMat);
    tailParticles.frustumCulled = false;
    cometTailPivot.add(tailParticles);
    disposables.push(tailParticleGeo, tailParticleMat);

    // =========================================================================
    // 5. OCCASIONAL ULTRA-FAINT DISTANT MICRO-METEORS
    // =========================================================================
    const meteors: DistantMeteor[] = [];
    for (let i = 0; i < 2; i++) {
      const positions = new Float32Array(6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0xdbeeff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geo, mat);
      line.frustumCulled = false;
      scene.add(line);
      disposables.push(geo, mat);

      meteors.push({
        line,
        material: mat,
        positions,
        startPos: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        length: 4.5,
        active: false,
        age: 0,
        duration: 1.1,
        cooldown: 6 + i * 11,
      });
    }

    function spawnMeteor(m: DistantMeteor) {
      const side = Math.random() < 0.5 ? 1 : -1;
      m.startPos.set(
        side * (16 + Math.random() * 44),
        6 + Math.random() * 26,
        -78 - Math.random() * 34
      );
      m.velocity
        .set(-side * (24 + Math.random() * 14), -(10 + Math.random() * 10), 0)
        .normalize()
        .multiplyScalar(38 + Math.random() * 18);
      m.length = 3.2 + Math.random() * 2.8;
      m.age = 0;
      m.duration = 0.75 + Math.random() * 0.55;
      m.active = true;
    }

    // Pre-warm GPU shaders once on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let mouseX = 0;
    let mouseY = 0;
    let scrollY = window.scrollY;
    let contextLost = false;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const nextRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextRatio);
      renderer.setSize(w, h);
      starMat.uniforms.uPixelRatio.value = nextRatio;
      tailParticleMat.uniforms.uPixelRatio.value = nextRatio;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };

    const handleContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastNow = performance.now();
    // Start with the distant comet gracefully positioned in the upper-right deep-space sky
    let elapsed = 0;
    const COMET_PERIOD_SEC = 78;
    const COMET_START_PHASE = 0.21;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const rawDt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!contextLost) {
        const mode = prefersReducedMotion ? 'paused' : speedModeRef.current;
        const timeScale =
          mode === 'paused' ? 0 : mode === 'warp' ? 3.2 : mode === 'calm' ? 0.42 : 1.0;
        const dt = rawDt * timeScale;
        elapsed += dt;

        // Smooth fade-in of the ultra-high-resolution photographic deep-space panorama
        if (photoLoaded && photoFade < 1) {
          photoFade = Math.min(1, photoFade + rawDt * 1.8);
          panoramaMat.uniforms.uPhotoMix.value = photoFade;
        }

        // Update deep-space shaders
        panoramaMat.uniforms.uTime.value = elapsed;
        nebulaMat.uniforms.uTime.value = elapsed;
        starMat.uniforms.uTime.value = elapsed;
        tailParticleMat.uniforms.uTime.value = elapsed;

        // Imperceptibly slow cosmic drift across the 3D starfield
        starField.rotation.y = Math.sin(elapsed * 0.009) * 0.045;
        starField.rotation.x = Math.cos(elapsed * 0.007) * 0.022;
        nebulaMesh.position.x = Math.sin(elapsed * 0.025) * 4.0;

        // Update small distant comet along its vast curved deep-space trajectory
        const cometU = (COMET_START_PHASE + elapsed / COMET_PERIOD_SEC) % 1;
        evaluateCometPosition(cometU, _cometPos);
        evaluateCometPosition((cometU + 0.004) % 1, _cometNextPos);
        cometRoot.position.copy(_cometPos);

        // Smooth fade near far entry/exit edges so the loop is completely invisible
        const cometFade =
          THREE.MathUtils.smoothstep(cometU, 0.0, 0.08) *
          (1 - THREE.MathUtils.smoothstep(cometU, 0.92, 1.0));

        // Compute realistic tail vector (pointing away from distant sun + subtle orbital drag)
        _cometVelDir.subVectors(_cometNextPos, _cometPos).normalize();
        _tailDir.copy(_sunDir).multiplyScalar(-0.62).addScaledVector(_cometVelDir, -0.78).normalize();

        // Cylindrical billboard basis: +X = tail axis, +Y = broadside width, +Z = facing camera
        _toCamera.subVectors(camera.position, _cometPos).normalize();
        _tailUp.crossVectors(_toCamera, _tailDir);
        if (_tailUp.lengthSq() < 0.0001) {
          _tailUp.set(0, 1, 0);
        } else {
          _tailUp.normalize();
        }
        _tailNormal.crossVectors(_tailDir, _tailUp).normalize();

        _tailRotMatrix.makeBasis(_tailDir, _tailUp, _tailNormal);
        _tailQuat.setFromRotationMatrix(_tailRotMatrix);
        cometTailPivot.quaternion.copy(_tailQuat);

        // Keep coma sprite facing the camera cleanly
        comaMesh.quaternion.copy(camera.quaternion);
        comaMat.uniforms.uTime.value = elapsed;
        comaMat.uniforms.uFade.value = cometFade;
        ionTailMat.uniforms.uTime.value = elapsed;
        ionTailMat.uniforms.uFade.value = cometFade;
        dustTailMat.uniforms.uTime.value = elapsed;
        dustTailMat.uniforms.uFade.value = cometFade;

        // Update outgassed micro-particles streaming along the distant comet's tails
        for (let i = 0; i < tailParticleCount; i++) {
          const meta = tailMeta[i];
          meta.age += dt;
          if (meta.age >= meta.maxAge) {
            meta.age %= meta.maxAge;
          }
          const t = meta.age / meta.maxAge;
          const distAlong = t * meta.speed * meta.maxAge;
          const fade = Math.sin(t * Math.PI) * (1 - t * 0.55) * cometFade;

          tailParticlePos[i * 3] = distAlong;
          tailParticlePos[i * 3 + 1] =
            meta.spreadY * (0.25 + t * 2.2) + meta.curveBias * t * t * 3.1;
          tailParticlePos[i * 3 + 2] = meta.spreadZ * (0.25 + t * 1.8);

          if (meta.isIon) {
            tailParticleCol[i * 3] = 0.62 * fade;
            tailParticleCol[i * 3 + 1] = 0.88 * fade;
            tailParticleCol[i * 3 + 2] = 1.0 * fade;
          } else {
            tailParticleCol[i * 3] = 0.98 * fade;
            tailParticleCol[i * 3 + 1] = 0.94 * fade;
            tailParticleCol[i * 3 + 2] = 0.86 * fade;
          }
        }
        tailParticleGeo.attributes.position.needsUpdate = true;
        tailParticleGeo.attributes.aColor.needsUpdate = true;

        // Update rare ultra-faint distant micro-meteors
        for (let i = 0; i < meteors.length; i++) {
          const m = meteors[i];
          if (!m.active) {
            m.cooldown -= dt;
            if (m.cooldown <= 0 && timeScale > 0) {
              spawnMeteor(m);
            }
          } else {
            m.age += dt;
            const progress = m.age / m.duration;
            if (progress >= 1) {
              m.active = false;
              m.material.opacity = 0;
              m.cooldown = 12 + Math.random() * 14;
            } else {
              const hx = m.startPos.x + m.velocity.x * m.age;
              const hy = m.startPos.y + m.velocity.y * m.age;
              const hz = m.startPos.z + m.velocity.z * m.age;
              const speedLen = Math.max(0.01, m.velocity.length());
              const tx = hx - (m.velocity.x / speedLen) * m.length;
              const ty = hy - (m.velocity.y / speedLen) * m.length;
              const tz = hz - (m.velocity.z / speedLen) * m.length;

              m.positions[0] = hx;
              m.positions[1] = hy;
              m.positions[2] = hz;
              m.positions[3] = tx;
              m.positions[4] = ty;
              m.positions[5] = tz;
              m.line.geometry.attributes.position.needsUpdate = true;
              m.material.opacity = Math.sin(progress * Math.PI) * 0.42;
            }
          }
        }

        // Smooth damped camera parallax & subtle deep-space drift
        const bias = CATEGORY_CAMERA_BIAS[categoryRef.current] ?? CATEGORY_CAMERA_BIAS.all;
        const scrollRatio = Math.min(1.4, scrollY / 1800);
        const driftX = Math.sin(elapsed * 0.045) * 1.4;
        const driftY = Math.cos(elapsed * 0.038) * 0.9;

        _targetCameraPos.set(
          driftX + bias[0] + mouseX * 2.1,
          1.2 + driftY + bias[1] - mouseY * 1.4 - scrollRatio * 2.0,
          28.0 + bias[2] + scrollRatio * 2.2
        );

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCameraPos.x, 2.0, rawDt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCameraPos.y, 2.0, rawDt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCameraPos.z, 2.0, rawDt);

        _lookTarget.set(mouseX * 0.65, -scrollRatio * 0.7, -40);
        camera.lookAt(_lookTarget);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none w-full h-full overflow-hidden bg-[#02040A]"
    />
  );
}
