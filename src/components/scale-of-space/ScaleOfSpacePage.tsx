import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import {
  formatLightTravelTime,
  formatReadableDistance,
  formatScientificMeters,
  getLogForContinuousIndex,
  INITIAL_CONTINUOUS_INDEX,
  SCALE_MILESTONES,
  type ScaleMilestone,
} from '../../data/scaleOfSpaceData';
import {
  getScaleProceduralSprite,
  SPRITE_CANVAS_SIZE,
  SPRITE_NOMINAL_RADIUS,
} from './scaleProceduralSprites';
import { ScaleInspectCard } from './ScaleInspectCard';

interface HitTarget {
  milestone: ScaleMilestone;
  cx: number;
  cy: number;
  hitRadius: number;
}

interface AmbientStar {
  angle: number;
  basePhase: number;
  layer: number;
  size: number;
  alpha: number;
  hue: 'cyan' | 'indigo' | 'white' | 'amber' | 'rose';
}

const LAST_INDEX = SCALE_MILESTONES.length - 1;
const SPRITE_TO_NOMINAL_SCALE = SPRITE_CANVAS_SIZE / SPRITE_NOMINAL_RADIUS;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return '56, 189, 248';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '56, 189, 248';
  return `${r}, ${g}, ${b}`;
}

function createAmbientStars(count: number): AmbientStar[] {
  const stars: AmbientStar[] = [];
  let s = 918273645;
  const next = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const hues: AmbientStar['hue'][] = ['white', 'cyan', 'indigo', 'amber', 'rose', 'white'];
  for (let i = 0; i < count; i++) {
    stars.push({
      angle: next() * Math.PI * 2,
      basePhase: next(),
      layer: 0.4 + next() * 0.85,
      size: 0.7 + Math.pow(next(), 2.1) * 2.0,
      alpha: 0.22 + next() * 0.62,
      hue: hues[Math.floor(next() * hues.length)],
    });
  }
  return stars;
}

const SOURCE_ACCENT_CLASS: Record<ScaleMilestone['sourceCategory'], string> = {
  space: 'text-cyan-300',
  animals: 'text-emerald-300',
  landmarks: 'text-amber-300',
};

// Visual calibration tick positions along the vertical scroll track
const VERTICAL_TICK_FRACTIONS = [0, 0.14, 0.28, 0.44, 0.6, 0.76, 0.88, 1];

