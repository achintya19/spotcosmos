import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Gauge,
  Globe,
  Info,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import {
  SOLAR_BODIES_3D,
  SOLAR_BODY_MAP,
  type CelestialBody3D,
  type CelestialBodyId,
} from '../data/solarSystem3DData';
import {
  createAtmosphereMaterial,
  createMoonTextures,
  createPlanetaryRingTexture,
  createPlanetTextures,
  createRadialGlowTexture,
  createSolarPhotosphereMaterial,
  enhanceEarthNightLightsMaterial,
  enhanceRingPlanetShadowReceiver,
  enhanceSaturnRingShadowReceiver,
  type SaturnShadowUniforms,
} from '../three/solarTextures';
import { ROUTES } from '../lib/routes';
import { createSeededRng } from '../utils/math';

type CameraPresetId = 'overview' | 'top' | 'inner';

const SPEED_OPTIONS = [0.25, 1, 3, 10, 25] as const;

// Pre-allocated math helpers at module scope to prevent GC in animation loop
const _worldPos = new THREE.Vector3();
const _prevWorldPos = new THREE.Vector3();
const _deltaPos = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _dummyObj = new THREE.Object3D();
const _tmpColor = new THREE.Color();
const _saturnQuat = new THREE.Quaternion();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function buildRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 128
): THREE.RingGeometry {
  const geom = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const span = outerRadius - innerRadius;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const u = Math.max(0, Math.min(1, (r - innerRadius) / span));
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geom;
}

interface MoonRuntime {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  angle: number;
  orbitSpeed: number;
  orbitRadius: number;
}

interface BodyRuntime {
  spec: CelestialBody3D;
  orbitPlane: THREE.Group;
  bodyGroup: THREE.Group;
  tiltGroup: THREE.Group;
  surfaceMesh?: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  orbitLine?: THREE.LineLoop;
  orbitMaterial?: THREE.LineBasicMaterial;
  hitProxy: THREE.Mesh;
  moons: MoonRuntime[];
  angle: number;
  prevWorldPos: THREE.Vector3;
}

interface SceneControlsApi {
  focusBody: (id: CelestialBodyId | null) => void;
  applyPreset: (preset: CameraPresetId) => void;
}