export function ScaleOfSpacePage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const verticalTrackRef = useRef<HTMLDivElement | null>(null);

  // Continuous milestone index [0 .. LAST_INDEX] drives Z-axis depth zoom & exact logarithmic HUD
  const targetIdxRef = useRef<number>(INITIAL_CONTINUOUS_INDEX);
  const currentIdxRef = useRef<number>(INITIAL_CONTINUOUS_INDEX);
  const velocityRef = useRef<number>(0);
  const lastInputTimeRef = useRef<number>(0);
  const hitTargetRef = useRef<HitTarget | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const isCruisingRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(false);
  const isScrubbingRef = useRef<boolean>(false);

  // React state synced cleanly from RAF loop for HUD & controls
  const [hudIndex, setHudIndex] = useState<number>(INITIAL_CONTINUOUS_INDEX);
  const [isCruising, setIsCruising] = useState<boolean>(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  const ambientStars = useMemo(() => createAmbientStars(165), []);

  useEffect(() => {
    isCruisingRef.current = isCruising;
  }, [isCruising]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Support ?object=<id> deep links (e.g., from Global Search)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const objId = params.get('object');
    if (objId) {
      const foundIdx = SCALE_MILESTONES.findIndex((m) => m.id === objId);
      if (foundIdx >= 0) {
        targetIdxRef.current = foundIdx;
        currentIdxRef.current = foundIdx;
        setHudIndex(foundIdx);
      }
    }
  }, []);

  const stopCruise = useCallback(() => {
    if (isCruisingRef.current) {
      isCruisingRef.current = false;
      setIsCruising(false);
    }
  }, []);

  const jumpToIndex = useCallback(
    (nextIndex: number, instant = false) => {
      stopCruise();
      setHasInteracted(true);
      velocityRef.current = 0;
      lastInputTimeRef.current = performance.now();
      const clamped = clamp(nextIndex, 0, LAST_INDEX);
      targetIdxRef.current = clamped;
      if (instant || reducedMotionRef.current) {
        currentIdxRef.current = clamped;
        setHudIndex(clamped);
      }
    },
    [stopCruise]
  );

  const hudLog = useMemo(() => getLogForContinuousIndex(hudIndex), [hudIndex]);
  const activeMilestoneIndex = clamp(Math.round(hudIndex), 0, LAST_INDEX);
  const activeMilestone = SCALE_MILESTONES[activeMilestoneIndex];

  const inspectedIndex = useMemo(
    () => (inspectedId ? SCALE_MILESTONES.findIndex((m) => m.id === inspectedId) : -1),
    [inspectedId]
  );
  const inspectedMilestone = inspectedIndex >= 0 ? SCALE_MILESTONES[inspectedIndex] : null;

  const stepMilestone = useCallback(
    (delta: -1 | 1) => {
      const base = Math.round(targetIdxRef.current);
      jumpToIndex(clamp(base + delta, 0, LAST_INDEX));
    },
    [jumpToIndex]
  );

  const toggleCruise = useCallback(() => {
    setHasInteracted(true);
    setIsCruising((prev) => {
      const next = !prev;
      if (next && targetIdxRef.current >= LAST_INDEX - 0.15) {
        targetIdxRef.current = 0;
        currentIdxRef.current = 0;
      }
      isCruisingRef.current = next;
      return next;
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectedId) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === '+' || e.key === '=') {
        e.preventDefault();
        stepMilestone(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === '-' || e.key === '_') {
        e.preventDefault();
        stepMilestone(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleCruise();
      } else if (e.key === 'Enter') {
        const idx = clamp(Math.round(currentIdxRef.current), 0, LAST_INDEX);
        setInspectedId(SCALE_MILESTONES[idx].id);
        stopCruise();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedId, stepMilestone, stopCruise, toggleCruise]);

  // Smooth Wheel Zoom Input (scroll down = zoom out into cosmic scale; scroll up = zoom in toward quantum)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      if (inspectedId) return;
      e.preventDefault();
      stopCruise();
      setHasInteracted(true);
      lastInputTimeRef.current = performance.now();

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 28;
      else if (e.deltaMode === 2) dy *= 300;
      dy = clamp(dy, -200, 200);

      const sensitivity = 0.0033;
      targetIdxRef.current = clamp(targetIdxRef.current + dy * sensitivity, 0, LAST_INDEX);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [inspectedId, stopCruise]);

  // Pointer drag, two-finger pinch zoom, hover & click-to-inspect on canvas
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastY: number;
    lastTime: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    moved: false,
  });

  const pinchStateRef = useRef<{
    pointers: Map<number, { x: number; y: number }>;
    lastDist: number | null;
  }>({
    pointers: new Map(),
    lastDist: null,
  });

  const hitTestAtPoint = useCallback((clientX: number, clientY: number): ScaleMilestone | null => {
    const canvas = canvasRef.current;
    const t = hitTargetRef.current;
    if (!canvas || !t) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (Math.hypot(x - t.cx, y - t.cy) <= t.hitRadius) {
      return t.milestone;
    }
    return null;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (inspectedId) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pinchStateRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinchStateRef.current.pointers.size === 2) {
      const pts = Array.from(pinchStateRef.current.pointers.values());
      pinchStateRef.current.lastDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragStateRef.current.active = false;
      velocityRef.current = 0;
      stopCruise();
      return;
    }

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      moved: false,
    };
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (inspectedId) return;

    if (pinchStateRef.current.pointers.has(e.pointerId)) {
      pinchStateRef.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinchStateRef.current.pointers.size === 2) {
        const pts = Array.from(pinchStateRef.current.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchStateRef.current.lastDist !== null && dist > 10) {
          const ratio = pinchStateRef.current.lastDist / dist;
          const deltaIdx = Math.log10(ratio) * 4.5;
          targetIdxRef.current = clamp(targetIdxRef.current + deltaIdx, 0, LAST_INDEX);
          lastInputTimeRef.current = performance.now();
          setHasInteracted(true);
        }
        pinchStateRef.current.lastDist = dist;
        return;
      }
    }

    if (dragStateRef.current.active && dragStateRef.current.pointerId === e.pointerId) {
      const now = performance.now();
      const totalMove = Math.hypot(
        e.clientX - dragStateRef.current.startX,
        e.clientY - dragStateRef.current.startY
      );
      if (totalMove > 6) {
        dragStateRef.current.moved = true;
        stopCruise();
        setHasInteracted(true);
      }

      if (dragStateRef.current.moved) {
        const dy = dragStateRef.current.lastY - e.clientY;
        const dt = Math.max(8, now - dragStateRef.current.lastTime) / 1000;
        const dIdx = dy * 0.0062;
        targetIdxRef.current = clamp(targetIdxRef.current + dIdx, 0, LAST_INDEX);
        velocityRef.current = clamp(dIdx / dt, -8, 8);
        lastInputTimeRef.current = now;
      }
      dragStateRef.current.lastY = e.clientY;
      dragStateRef.current.lastTime = now;
      return;
    }

    if (e.pointerType === 'mouse') {
      const hit = hitTestAtPoint(e.clientX, e.clientY);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredId(nextId);
      }
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pinchStateRef.current.pointers.delete(e.pointerId);
    if (pinchStateRef.current.pointers.size < 2) {
      pinchStateRef.current.lastDist = null;
    }

    if (dragStateRef.current.pointerId === e.pointerId) {
      const wasTap = !dragStateRef.current.moved;
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;

      if (wasTap && e.type === 'pointerup') {
        const hit = hitTestAtPoint(e.clientX, e.clientY);
        if (hit) {
          stopCruise();
          setHasInteracted(true);
          setInspectedId(hit.id);
        }
      }
    }
  };

  // Interactive Vertical Scroll Tab Scrubbing Handlers
  const updateIndexFromVerticalPointer = useCallback(
    (clientY: number) => {
      const track = verticalTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.height <= 0) return;
      const ratio = clamp((clientY - rect.top) / rect.height, 0, 1);
      jumpToIndex(ratio * LAST_INDEX, true);
    },
    [jumpToIndex]
  );

  const handleVerticalTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isScrubbingRef.current = true;
    updateIndexFromVerticalPointer(e.clientY);
  };

  const handleVerticalTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    updateIndexFromVerticalPointer(e.clientY);
  };

  const handleVerticalTrackPointerEnd = () => {
    if (!isScrubbingRef.current) return;
    isScrubbingRef.current = false;
    lastInputTimeRef.current = performance.now();
  };

  // Main 60fps High-DPI Zero-Overlap Z-Axis Depth Zoom Render Loop (Into / From the Screen)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastHudSync = 0;
    let cssW = 0;
    let cssH = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      const nextW = Math.round(cssW * dpr);
      const nextH = Math.round(cssH * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // 1. Auto-Pilot Cruise, Touch Inertia, or Gentle Idle Magnetic Centering
      if (isCruisingRef.current) {
        const itemsPerSec = 0.56;
        const nextTarget = targetIdxRef.current + itemsPerSec * dt;
        if (nextTarget >= LAST_INDEX) {
          targetIdxRef.current = LAST_INDEX;
          isCruisingRef.current = false;
          setIsCruising(false);
        } else {
          targetIdxRef.current = nextTarget;
        }
      } else if (!dragStateRef.current.active && Math.abs(velocityRef.current) > 0.02) {
        targetIdxRef.current = clamp(targetIdxRef.current + velocityRef.current * dt, 0, LAST_INDEX);
        velocityRef.current *= Math.exp(-dt * 5.8);
        lastInputTimeRef.current = now;
      } else if (!dragStateRef.current.active && !isScrubbingRef.current) {
        velocityRef.current = 0;
        if (now - lastInputTimeRef.current > 180) {
          const snapped = Math.round(targetIdxRef.current);
          const snapDiff = snapped - targetIdxRef.current;
          if (Math.abs(snapDiff) > 0.001) {
            targetIdxRef.current += snapDiff * (1 - Math.exp(-dt * 7.5));
          } else {
            targetIdxRef.current = snapped;
          }
        }
      }

      // 2. Smooth exponential interpolation toward targetIdx
      const easeRate = reducedMotionRef.current ? 40 : 10.5;
      const alpha = 1 - Math.exp(-dt * easeRate);
      const diffIdx = targetIdxRef.current - currentIdxRef.current;
      if (Math.abs(diffIdx) < 0.0002) {
        currentIdxRef.current = targetIdxRef.current;
      } else {
        currentIdxRef.current += diffIdx * alpha;
      }

      const u = currentIdxRef.current;
      const nearestIdx = clamp(Math.round(u), 0, LAST_INDEX);
      const nearest = SCALE_MILESTONES[nearestIdx];

      // Throttle React HUD state sync to ~30fps when moving
      if (now - lastHudSync > 32) {
        lastHudSync = now;
        setHudIndex((prev) => (Math.abs(prev - u) > 0.0015 ? u : prev));
      }

      const w = cssW;
      const h = cssH;
      const isMobile = w < 640;
      const cx = isMobile ? w * 0.46 : w * 0.5;
      const cy = isMobile ? h * 0.48 : h * 0.49;
      const minDim = Math.min(w, h);
      const refR = clamp(minDim * (isMobile ? 0.255 : 0.255), 74, 206);
      const maxDiag = Math.hypot(w, h) * 0.65;
      const accentRgb = hexToRgb(nearest.accentColor);

      // 3. Vibrant Deep Cosmic Backdrop with Per-Object Luminous Nebula Wash
      const baseGrad = ctx.createLinearGradient(0, 0, w, h);
      baseGrad.addColorStop(0, '#070A16');
      baseGrad.addColorStop(0.5, '#0B1022');
      baseGrad.addColorStop(1, '#080B18');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      const bgGlow = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, Math.max(w, h) * 0.68);
      bgGlow.addColorStop(0, `rgba(${accentRgb}, 0.24)`);
      bgGlow.addColorStop(0.38, `rgba(${accentRgb}, 0.08)`);
      bgGlow.addColorStop(0.7, 'rgba(79, 70, 229, 0.08)');
      bgGlow.addColorStop(1, 'rgba(7, 10, 22, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const topRightBloom = ctx.createRadialGradient(
        w * 0.85,
        h * 0.14,
        0,
        w * 0.85,
        h * 0.14,
        Math.max(w, h) * 0.42
      );
      topRightBloom.addColorStop(0, 'rgba(56, 189, 248, 0.09)');
      topRightBloom.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = topRightBloom;
      ctx.fillRect(0, 0, w, h);

      // 4. 3D Radial Z-Tunnel Parallax Starfield (flies INTO the screen when zooming out, FROM center when zooming in)
      for (let i = 0; i < ambientStars.length; i++) {
        const star = ambientStars[i];
        const cycle = 3.2 / star.layer;
        const rawPhase = star.basePhase - u / cycle;
        const phase = ((rawPhase % 1) + 1) % 1;
        const dist = Math.pow(phase, 2.35) * maxDiag;
        if (dist < 10) continue;

        const sx = cx + Math.cos(star.angle) * dist;
        const sy = cy + Math.sin(star.angle) * dist;
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;

        const fadeEdge = smoothstep(0.03, 0.22, phase) * (1 - smoothstep(0.86, 1.0, phase));
        const starAlpha = star.alpha * fadeEdge;
        if (starAlpha < 0.02) continue;

        if (star.hue === 'cyan') ctx.fillStyle = `rgba(34, 211, 238, ${starAlpha.toFixed(2)})`;
        else if (star.hue === 'indigo') ctx.fillStyle = `rgba(129, 140, 248, ${starAlpha.toFixed(2)})`;
        else if (star.hue === 'amber') ctx.fillStyle = `rgba(251, 191, 36, ${starAlpha.toFixed(2)})`;
        else if (star.hue === 'rose') ctx.fillStyle = `rgba(244, 114, 182, ${starAlpha.toFixed(2)})`;
        else ctx.fillStyle = `rgba(241, 245, 249, ${starAlpha.toFixed(2)})`;

        const sz = star.size * (0.5 + phase * 0.85);
        ctx.beginPath();
        ctx.arc(sx, sy, sz, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Concentric Z-Depth Calibrated Scale Rings
      const ringSpacing = 1.0;
      const baseRingIndex = Math.floor(u);

      for (let rIdx = baseRingIndex - 2; rIdx <= baseRingIndex + 2; rIdx++) {
        const dRing = rIdx - u;
        const ringScale = Math.pow(2.55, dRing / ringSpacing);
        const ringR = refR * 1.18 * ringScale;
        if (ringR < 16 || ringR > maxDiag * 1.1) continue;

        const ringAlpha =
          smoothstep(-1.6, -0.35, dRing) * (1 - smoothstep(0.45, 1.45, dRing)) * 0.22;
        if (ringAlpha <= 0.008) continue;

        ctx.strokeStyle = `rgba(${accentRgb}, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 6. ZERO-OVERLAP Z-DEPTH RELAY RENDERING (Strictly 1 active sprite on stage per frame)
      const local = u - nearestIdx;
      const sprite = getScaleProceduralSprite(nearest.visualKind);
      let nextHit: HitTarget | null = null;

      if (sprite) {
        let depthScale = 1.0;
        let opacity = 1.0;

        if (local >= 0) {
          const p = clamp(local / 0.5, 0, 1);
          depthScale = Math.pow(0.14, Math.pow(p, 1.32));
          opacity = 1 - smoothstep(0.6, 0.97, p);
        } else {
          const p = clamp(Math.abs(local) / 0.5, 0, 1);
          depthScale = Math.pow(3.8, Math.pow(p, 1.24));
          opacity = 1 - smoothstep(0.55, 0.97, p);
        }

        const screenR = refR * depthScale;
        const drawSize = screenR * SPRITE_TO_NOMINAL_SCALE;

        if (opacity > 0.01 && drawSize > 4 && drawSize < Math.max(w, h) * 14) {
          const isHovered = hoveredIdRef.current === nearest.id && Math.abs(local) < 0.25;
          const extent = Math.max(1.12, nearest.visualExtentRatio ?? 1.12);
          const visualR = screenR * extent;

          ctx.save();
          ctx.globalAlpha = opacity;

          if (Math.abs(local) < 0.28 && visualR >= 24 && visualR <= minDim * 0.48) {
            ctx.strokeStyle = isHovered
              ? `rgba(${accentRgb}, 0.95)`
              : `rgba(${accentRgb}, 0.36)`;
            ctx.lineWidth = isHovered ? 2.2 : 1.25;
            ctx.setLineDash(isHovered ? [] : [5, 7]);
            ctx.beginPath();
            ctx.arc(cx, cy, visualR + 9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.drawImage(sprite, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
          ctx.restore();

          if (opacity > 0.25 && Math.abs(local) < 0.36) {
            nextHit = {
              milestone: nearest,
              cx,
              cy,
              hitRadius: clamp(visualR, 44, minDim * 0.44),
            };
          }
        }
      }

      // Clean floating directional neighbor cue
      if (!isMobile && Math.abs(local) < 0.18) {
        const hintAlpha = (1 - smoothstep(0.06, 0.18, Math.abs(local))) * 0.62;
        if (hintAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = hintAlpha;
          ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#CBD5E1';
          const prevObj = nearestIdx > 0 ? SCALE_MILESTONES[nearestIdx - 1] : null;
          const nextObj = nearestIdx < LAST_INDEX ? SCALE_MILESTONES[nearestIdx + 1] : null;
          const upLabel = prevObj ? `↑ Zoom in: ${prevObj.name}` : 'Smallest real-life scale';
          const downLabel = nextObj ? `↓ Zoom out: ${nextObj.name}` : 'Largest cosmic scale';
          ctx.fillText(upLabel, cx, Math.max(84, cy - refR * 1.24 - 22));
          ctx.fillText(downLabel, cx, Math.min(h - 104, cy + refR * 1.24 + 26));
          ctx.restore();
        }
      }

      hitTargetRef.current = nextHit;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [ambientStars]);

  // Derived Live HUD Readouts
  const sciReadout = useMemo(() => formatScientificMeters(hudLog), [hudLog]);
  const readableReadout = useMemo(() => formatReadableDistance(hudLog), [hudLog]);
  const lightTravelReadout = useMemo(() => formatLightTravelTime(hudLog), [hudLog]);
  const verticalProgressPct = clamp((hudIndex / LAST_INDEX) * 100, 0, 100);
  const accentColor = activeMilestone.accentColor;

  return (
    <section
      ref={stageRef}
      aria-label="Scale of Space interactive logarithmic zoom journey"
      className="relative w-full h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] bg-[#070A16] overflow-hidden select-none"
    >
      {/* Full-Bleed High-DPI 60fps Z-Depth Zoom Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={() => {
          hoveredIdRef.current = null;
          setHoveredId(null);
        }}
        className={`block w-full h-full touch-none ${
          hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        aria-label="Interactive Scale of Space canvas. Scroll, pinch, or drag vertically to zoom smoothly into or out of the screen across 50 real-life milestones from a Proton to the Observable Universe. Click the object to inspect."
      />

      {/* TOP-LEFT: Professional Telemetry HUD Card */}
      <div className="pointer-events-none fixed sm:absolute top-16 sm:top-4 left-3 sm:left-5 z-20 max-w-[calc(100vw-5.75rem)] sm:max-w-[310px]">
        <div className="pointer-events-auto relative overflow-hidden rounded-xl border border-white/15 bg-[#0B1022]/84 backdrop-blur-xl shadow-2xl">
          <div
            aria-hidden="true"
            className="h-[2px] w-full transition-colors duration-300"
            style={{
              background: `linear-gradient(90deg, ${accentColor}, #38BDF8 55%, #818CF8)`,
            }}
          />
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div className="flex items-center justify-between gap-3">
              <h1 className="font-display text-[11px] font-bold tracking-[0.14em] uppercase text-cyan-300">
                Scale of Space
              </h1>
              <span className="text-[11px] font-medium text-slate-300 truncate">
                {activeMilestone.realmLabel}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
              <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-white leading-none">
                {sciReadout.mantissa} × 10
                <sup className="text-xs sm:text-sm ml-0.5" style={{ color: accentColor }}>
                  {sciReadout.exponent}
                </sup>{' '}
                <span className="text-xs font-normal text-slate-400">m</span>
              </p>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <p className="font-mono tabular-nums text-sm sm:text-[15px] font-semibold text-sky-200 leading-none">
                {readableReadout.primaryValue}{' '}
                <span className="text-xs font-normal text-slate-400">
                  {readableReadout.primaryUnit}
                </span>
                {readableReadout.secondary && (
                  <span className="ml-1.5 text-[11px] font-normal text-slate-400">
                    ({readableReadout.secondary})
                  </span>
                )}
              </p>
            </div>

            <p className="mt-1.5 text-[11px] sm:text-xs text-slate-300 font-mono tabular-nums leading-snug">
              Light crosses in{' '}
              <span className="font-semibold text-cyan-300">{lightTravelReadout}</span>
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT EDGE: Vertical Scroll Tab (Proton -> Universe) */}
      <aside
        aria-label="Vertical cosmic scale scroll bar"
        className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0B1022]/88 backdrop-blur-xl shadow-2xl w-[58px] sm:w-[68px] flex flex-col items-center">
          {/* Vibrant Top Specular Accent */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full shrink-0"
            style={{
              background: `linear-gradient(90deg, ${accentColor}, #38BDF8)`,
            }}
          />

          <div className="py-3 px-1.5 w-full flex flex-col items-center gap-2.5">
            <span className="font-mono tabular-nums text-[9px] sm:text-[10px] font-semibold tracking-wide text-cyan-300 uppercase">
              Proton
            </span>

            {/* Draggable Vertical Scrubber Track */}
            <div
              ref={verticalTrackRef}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Scroll vertically from Proton to Observable Universe"
              aria-valuemin={1}
              aria-valuemax={SCALE_MILESTONES.length}
              aria-valuenow={activeMilestoneIndex + 1}
              aria-valuetext={`${activeMilestone.name} (${activeMilestone.displayDiameter})`}
              onPointerDown={handleVerticalTrackPointerDown}
              onPointerMove={handleVerticalTrackPointerMove}
              onPointerUp={handleVerticalTrackPointerEnd}
              onPointerCancel={handleVerticalTrackPointerEnd}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  stepMilestone(1);
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  stepMilestone(-1);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  jumpToIndex(0);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  jumpToIndex(LAST_INDEX);
                }
              }}
              className="relative h-[42dvh] min-h-[190px] max-h-[360px] w-10 flex items-center justify-center cursor-ns-resize touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl"
            >
              {/* Rail */}
              <div className="relative w-1.5 h-full rounded-full bg-slate-800/95">
                {/* Vibrant Active Progress Fill */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 rounded-full"
                  style={{
                    height: `${verticalProgressPct}%`,
                    background: `linear-gradient(180deg, #38BDF8 0%, ${accentColor} 100%)`,
                  }}
                />

                {/* Calibration Tick Marks */}
                {VERTICAL_TICK_FRACTIONS.map((frac) => (
                  <span
                    key={frac}
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 w-3 h-[1px] bg-white/20 pointer-events-none"
                    style={{ top: `${frac * 100}%` }}
                  />
                ))}

                {/* Luminous Thumb Knob */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white transition-[transform] duration-100"
                  style={{
                    top: `${verticalProgressPct}%`,
                    backgroundColor: accentColor,
                    boxShadow: `0 0 14px ${accentColor}`,
                  }}
                />
              </div>
            </div>

            <span className="font-mono tabular-nums text-[9px] sm:text-[10px] font-semibold tracking-wide text-indigo-300 uppercase">
              Universe
            </span>

            <span className="font-mono tabular-nums text-[10px] text-slate-400 border-t border-white/10 pt-1.5 w-full text-center">
              {activeMilestoneIndex + 1}/{SCALE_MILESTONES.length}
            </span>
          </div>
        </div>
      </aside>

      {/* BOTTOM CENTER: Minimal Professional Title & Play Journey Card (Only Play Journey Button) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 sm:px-6 pb-[calc(0.85rem+env(safe-area-inset-bottom))] sm:pb-5 gap-2">
        {!hasInteracted && (
          <div className="inline-flex items-center px-3 py-1 rounded-lg border border-cyan-400/30 bg-[#0B1022]/88 backdrop-blur-md text-[11px] font-medium text-cyan-200 shadow-lg">
            <span>Scroll or drag the vertical bar to zoom · Click any object for details</span>
          </div>
        )}

        <div className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-xl border border-white/15 bg-[#0B1022]/90 backdrop-blur-xl shadow-2xl">
          <div
            aria-hidden="true"
            className="h-[2px] w-full transition-colors duration-300"
            style={{
              background: `linear-gradient(90deg, ${accentColor}, #38BDF8 50%, #A855F7)`,
            }}
          />

          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {activeMilestone.name}
                </h2>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${SOURCE_ACCENT_CLASS[activeMilestone.sourceCategory]}`}
                >
                  {activeMilestone.sourceLabel}
                </span>
              </div>
              <p className="font-mono tabular-nums text-[11px] sm:text-xs text-slate-300 truncate mt-0.5">
                {activeMilestone.displayDiameter.split(' (')[0]}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleCruise}
              className={`inline-flex items-center gap-2 min-h-[42px] sm:min-h-[38px] px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isCruising
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-[#070B14] border-cyan-200 hover:brightness-110'
                  : 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white border-cyan-400/45 hover:from-cyan-500/35 hover:to-indigo-500/35'
              }`}
            >
              {isCruising ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isCruising ? 'Pause Journey' : 'Play Journey'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Click-to-Inspect Professional Dossier Card */}
      {inspectedMilestone && (
        <ScaleInspectCard
          milestone={inspectedMilestone}
          index={inspectedIndex}
          total={SCALE_MILESTONES.length}
          onClose={() => setInspectedId(null)}
          onSelectPrev={() => {
            if (inspectedIndex > 0) {
              const prev = SCALE_MILESTONES[inspectedIndex - 1];
              setInspectedId(prev.id);
              jumpToIndex(inspectedIndex - 1);
            }
          }}
          onSelectNext={() => {
            if (inspectedIndex < LAST_INDEX) {
              const next = SCALE_MILESTONES[inspectedIndex + 1];
              setInspectedId(next.id);
              jumpToIndex(inspectedIndex + 1);
            }
          }}
          onJumpToScale={(m) => {
            const idx = SCALE_MILESTONES.findIndex((item) => item.id === m.id);
            if (idx >= 0) jumpToIndex(idx);
          }}
        />
      )}
    </section>
  );
}