export function SolarSystem3DPage() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Partial<Record<CelestialBodyId, HTMLButtonElement | null>>>({});
  const sceneApiRef = useRef<SceneControlsApi | null>(null);

  const [selectedBodyId, setSelectedBodyId] = useState<CelestialBodyId | null>(null);
  const [infoPanelOpen, setInfoPanelOpen] = useState<boolean>(false);
  const [infoMinimized, setInfoMinimized] = useState<boolean>(false);
  const [hoveredBodyName, setHoveredBodyName] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeSpeed, setTimeSpeed] = useState<number>(1);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId | null>('overview');
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [webglUnsupported, setWebglUnsupported] = useState<boolean>(false);

  // Live mutable refs read inside the WebGL animation loop without re-creating the scene
  const simStateRef = useRef({
    selectedBodyId: null as CelestialBodyId | null,
    isPlaying: true,
    timeSpeed: 1,
    showOrbits: true,
    showLabels: true,
  });

  useEffect(() => {
    simStateRef.current.selectedBodyId = selectedBodyId;
  }, [selectedBodyId]);

  useEffect(() => {
    simStateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    simStateRef.current.timeSpeed = timeSpeed;
  }, [timeSpeed]);

  useEffect(() => {
    simStateRef.current.showOrbits = showOrbits;
  }, [showOrbits]);

  useEffect(() => {
    simStateRef.current.showLabels = showLabels;
  }, [showLabels]);

  const handleSelectBody = useCallback((id: CelestialBodyId | null) => {
    setSelectedBodyId(id);
    if (id !== null) {
      setActivePreset(null);
      setInfoPanelOpen(true);
      // On narrow/mobile screens, auto-collapse the bottom controls dock when opening
      // the non-overlapping description drawer so the 3D viewport stays tall and unobstructed.
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setDockCollapsed(true);
      }
    } else {
      setInfoPanelOpen(false);
      setActivePreset('overview');
    }
    sceneApiRef.current?.focusBody(id);
  }, []);

  const handleCameraPreset = useCallback((preset: CameraPresetId) => {
    setSelectedBodyId(null);
    setInfoPanelOpen(false);
    setInfoMinimized(false);
    setActivePreset(preset);
    sceneApiRef.current?.applyPreset(preset);
  }, []);

  const handleStepBody = useCallback(
    (direction: -1 | 1) => {
      const currentIdx = selectedBodyId
        ? SOLAR_BODIES_3D.findIndex((b) => b.id === selectedBodyId)
        : -1;
      const nextIdx =
        currentIdx === -1
          ? 0
          : (currentIdx + direction + SOLAR_BODIES_3D.length) % SOLAR_BODIES_3D.length;
      handleSelectBody(SOLAR_BODIES_3D[nextIdx].id);
    },
    [selectedBodyId, handleSelectBody]
  );

  const handleCycleSpeed = useCallback(() => {
    setTimeSpeed((curr) => {
      const idx = SPEED_OPTIONS.indexOf(curr as (typeof SPEED_OPTIONS)[number]);
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    });
  }, []);

  const handleToggleControls = useCallback(() => {
    setDockCollapsed((prev) => {
      const nextCollapsed = !prev;
      // On mobile (<1024px), expanding controls while description drawer is expanded
      // minimizes the description card so the 3D model always keeps maximum open area.
      if (!nextCollapsed && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setInfoMinimized(true);
      }
      return nextCollapsed;
    });
  }, []);

  const handleToggleInfoPanel = useCallback(() => {
    setInfoPanelOpen((prev) => {
      const nextOpen = !prev;
      if (nextOpen) {
        setInfoMinimized(false);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setDockCollapsed(true);
        }
      }
      return nextOpen;
    });
  }, []);

  const handleToggleMinimizeInfo = useCallback(() => {
    setInfoMinimized((prev) => {
      const nextMinimized = !prev;
      if (!nextMinimized && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setDockCollapsed(true);
      }
      return nextMinimized;
    });
  }, []);

  // Keyboard shortcuts: Space (Play/Pause), H (Hide/Show Controls), R/Esc (Overview)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'h' || e.key === 'H') {
        handleToggleControls();
      } else if (e.key === 'r' || e.key === 'R') {
        handleCameraPreset('overview');
      } else if (e.key === 'Escape') {
        handleCameraPreset('overview');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCameraPreset, handleToggleControls]);

  // Mount Three.js high-resolution Solar System once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const initialW = Math.max(1, container.clientWidth);
    const initialH = Math.max(1, container.clientHeight);
    renderer.setSize(initialW, initialH, false);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03050c);
    scene.fog = new THREE.FogExp2(0x03050c, 0.00135);

    // Subtle procedural studio environment for metallic/icy rim speculars
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.22;
    pmremGenerator.dispose();

    const getPortraitBoost = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      return aspect < 0.88 ? Math.min(1.55, 0.94 / Math.max(aspect, 0.45)) : 1;
    };

    const initialBoost = getPortraitBoost(initialW, initialH);
    const camera = new THREE.PerspectiveCamera(46, initialW / initialH, 0.15, 1800);
    camera.position.set(0, 56 * initialBoost, 118 * initialBoost);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = true;
    controls.minDistance = 1.65;
    controls.maxDistance = 380;
    controls.target.set(0, 0, 0);
    controls.update();

    // Lighting rig: Strong central solar PointLight + subtle cosmic fill so shadow sides remain legible
    const sunPointLight = new THREE.PointLight(0xfff6e5, 4.6, 0, 0.015);
    sunPointLight.position.set(0, 0, 0);
    if (!isSoftwareGl) {
      sunPointLight.castShadow = true;
      sunPointLight.shadow.mapSize.set(1024, 1024);
      sunPointLight.shadow.bias = -0.0005;
    }
    scene.add(sunPointLight);

    const starlightFill = new THREE.HemisphereLight(0x7ca6f0, 0x162038, 0.34);
    scene.add(starlightFill);

    const cosmicAmbient = new THREE.AmbientLight(0x1a2540, 0.22);
    scene.add(cosmicAmbient);

    // Track disposable resources for clean unmount
    const disposables: { dispose: () => void }[] = [envTarget];
    const track = <T extends { dispose: () => void }>(res: T): T => {
      disposables.push(res);
      return res;
    };

    // Hardware-GPU HDR Post-Processing with subtle optical UnrealBloomPass for the Sun
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      const renderTarget = track(
        new THREE.WebGLRenderTarget(initialW, initialH, {
          type: THREE.HalfFloatType,
          samples: 4,
        })
      );
      composer = new EffectComposer(renderer, renderTarget);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(initialW, initialH);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(initialW / 2)), Math.max(1, Math.floor(initialH / 2))),
        0.38, // subtle optical strength
        0.52, // natural solar halo spread
        0.94  // high threshold so only HDR Sun/corona & brightest sun-glints bloom
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    // 1. Deep Multi-Magnitude 3D Starfield + Galactic Milky Way Band
    const starSpriteTex = track(
      createRadialGlowTexture(
        'rgba(255,255,255,1)',
        'rgba(235,244,255,0.72)',
        'rgba(180,210,255,0.1)',
        64
      )
    );
    {
      const buildStarLayer = (count: number, size: number, opacity: number, seedOffset: number) => {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const rng = createSeededRng(202605 + seedOffset);
        const spectralPalette = [
          new THREE.Color('#9FC5FF'),
          new THREE.Color('#D8E8FF'),
          new THREE.Color('#FFFFFF'),
          new THREE.Color('#FFF2D4'),
          new THREE.Color('#FFCA92'),
        ];

        for (let i = 0; i < count; i++) {
          const isMilkyWay = rng() < 0.48;
          const r = 360 + rng() * 380;
          const theta = rng() * Math.PI * 2;
          let phi: number;
          if (isMilkyWay) {
            const spread = (rng() + rng() + rng() - 1.5) * 0.22;
            phi = Math.PI * 0.5 + spread + Math.sin(theta + 0.6) * 0.34;
          } else {
            phi = Math.acos(2 * rng() - 1);
          }

          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.cos(phi);
          positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

          const col = spectralPalette[Math.floor(rng() * spectralPalette.length)];
          const brightness = isMilkyWay ? 0.5 + rng() * 0.5 : 0.4 + rng() * 0.6;
          colors[i * 3] = col.r * brightness;
          colors[i * 3 + 1] = col.g * brightness;
          colors[i * 3 + 2] = col.b * brightness;
        }

        const starGeom = track(new THREE.BufferGeometry());
        starGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const starMat = track(
          new THREE.PointsMaterial({
            size,
            sizeAttenuation: true,
            map: starSpriteTex,
            vertexColors: true,
            transparent: true,
            opacity,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        scene.add(new THREE.Points(starGeom, starMat));
      };

      // Faint dense background stars + brighter spectral guide stars
      buildStarLayer(3400, 1.7, 0.85, 0);
      buildStarLayer(900, 3.1, 0.94, 7919);
    }

    // 2. Build Sun + 8 Planets + Textured PBR Moons + Rings + Selectable Asteroid & Kuiper Belts
    const bodyRuntimes: BodyRuntime[] = [];
    const runtimeById = new Map<CelestialBodyId, BodyRuntime>();
    const raycastProxies: THREE.Mesh[] = [];
    let solarShaderMat: THREE.ShaderMaterial | null = null;
    let sunCoronaSprite: THREE.Sprite | null = null;

    // Shared real-time uniforms for Saturn's analytical ring-to-planet & planet-to-ring shadows
    const saturnShadowUniforms: SaturnShadowUniforms = {
      uSaturnCenter: { value: new THREE.Vector3() },
      uRingNormal: { value: new THREE.Vector3(0, 1, 0) },
    };

    const sharedSphereHi = track(new THREE.SphereGeometry(1, 72, 54));
    const sharedSphereMoon = track(new THREE.SphereGeometry(1, 32, 24));
    const sharedHitSphere = track(new THREE.SphereGeometry(1, 16, 12));
    const sharedHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));

    for (const spec of SOLAR_BODIES_3D) {
      const orbitPlane = new THREE.Group();
      orbitPlane.rotation.z = THREE.MathUtils.degToRad(spec.inclinationDeg);
      scene.add(orbitPlane);

      const bodyGroup = new THREE.Group();
      orbitPlane.add(bodyGroup);

      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = THREE.MathUtils.degToRad(spec.axialTiltDeg);
      bodyGroup.add(tiltGroup);

      let surfaceMesh: THREE.Mesh | undefined;
      let cloudMesh: THREE.Mesh | undefined;
      const moonRuntimes: MoonRuntime[] = [];

      if (spec.kind !== 'belt') {
        const texSet = createPlanetTextures(spec.id, maxAnisotropy);
        track(texSet.map);
        if (texSet.normalMap) track(texSet.normalMap);
        if (texSet.bumpMap) track(texSet.bumpMap);
        if (texSet.roughnessMap) track(texSet.roughnessMap);
        if (texSet.cloudsMap) track(texSet.cloudsMap);
        if (texSet.nightLightsMap) track(texSet.nightLightsMap);

        if (spec.id === 'sun') {
          solarShaderMat = track(createSolarPhotosphereMaterial(texSet.map));
          surfaceMesh = new THREE.Mesh(sharedSphereHi, solarShaderMat);
          surfaceMesh.scale.setScalar(spec.radius);
          tiltGroup.add(surfaceMesh);

          const coronaTex = track(
            createRadialGlowTexture(
              'rgba(255, 248, 214, 0.95)',
              'rgba(255, 174, 48, 0.44)',
              'rgba(255, 96, 16, 0.08)',
              256
            )
          );
          const coronaMat = track(
            new THREE.SpriteMaterial({
              map: coronaTex,
              transparent: true,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          sunCoronaSprite = new THREE.Sprite(coronaMat);
          sunCoronaSprite.scale.setScalar(spec.radius * 4.5);
          bodyGroup.add(sunCoronaSprite);

          const outerHaloTex = track(
            createRadialGlowTexture(
              'rgba(255, 214, 128, 0.32)',
              'rgba(255, 134, 38, 0.11)',
              'rgba(180, 62, 12, 0.015)',
              256
            )
          );
          const outerHaloMat = track(
            new THREE.SpriteMaterial({
              map: outerHaloTex,
              transparent: true,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          const outerHalo = new THREE.Sprite(outerHaloMat);
          outerHalo.scale.setScalar(spec.radius * 8.4);
          bodyGroup.add(outerHalo);
        } else {
          const isGasGiant =
            spec.id === 'jupiter' ||
            spec.id === 'saturn' ||
            spec.id === 'uranus' ||
            spec.id === 'neptune';

          const normalStrength =
            spec.id === 'mercury' || spec.id === 'mars'
              ? 1.15
              : spec.id === 'earth'
                ? 0.85
                : isGasGiant
                  ? 0.35
                  : 0.45;

          const mat = track(
            new THREE.MeshStandardMaterial({
              map: texSet.map,
              normalMap: texSet.normalMap,
              normalScale: new THREE.Vector2(normalStrength, normalStrength),
              roughnessMap: texSet.roughnessMap,
              roughness: texSet.roughnessMap ? 1.0 : isGasGiant ? 0.72 : 0.88,
              metalness: spec.id === 'earth' ? 0.06 : 0.03,
            })
          );

          // Earth dark-hemisphere warm metropolitan city lights via onBeforeCompile
          if (spec.id === 'earth' && texSet.nightLightsMap) {
            enhanceEarthNightLightsMaterial(mat, texSet.nightLightsMap);
          }

          surfaceMesh = new THREE.Mesh(sharedSphereHi, mat);
          surfaceMesh.scale.setScalar(spec.radius);
          if (spec.id === 'saturn') {
            surfaceMesh.scale.set(spec.radius, spec.radius * 0.91, spec.radius);
          } else if (spec.id === 'jupiter') {
            surfaceMesh.scale.set(spec.radius, spec.radius * 0.94, spec.radius);
          }
          surfaceMesh.castShadow = !isSoftwareGl;
          surfaceMesh.receiveShadow = !isSoftwareGl;
          tiltGroup.add(surfaceMesh);

          // Earth's independent swirling 3D cloud deck
          if (spec.id === 'earth' && texSet.cloudsMap) {
            const cloudMat = track(
              new THREE.MeshStandardMaterial({
                map: texSet.cloudsMap,
                transparent: true,
                opacity: 0.92,
                roughness: 0.88,
                metalness: 0.0,
                depthWrite: false,
              })
            );
            cloudMesh = new THREE.Mesh(sharedSphereHi, cloudMat);
            cloudMesh.scale.setScalar(spec.radius * 1.018);
            tiltGroup.add(cloudMesh);
          }

          // Rayleigh / Fresnel atmospheric scattering limb (with sunset terminator glow on Earth & Mars)
          if (spec.atmosphereColor && spec.atmosphereOpacity) {
            const sunsetTint =
              spec.id === 'earth'
                ? '#FF8A42'
                : spec.id === 'mars'
                  ? '#FFB27A'
                  : undefined;
            const atmoMat = track(
              createAtmosphereMaterial(spec.atmosphereColor, spec.atmosphereOpacity, sunsetTint)
            );
            const atmoMesh = new THREE.Mesh(sharedSphereHi, atmoMat);
            atmoMesh.scale.setScalar(spec.radius * 1.056);
            tiltGroup.add(atmoMesh);
          }

          // Multi-band translucent rings with real-time analytical ring shadows on Saturn
          if (spec.rings) {
            const ringTex = track(createPlanetaryRingTexture(spec.rings.style, maxAnisotropy));
            const ringInner = spec.radius * spec.rings.innerScale;
            const ringOuter = spec.radius * spec.rings.outerScale;
            const ringGeom = track(buildRadialRingGeometry(ringInner, ringOuter, 160));
            const ringMat = track(
              new THREE.MeshStandardMaterial({
                map: ringTex,
                transparent: true,
                side: THREE.DoubleSide,
                roughness: 0.76,
                metalness: 0.04,
                depthWrite: false,
                alphaTest: 0.01,
              })
            );

            if (spec.id === 'saturn') {
              // Cast translucent multi-band ring shadows (including Cassini Division) onto Saturn
              enhanceSaturnRingShadowReceiver(
                mat,
                ringTex,
                ringInner,
                ringOuter,
                saturnShadowUniforms
              );
              // Cast Saturn's planetary eclipse shadow across the back arc of its rings
              enhanceRingPlanetShadowReceiver(ringMat, spec.radius, saturnShadowUniforms);
            }

            const ringMesh = new THREE.Mesh(ringGeom, ringMat);
            ringMesh.rotation.x = Math.PI / 2;
            ringMesh.receiveShadow = !isSoftwareGl;
            tiltGroup.add(ringMesh);
          }
        }

        // Orbiting 3D Major Moons with procedural PBR surface, normal & roughness maps
        for (const m of spec.moons) {
          const moonPlane = new THREE.Group();
          moonPlane.rotation.z = THREE.MathUtils.degToRad(m.inclinationDeg);
          bodyGroup.add(moonPlane);

          const mPts: THREE.Vector3[] = [];
          for (let seg = 0; seg < 64; seg++) {
            const a = (seg / 64) * Math.PI * 2;
            mPts.push(new THREE.Vector3(Math.cos(a) * m.orbitRadius, 0, Math.sin(a) * m.orbitRadius));
          }
          const mLineGeom = track(new THREE.BufferGeometry().setFromPoints(mPts));
          const mLineMat = track(
            new THREE.LineBasicMaterial({
              color: 0x94a3b8,
              transparent: true,
              opacity: 0.16,
            })
          );
          const mLine = new THREE.LineLoop(mLineGeom, mLineMat);
          moonPlane.add(mLine);

          const moonTex = createMoonTextures(m.id, m.color, maxAnisotropy);
          track(moonTex.map);
          track(moonTex.normalMap);
          track(moonTex.roughnessMap);

          const mMat = track(
            new THREE.MeshStandardMaterial({
              map: moonTex.map,
              normalMap: moonTex.normalMap,
              normalScale: new THREE.Vector2(0.9, 0.9),
              roughnessMap: moonTex.roughnessMap,
              roughness: 1.0,
              metalness: 0.04,
            })
          );
          const mMesh = new THREE.Mesh(sharedSphereMoon, mMat);
          mMesh.scale.setScalar(m.radius);
          mMesh.position.set(
            Math.cos(m.initialAngle) * m.orbitRadius,
            0,
            Math.sin(m.initialAngle) * m.orbitRadius
          );
          mMesh.castShadow = !isSoftwareGl;
          mMesh.receiveShadow = !isSoftwareGl;
          moonPlane.add(mMesh);

          // Subtle golden nitrogen-haze atmosphere around Titan
          if (m.id === 'titan') {
            const titanAtmoMat = track(createAtmosphereMaterial('#E8AF58', 0.36));
            const titanAtmo = new THREE.Mesh(sharedSphereMoon, titanAtmoMat);
            titanAtmo.scale.setScalar(1.08);
            mMesh.add(titanAtmo);
          }

          moonRuntimes.push({
            pivot: moonPlane,
            mesh: mMesh,
            angle: m.initialAngle,
            orbitSpeed: m.orbitSpeed,
            orbitRadius: m.orbitRadius,
          });
        }
      }

      // Precision Elliptical Planetary Orbit Ring / Belt Reference Track
      let orbitLine: THREE.LineLoop | undefined;
      let orbitMaterial: THREE.LineBasicMaterial | undefined;
      if (spec.orbitRadius > 0) {
        const segments = 192;
        const pts: THREE.Vector3[] = [];
        const a = spec.orbitRadius;
        const b = a * Math.sqrt(1 - spec.eccentricity * spec.eccentricity);
        const cOffset = a * spec.eccentricity;
        for (let i = 0; i < segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(theta) * a - cOffset, 0, Math.sin(theta) * b));
        }
        const lineGeom = track(new THREE.BufferGeometry().setFromPoints(pts));
        orbitMaterial = track(
          new THREE.LineBasicMaterial({
            color: new THREE.Color(spec.accentHex),
            transparent: true,
            opacity: spec.kind === 'belt' ? 0.1 : 0.24,
          })
        );
        orbitLine = new THREE.LineLoop(lineGeom, orbitMaterial);
        orbitPlane.add(orbitLine);
      }

      // Invisible oversized raycast proxy on layer 1 (sphere for planets/Sun, torus for belts)
      let hitProxy: THREE.Mesh;
      if (spec.kind === 'belt' && spec.beltRadii) {
        const tubeRadius = Math.max(1.8, (spec.beltRadii.outer - spec.beltRadii.inner) * 0.45);
        const beltTorusGeom = track(new THREE.TorusGeometry(spec.orbitRadius, tubeRadius, 8, 56));
        hitProxy = new THREE.Mesh(beltTorusGeom, sharedHitMat);
        hitProxy.rotation.x = Math.PI / 2;
        hitProxy.layers.set(1);
        hitProxy.userData.bodyId = spec.id;
        orbitPlane.add(hitProxy);
      } else {
        hitProxy = new THREE.Mesh(sharedHitSphere, sharedHitMat);
        hitProxy.scale.setScalar(Math.max(spec.radius * 1.55, 1.9));
        hitProxy.layers.set(1);
        hitProxy.userData.bodyId = spec.id;
        bodyGroup.add(hitProxy);
      }
      raycastProxies.push(hitProxy);

      // Position at initial orbital anomaly
      if (spec.orbitRadius > 0) {
        const a = spec.orbitRadius;
        const b = a * Math.sqrt(1 - spec.eccentricity * spec.eccentricity);
        const cOffset = a * spec.eccentricity;
        bodyGroup.position.set(
          Math.cos(spec.initialAngle) * a - cOffset,
          0,
          Math.sin(spec.initialAngle) * b
        );
      }
      bodyGroup.updateMatrixWorld(true);
      const startWorld = new THREE.Vector3();
      bodyGroup.getWorldPosition(startWorld);

      const runtime: BodyRuntime = {
        spec,
        orbitPlane,
        bodyGroup,
        tiltGroup,
        surfaceMesh,
        cloudMesh,
        orbitLine,
        orbitMaterial,
        hitProxy,
        moons: moonRuntimes,
        angle: spec.initialAngle,
        prevWorldPos: startWorld,
      };
      bodyRuntimes.push(runtime);
      runtimeById.set(spec.id, runtime);
    }

    // 3. Instanced Main Asteroid Belt (between Mars & Jupiter) + Kuiper Belt (beyond Neptune)
    let mainBeltMesh: THREE.InstancedMesh;
    let kuiperBeltMesh: THREE.InstancedMesh;
    {
      const rockGeom = track(new THREE.DodecahedronGeometry(0.16, 0));
      const posAttr = rockGeom.attributes.position;
      const rockRng = createSeededRng(1337);
      for (let i = 0; i < posAttr.count; i++) {
        const scale = 0.78 + rockRng() * 0.44;
        posAttr.setXYZ(
          i,
          posAttr.getX(i) * scale,
          posAttr.getY(i) * scale,
          posAttr.getZ(i) * scale
        );
      }
      rockGeom.computeVertexNormals();

      const rockMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.92,
          metalness: 0.08,
        })
      );

      const mainCount = 1350;
      mainBeltMesh = new THREE.InstancedMesh(rockGeom, rockMat, mainCount);
      mainBeltMesh.frustumCulled = false;
      const rng = createSeededRng(55123);
      for (let i = 0; i < mainCount; i++) {
        const angle = rng() * Math.PI * 2;
        const radius = 34.4 + rng() * 5.4;
        const y = (rng() - 0.5) * 1.9;
        _dummyObj.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        _dummyObj.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
        const s = 0.45 + Math.pow(rng(), 2.2) * 1.65;
        _dummyObj.scale.set(s * (0.8 + rng() * 0.4), s * (0.7 + rng() * 0.5), s);
        _dummyObj.updateMatrix();
        mainBeltMesh.setMatrixAt(i, _dummyObj.matrix);

        const shade = 0.42 + rng() * 0.32;
        _tmpColor.setRGB(shade * 1.08, shade * 0.98, shade * 0.88);
        mainBeltMesh.setColorAt(i, _tmpColor);
      }
      mainBeltMesh.instanceMatrix.needsUpdate = true;
      if (mainBeltMesh.instanceColor) mainBeltMesh.instanceColor.needsUpdate = true;
      scene.add(mainBeltMesh);

      const kuiperCount = 620;
      kuiperBeltMesh = new THREE.InstancedMesh(rockGeom, rockMat, kuiperCount);
      kuiperBeltMesh.frustumCulled = false;
      for (let i = 0; i < kuiperCount; i++) {
        const angle = rng() * Math.PI * 2;
        const radius = 98 + rng() * 26;
        const y = (rng() - 0.5) * 5.8;
        _dummyObj.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        _dummyObj.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
        const s = 0.55 + Math.pow(rng(), 2) * 1.75;
        _dummyObj.scale.setScalar(s);
        _dummyObj.updateMatrix();
        kuiperBeltMesh.setMatrixAt(i, _dummyObj.matrix);

        const shade = 0.44 + rng() * 0.28;
        _tmpColor.setRGB(shade * 0.86, shade * 0.96, shade * 1.15);
        kuiperBeltMesh.setColorAt(i, _tmpColor);
      }
      kuiperBeltMesh.instanceMatrix.needsUpdate = true;
      if (kuiperBeltMesh.instanceColor) kuiperBeltMesh.instanceColor.needsUpdate = true;
      scene.add(kuiperBeltMesh);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track current viewport dimensions for ResizeObserver & portrait framing
    let viewW = initialW;
    let viewH = initialH;

    // Smooth camera fly-to transition state (exponentially damped, cancelled on user drag)
    const camTransition = {
      active: false,
      targetBodyId: null as CelestialBodyId | null,
      goalPos: new THREE.Vector3(0, 56 * initialBoost, 118 * initialBoost),
      goalTarget: new THREE.Vector3(0, 0, 0),
    };

    const startFlyToBody = (id: CelestialBodyId | null) => {
      const boost = getPortraitBoost(viewW, viewH);
      if (id === null) {
        camTransition.active = true;
        camTransition.targetBodyId = null;
        camTransition.goalTarget.set(0, 0, 0);
        camTransition.goalPos.set(0, 56 * boost, 118 * boost);
        return;
      }
      const rt = runtimeById.get(id);
      if (!rt) return;
      rt.bodyGroup.getWorldPosition(_worldPos);
      camTransition.active = true;
      camTransition.targetBodyId = id;
      camTransition.goalTarget.copy(_worldPos);

      if (rt.spec.kind === 'belt') {
        // Grazing orbital view along the rocky asteroid / icy Kuiper field
        const dist = (id === 'asteroid-belt' ? 16.5 : 32) * Math.min(boost, 1.25);
        const tangentDir = _worldPos
          .clone()
          .normalize()
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.95);
        camTransition.goalPos.set(
          _worldPos.x + tangentDir.x * dist,
          _worldPos.y + dist * 0.42,
          _worldPos.z + tangentDir.z * dist
        );
        return;
      }

      const ringMult = rt.spec.rings ? rt.spec.rings.outerScale : 1;
      const dist =
        Math.max(rt.spec.radius * ringMult * 3.15, id === 'sun' ? 22 : 4.9) *
        Math.min(boost, 1.25);
      const radialDir =
        id === 'sun'
          ? new THREE.Vector3(0.45, 0.28, 0.85).normalize()
          : _worldPos.clone().normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.68);
      camTransition.goalPos.set(
        _worldPos.x + radialDir.x * dist,
        _worldPos.y + dist * 0.36,
        _worldPos.z + radialDir.z * dist
      );
    };

    const applyPreset = (preset: CameraPresetId) => {
      const boost = getPortraitBoost(viewW, viewH);
      camTransition.active = true;
      camTransition.targetBodyId = null;
      camTransition.goalTarget.set(0, 0, 0);
      if (preset === 'overview') {
        camTransition.goalPos.set(0, 56 * boost, 118 * boost);
      } else if (preset === 'top') {
        camTransition.goalPos.set(0, 178 * boost, 12);
      } else if (preset === 'inner') {
        camTransition.goalPos.set(16 * boost, 22 * boost, 42 * boost);
      }
    };

    sceneApiRef.current = {
      focusBody: startFlyToBody,
      applyPreset,
    };

    // Honor ?body=<id> deep links from global Explore search
    const requestedBody = new URLSearchParams(window.location.search).get('body');
    if (requestedBody && SOLAR_BODY_MAP.has(requestedBody as CelestialBodyId)) {
      const validId = requestedBody as CelestialBodyId;
      setSelectedBodyId(validId);
      setInfoPanelOpen(true);
      setActivePreset(null);
      if (window.innerWidth < 1024) {
        setDockCollapsed(true);
      }
      simStateRef.current.selectedBodyId = validId;
      startFlyToBody(validId);
    }

    const onControlStart = () => {
      camTransition.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Throttled Raycasting on layer 1 with multi-touch pinch guard
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let hoveredBodyId: CelestialBodyId | null = null;
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };
    const activePointers = new Set<number>();
    let wasMultiTouch = false;

    const updateRayMouse = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updateRayMouse(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(raycastProxies, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.bodyId as CelestialBodyId) : null;
      if (hitId !== hoveredBodyId) {
        hoveredBodyId = hitId;
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
        const spec = hitId ? SOLAR_BODY_MAP.get(hitId) : null;
        setHoveredBodyName(spec ? spec.name : null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.add(e.pointerId);
      if (activePointers.size > 1) {
        wasMultiTouch = true;
      } else {
        wasMultiTouch = false;
        pointerDownPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (wasMultiTouch) {
        if (activePointers.size === 0) wasMultiTouch = false;
        return;
      }
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 64) return; // Ignore orbit drags
      updateRayMouse(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(raycastProxies, false);
      if (hits.length > 0) {
        // Prefer direct planet/Sun hits over background belt torus hits
        const preferredHit =
          hits.find((h) => {
            const bid = h.object.userData.bodyId as CelestialBodyId;
            return SOLAR_BODY_MAP.get(bid)?.kind !== 'belt';
          }) ?? hits[0];
        const hitId = preferredHit.object.userData.bodyId as CelestialBodyId;
        setSelectedBodyId(hitId);
        setInfoPanelOpen(true);
        setActivePreset(null);
        if (window.innerWidth < 1024) {
          setDockCollapsed(true);
        }
        startFlyToBody(hitId);
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) wasMultiTouch = false;
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);

    // WebGL Context Loss Resilience
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver — seamlessly re-centers the 3D viewport when the
    // non-blocking description drawer opens/closes on mobile or desktop.
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        if (w !== viewW || h !== viewH) {
          viewW = w;
          viewH = h;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          if (composer) {
            composer.setSize(w, h);
          }
          if (bloomPass) {
            bloomPass.resolution.set(
              Math.max(1, Math.floor(w / 2)),
              Math.max(1, Math.floor(h / 2))
            );
          }
        }
      }
    });
    resizeObserver.observe(container);

    // Continuous Animation Loop with GPU-fence pacing on Software WebGL
    const clock = new THREE.Clock();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.getElapsedTime();
      const sim = simStateRef.current;
      const simDt = sim.isPlaying && !prefersReducedMotion ? dt * sim.timeSpeed : 0;

      if (solarShaderMat) {
        solarShaderMat.uniforms.uTime.value = elapsed;
      }
      if (sunCoronaSprite && !prefersReducedMotion) {
        const pulse = 1 + Math.sin(elapsed * 1.4) * 0.025;
        sunCoronaSprite.scale.setScalar(6.2 * 4.4 * pulse);
      }

      if (simDt > 0) {
        mainBeltMesh.rotation.y += simDt * 0.045;
        kuiperBeltMesh.rotation.y += simDt * 0.012;
      }

      for (const rt of bodyRuntimes) {
        rt.bodyGroup.getWorldPosition(rt.prevWorldPos);

        if (simDt > 0) {
          if (rt.spec.orbitRadius > 0) {
            // Note: belt instanced meshes rotate in +Y, which moves points clockwise in XZ (angle - dt)
            rt.angle += (rt.spec.kind === 'belt' ? -rt.spec.orbitSpeed : rt.spec.orbitSpeed) * simDt;
            const a = rt.spec.orbitRadius;
            const b = a * Math.sqrt(1 - rt.spec.eccentricity * rt.spec.eccentricity);
            const cOffset = a * rt.spec.eccentricity;
            rt.bodyGroup.position.set(
              Math.cos(rt.angle) * a - cOffset,
              0,
              Math.sin(rt.angle) * b
            );
          }

          if (rt.surfaceMesh) {
            rt.surfaceMesh.rotation.y += rt.spec.rotationSpeed * simDt;
          }
          if (rt.cloudMesh) {
            rt.cloudMesh.rotation.y += rt.spec.rotationSpeed * 1.28 * simDt;
          }

          for (const moon of rt.moons) {
            moon.angle += moon.orbitSpeed * simDt;
            moon.mesh.position.set(
              Math.cos(moon.angle) * moon.orbitRadius,
              0,
              Math.sin(moon.angle) * moon.orbitRadius
            );
            moon.mesh.rotation.y += 0.4 * simDt;
          }
        }

        if (rt.orbitLine && rt.orbitMaterial) {
          const isEmphasized =
            sim.selectedBodyId === rt.spec.id || hoveredBodyId === rt.spec.id;
          rt.orbitLine.visible = sim.showOrbits || (rt.spec.kind === 'belt' && isEmphasized);
          const baseOpacity = rt.spec.kind === 'belt' ? 0.09 : 0.22;
          rt.orbitMaterial.opacity = THREE.MathUtils.damp(
            rt.orbitMaterial.opacity,
            isEmphasized ? 0.78 : baseOpacity,
            8,
            dt
          );
        }
      }

      const focusedId = sim.selectedBodyId;
      if (focusedId) {
        const rt = runtimeById.get(focusedId);
        if (rt) {
          rt.bodyGroup.updateMatrixWorld(true);
          rt.bodyGroup.getWorldPosition(_worldPos);
          _prevWorldPos.copy(rt.prevWorldPos);
          _deltaPos.subVectors(_worldPos, _prevWorldPos);

          if (camTransition.active && camTransition.targetBodyId === focusedId) {
            camTransition.goalTarget.add(_deltaPos);
            camTransition.goalPos.add(_deltaPos);
          } else {
            controls.target.add(_deltaPos);
            camera.position.add(_deltaPos);
          }
        }
      }

      if (camTransition.active) {
        _desiredTarget.copy(camTransition.goalTarget);
        _desiredCamPos.copy(camTransition.goalPos);
        const lambda = 4.6;
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, lambda, dt);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, lambda, dt);

        if (
          camera.position.distanceTo(_desiredCamPos) < 0.08 &&
          controls.target.distanceTo(_desiredTarget) < 0.05
        ) {
          camTransition.active = false;
        }
      }

      // Update Saturn's real-time analytical ring-shadow & planet-shadow uniforms (zero GC)
      const saturnRt = runtimeById.get('saturn');
      if (saturnRt) {
        saturnRt.bodyGroup.updateMatrixWorld(true);
        saturnRt.bodyGroup.getWorldPosition(saturnShadowUniforms.uSaturnCenter.value);
        saturnRt.tiltGroup.getWorldQuaternion(_saturnQuat);
        saturnShadowUniforms.uRingNormal.value
          .set(0, 1, 0)
          .applyQuaternion(_saturnQuat)
          .normalize();
      }

      controls.update();
      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      // Update projected 2D DOM planet labels cleanly without React re-renders
      for (const rt of bodyRuntimes) {
        const el = labelElsRef.current[rt.spec.id];
        if (!el) continue;
        // Keep close-ups clean: when focused on a single planet, hide unselected belt labels
        const hideForFocus =
          rt.spec.kind === 'belt' &&
          sim.selectedBodyId !== null &&
          sim.selectedBodyId !== rt.spec.id;
        if (!sim.showLabels || hideForFocus) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        rt.bodyGroup.getWorldPosition(_projVec);
        _projVec.y += rt.spec.kind === 'belt' ? 2.4 : rt.spec.radius * 1.25 + 0.6;
        _projVec.project(camera);

        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        } else {
          const sx = (_projVec.x * 0.5 + 0.5) * viewW;
          const sy = (-_projVec.y * 0.5 + 0.5) * viewH;
          if (sx < 16 || sx > viewW - 16 || sy < 52 || sy > viewH - 56) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
            el.style.opacity = sim.selectedBodyId === rt.spec.id ? '1' : '0.84';
            el.style.pointerEvents = 'auto';
          }
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick();
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      sceneApiRef.current = null;
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (bloomPass) {
        bloomPass.dispose();
      }
      if (composer) {
        composer.dispose();
      }
      for (const res of disposables) {
        res.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const focusedBody = selectedBodyId ? SOLAR_BODY_MAP.get(selectedBodyId) ?? null : null;

  return (
    <section
      aria-label="Interactive 3D Solar System Model"
      className="flex flex-col lg:flex-row w-full h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] overflow-hidden bg-[#03050C] select-none"
    >
      {/* DEDICATED 3D WEBGL VIEWPORT (100% Unobstructed — Descriptions Render Outside This Box) */}
      <div className="relative flex-1 min-h-0 min-w-0 overflow-hidden bg-[#03050C]">
        {/* Isolated WebGL canvas mount */}
        <div ref={canvasMountRef} className="absolute inset-0 w-full h-full touch-none" />

        {/* Projected Semantic DOM Planet & Belt Labels */}
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          {SOLAR_BODIES_3D.map((body) => {
            const isSelected = selectedBodyId === body.id;
            return (
              <button
                key={body.id}
                ref={(el) => {
                  labelElsRef.current[body.id] = el;
                }}
                type="button"
                onClick={() => handleSelectBody(body.id)}
                style={{ opacity: 0, willChange: 'transform, opacity' }}
                className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium tracking-wide transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-white bg-[#0B1222]/95 border border-emerald-400/80 rounded'
                    : 'text-slate-200 hover:text-white bg-[#050812]/80 border border-white/12 rounded'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: body.accentHex }}
                />
                <span className="whitespace-nowrap">{body.name}</span>
              </button>
            );
          })}
        </div>

        {/* Fallback overlays if WebGL is unavailable or context is temporarily lost */}
        {(webglUnsupported || contextLost) && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040710]/95 px-6 text-center">
            <div className="max-w-md rounded-xl border border-white/15 bg-[#090F1E] p-8">
              <Globe className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <h1 className="font-display text-xl font-semibold text-white">
                {contextLost ? 'Restoring 3D WebGL Context' : 'WebGL 3D Viewport Unavailable'}
              </h1>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {contextLost
                  ? 'Your graphics context was interrupted. Reloading the 3D Solar System simulation...'
                  : 'Hardware-accelerated WebGL is required for the interactive 3D Solar System. You can still inspect planetary data on the Solar System page.'}
              </p>
              <a
                href={ROUTES.category('solar-system')}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-md transition-colors"
              >
                <span>Open Solar System Reference</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Minimal Single-Line Top Bar (Zero Viewport Clutter) */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2.5 min-w-0 px-3 py-1.5 rounded-lg border border-white/12 bg-[#070B16]/88">
            <h1 className="font-display text-xs sm:text-sm font-semibold text-white whitespace-nowrap truncate">
              {focusedBody ? focusedBody.name : '3D Solar System'}
            </h1>
            <span aria-hidden="true" className="text-slate-600 text-xs">
              ·
            </span>
            <span className="font-mono tabular-nums text-[11px] text-slate-300 whitespace-nowrap">
              {hoveredBodyName
                ? hoveredBodyName
                : isPlaying
                  ? `${timeSpeed}×`
                  : 'Paused'}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {focusedBody && !infoPanelOpen && (
              <button
                type="button"
                onClick={handleToggleInfoPanel}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Details</span>
              </button>
            )}
            {/* Desktop Minimized Description Pill (reclaims 100% 3D viewport width while keeping one-click expand) */}
            {focusedBody && infoPanelOpen && infoMinimized && (
              <div className="hidden lg:inline-flex items-center gap-1 p-1 rounded-lg bg-[#070B16]/95 border border-emerald-400/50 shadow-lg">
                <button
                  type="button"
                  onClick={handleToggleMinimizeInfo}
                  aria-label={`Expand ${focusedBody.name} description card`}
                  className="inline-flex items-center gap-2 min-h-[34px] px-2.5 rounded-md text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: focusedBody.accentHex }}
                  />
                  <span>{focusedBody.name}</span>
                  <span className="text-emerald-400 inline-flex items-center gap-1 ml-0.5">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Expand</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepBody(-1)}
                  aria-label="Previous celestial body"
                  className="inline-flex items-center justify-center min-h-[34px] min-w-[32px] rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepBody(1)}
                  aria-label="Next celestial body"
                  className="inline-flex items-center justify-center min-h-[34px] min-w-[32px] rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setInfoPanelOpen(false)}
                  aria-label="Close description card"
                  className="inline-flex items-center justify-center min-h-[34px] min-w-[32px] rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {focusedBody && (
              <button
                type="button"
                onClick={() => handleCameraPreset('overview')}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium text-white bg-[#070B16]/90 border border-white/15 hover:border-white/35 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Overview</span>
              </button>
            )}
          </div>
        </div>

        {/* Ergonomic Bottom Thumb-Zone Controls Dock + Always-Accessible Hide/Show Controls Button */}
        <div className="absolute bottom-[calc(0.625rem+env(safe-area-inset-bottom))] sm:bottom-4 left-1/2 z-20 w-[min(940px,calc(100%-1rem))] -translate-x-1/2 flex flex-col items-center pointer-events-none">
          {/* Always-Accessible 44px Hide / Show Controls Bar */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleControls}
              aria-expanded={!dockCollapsed}
              aria-controls="solar-3d-controls-dock"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dockCollapsed
                  ? 'rounded-full text-white bg-[#0B1326]/95 border border-emerald-400/60 hover:border-emerald-300 shadow-lg'
                  : 'rounded-t-xl text-white bg-[#090F1E]/95 border border-white/20 border-b-0 hover:bg-[#0E172E]'
              }`}
            >
              {dockCollapsed ? (
                <>
                  <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                  <span>Show Controls</span>
                  <ChevronUp className="w-4 h-4 text-emerald-400" />
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 text-slate-300" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {dockCollapsed && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause orbital motion' : 'Play orbital motion'}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-full text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors shrink-0 cursor-pointer shadow-lg"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Collapsible Main Controls Surface */}
          {!dockCollapsed && (
            <div
              id="solar-3d-controls-dock"
              className="pointer-events-auto w-full rounded-xl border border-white/15 bg-[#070B16]/95 px-2.5 sm:px-3.5 py-2.5 sm:py-3 shadow-2xl space-y-2"
            >
              {/* Row 1: Horizontally Scrollable Celestial Body & Belt Quick-Focus Selector */}
              <div
                role="tablist"
                aria-label="Select celestial body or asteroid belt"
                className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedBodyId === null}
                  onClick={() => handleCameraPreset('overview')}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 sm:px-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedBodyId === null
                      ? 'bg-white text-[#0B0D17]'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>System</span>
                </button>

                <span aria-hidden="true" className="h-5 w-px bg-white/15 shrink-0 mx-0.5" />

                {SOLAR_BODIES_3D.map((body) => {
                  const isActive = selectedBodyId === body.id;
                  return (
                    <button
                      key={body.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectBody(body.id)}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 sm:px-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-400 text-slate-950 font-semibold'
                          : 'text-slate-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: isActive ? '#064E3B' : body.accentHex,
                        }}
                      />
                      <span>{body.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Single-Line Scrollable Transport, Speed, Camera Presets & Toggles */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {/* Play/Pause + Speed */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 rounded-lg text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  {/* Compact Cycle Speed Button on Mobile (< sm) */}
                  <button
                    type="button"
                    onClick={handleCycleSpeed}
                    aria-label={`Change orbital speed, currently ${timeSpeed}x`}
                    className="sm:hidden inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-mono tabular-nums font-semibold text-white bg-white/10 border border-white/15 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{timeSpeed}×</span>
                  </button>

                  {/* Full Segmented Speed Selector on Tablet & Desktop (sm+) */}
                  <div
                    role="group"
                    aria-label="Orbital animation speed"
                    className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-white/[0.06] border border-white/10 font-mono tabular-nums shrink-0"
                  >
                    {SPEED_OPTIONS.map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setTimeSpeed(spd)}
                        className={`px-2 py-1 text-[11px] rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          timeSpeed === spd
                            ? 'bg-white text-[#0B0D17] font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>

                {/* Camera Presets */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'top', label: 'Top' },
                      { id: 'inner', label: 'Inner' },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleCameraPreset(preset.id)}
                      className={`min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activePreset === preset.id
                          ? 'border-white/55 bg-white/14 text-white'
                          : 'border-white/12 text-slate-300 hover:text-white hover:border-white/25'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Orbits, Labels & Data Guide */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowOrbits((v) => !v)}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showOrbits
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/12 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Orbit className="w-3.5 h-3.5" />
                    <span>Orbits</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLabels((v) => !v)}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showLabels
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/12 text-slate-400 hover:text-white'
                    }`}
                  >
                    {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>Labels</span>
                  </button>

                  <a
                    href={ROUTES.category('solar-system')}
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-lg text-xs font-medium border border-white/12 text-slate-300 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Guide</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NON-OVERLAPPING CELESTIAL DESCRIPTION PANEL
          Desktop (lg+): Dedicated right-side column beside the resized 3D canvas (collapses to top-right Expand chip when minimized).
          Mobile (< lg): Dedicated bottom drawer BELOW the resized 3D canvas (collapses to a slim single-row bar when minimized).
          Never covers a single pixel of the 3D Sun, planets, moons, or asteroid belts. */}
      {focusedBody && infoPanelOpen && (
        <aside
          aria-label={`${focusedBody.name} planetary details`}
          className={
            infoMinimized
              ? 'lg:hidden shrink-0 w-full bg-[#070B16] border-t border-white/15 px-3 py-2 flex items-center justify-between gap-2'
              : 'shrink-0 w-full max-h-[42%] lg:max-h-none lg:w-[348px] xl:w-[372px] lg:h-full bg-[#070B16] border-t lg:border-t-0 lg:border-l border-white/12 flex flex-col overflow-hidden'
          }
        >
          {infoMinimized ? (
            /* Mobile & Tablet Minimized Single-Line Bar (below 3D canvas, zero overlap) */
            <>
              <button
                type="button"
                onClick={handleToggleMinimizeInfo}
                aria-label={`Expand ${focusedBody.name} description`}
                className="flex items-center gap-2.5 min-w-0 min-h-[40px] text-left cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: focusedBody.accentHex }}
                />
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-white leading-tight truncate">
                    {focusedBody.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {focusedBody.classification}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStepBody(-1)}
                  aria-label="Previous celestial body"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepBody(1)}
                  aria-label="Next celestial body"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleMinimizeInfo}
                  aria-label={`Expand ${focusedBody.name} description card`}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Expand</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInfoPanelOpen(false)}
                  aria-label="Close description card"
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Panel Header with Prev/Next Body Switcher, Minimize & Close */}
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: focusedBody.accentHex }}
                    />
                    <span className="truncate">{focusedBody.classification}</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight truncate mt-0.5">
                    {focusedBody.name}
                  </h2>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepBody(-1)}
                    aria-label="Previous celestial body"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepBody(1)}
                    aria-label="Next celestial body"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMinimizeInfo}
                    title="Minimize description"
                    aria-label={`Minimize ${focusedBody.name} description card`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[38px] sm:px-2.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/15 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline lg:hidden xl:inline">Minimize</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInfoPanelOpen(false)}
                    aria-label="Close description panel"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[38px] rounded-lg text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Scientific Description & Metrics */}
              <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {focusedBody.summary}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-white/10 font-mono tabular-nums">
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">Distance</div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.distanceAu}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">Orbital Period</div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.orbitalPeriod}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">
                      {focusedBody.kind === 'belt' ? 'Largest Body' : 'Mean Radius'}
                    </div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.meanRadius}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">Temperature</div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.surfaceTemp}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">Surface Gravity</div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.gravity}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] tracking-wide text-slate-400">
                      {focusedBody.kind === 'belt'
                        ? 'Notable Objects'
                        : focusedBody.id === 'sun'
                          ? 'System Scope'
                          : 'Natural Moons'}
                    </div>
                    <div className="text-xs font-medium text-white mt-0.5">
                      {focusedBody.metrics.knownMoons}
                    </div>
                  </div>
                </div>

                {focusedBody.topicId && (
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 pb-1">
                    <a
                      href={ROUTES.topic(focusedBody.topicId)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors"
                    >
                      <span>Open Research Dossier</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCameraPreset('overview')}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-200 hover:text-white border border-white/15 hover:border-white/35 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Full System</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      )}
    </section>
  );
}
