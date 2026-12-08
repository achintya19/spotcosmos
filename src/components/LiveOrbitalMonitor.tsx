import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Compass, Globe, Moon, RefreshCw, RotateCcw, Telescope } from 'lucide-react';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ROUTES } from '../lib/routes';
import {
  buildIssGroundTrackSegments,
  buildNightTerminatorPath,
  describeOverflightRegion,
  formatCoord,
  getLunarPhaseInfo,
  getSubsolarPoint,
  propagateIssModel,
  type IssTelemetry,
} from '../utils/astronomy';

const LUNAR_CYCLE_STOPS = [
  { label: 'New', fullLabel: 'New Moon', fraction: 0.0 },
  { label: 'Wax.C', fullLabel: 'Waxing Crescent', fraction: 0.125 },
  { label: '1st Q', fullLabel: 'First Quarter', fraction: 0.25 },
  { label: 'Wax.G', fullLabel: 'Waxing Gibbous', fraction: 0.375 },
  { label: 'Full', fullLabel: 'Full Moon', fraction: 0.5 },
  { label: 'Wan.G', fullLabel: 'Waning Gibbous', fraction: 0.625 },
  { label: '3rd Q', fullLabel: 'Third Quarter', fraction: 0.75 },
  { label: 'Wan.C', fullLabel: 'Waning Crescent', fraction: 0.875 },
];

// Project geographic [lon, lat] rings onto exact 720x360 equirectangular SVG paths
function ringToSvgPath(ring: number[][]): string {
  if (ring.length < 2) return '';
  let d = '';
  let prevLon: number | null = null;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const x = ((lon + 180) / 360) * 720;
    const y = ((90 - lat) / 180) * 360;
    const isJump = prevLon !== null && Math.abs(lon - prevLon) > 165;
    d += `${i === 0 || isJump ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    prevLon = lon;
  }
  return d + 'Z';
}

function multiLineToSvgPath(lines: number[][][]): string {
  let d = '';
  for (let l = 0; l < lines.length; l++) {
    const line = lines[l];
    let prevLon: number | null = null;
    for (let i = 0; i < line.length; i++) {
      const [lon, lat] = line[i];
      const x = ((lon + 180) / 360) * 720;
      const y = ((90 - lat) / 180) * 360;
      const isJump = prevLon !== null && Math.abs(lon - prevLon) > 165;
      d += `${i === 0 || isJump ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      prevLon = lon;
    }
  }
  return d;
}

// Compute Natural Earth 110m land silhouettes & country borders once at module load
interface WorldVectorData {
  landPath: string;
  bordersPath: string;
}

const WORLD_VECTORS: WorldVectorData = (() => {
  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;

  const landGeo = feature(topology, topology.objects.land);
  const paths: string[] = [];

  const collectGeometry = (geom: { type: string; coordinates?: unknown; geometries?: unknown[] }) => {
    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates)) {
      const rings = geom.coordinates as number[][][];
      for (const ring of rings) paths.push(ringToSvgPath(ring));
    } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
      const polys = geom.coordinates as number[][][][];
      for (const poly of polys) {
        for (const ring of poly) paths.push(ringToSvgPath(ring));
      }
    } else if (geom.type === 'GeometryCollection' && Array.isArray(geom.geometries)) {
      for (const child of geom.geometries) {
        collectGeometry(child as { type: string; coordinates?: unknown; geometries?: unknown[] });
      }
    }
  };

  for (const f of landGeo.features) {
    if (f.geometry) {
      collectGeometry(f.geometry as { type: string; coordinates?: unknown; geometries?: unknown[] });
    }
  }

  const borderMesh = mesh(
    topology,
    topology.objects.countries,
    (a, b) => a !== b
  );
  const bordersPath =
    borderMesh.type === 'MultiLineString'
      ? multiLineToSvgPath(borderMesh.coordinates as number[][][])
      : '';

  return {
    landPath: paths.join(' '),
    bordersPath,
  };
})();

// Geographic biome color patches clipped inside the real Natural Earth land silhouette
const GEO_BIOME_PATCHES = [
  // Sahara & North African golden desert belt
  { cx: 392, cy: 134, rx: 68, ry: 24, color: '#D7A75F', opacity: 0.85 },
  // Arabian Peninsula desert
  { cx: 454, cy: 136, rx: 28, ry: 20, color: '#DEB26B', opacity: 0.85 },
  // Central Asia & Gobi arid belt
  { cx: 522, cy: 96, rx: 64, ry: 22, color: '#C59F62', opacity: 0.68 },
  // Australian Outback ochre heartland
  { cx: 626, cy: 230, rx: 38, ry: 20, color: '#CF8B53', opacity: 0.84 },
  // American Southwest / Mexico arid highlands
  { cx: 142, cy: 118, rx: 26, ry: 18, color: '#C49A60', opacity: 0.68 },
  // Amazon Rainforest lush equatorial green
  { cx: 234, cy: 192, rx: 36, ry: 24, color: '#1F6B3B', opacity: 0.85 },
  // Congo Basin tropical green
  { cx: 404, cy: 184, rx: 28, ry: 20, color: '#1F6B3B', opacity: 0.8 },
  // Maritime Southeast Asia emerald rainforest
  { cx: 586, cy: 178, rx: 46, ry: 22, color: '#247542', opacity: 0.8 },
  // Himalayan & Tibetan alpine snow ridge
  { cx: 530, cy: 116, rx: 30, ry: 11, color: '#DCE8F5', opacity: 0.65 },
  // Greenland ice sheet
  { cx: 280, cy: 36, rx: 36, ry: 24, color: '#E2EDF8', opacity: 0.9 },
  // Arctic Siberia / Northern Canada tundra snow
  { cx: 540, cy: 36, rx: 120, ry: 18, color: '#B7CBD9', opacity: 0.52 },
  { cx: 165, cy: 40, rx: 76, ry: 18, color: '#BDD0DE', opacity: 0.55 },
  // Antarctic polar ice cap
  { cx: 360, cy: 346, rx: 360, ry: 28, color: '#E2EEF9', opacity: 0.94 },
];

function MiniMoonIcon({ fraction }: { fraction: number }) {
  const phaseAngle = fraction * Math.PI * 2;
  const rx = Math.abs(Math.cos(phaseAngle)) * 8.5;
  const isWaxing = fraction < 0.5;
  const isGibbous = fraction > 0.25 && fraction < 0.75;
  const litPath =
    fraction < 0.02 || fraction > 0.98
      ? ''
      : Math.abs(fraction - 0.5) < 0.02
        ? 'M 12 3.5 A 8.5 8.5 0 1 1 11.99 3.5 Z'
        : isWaxing
          ? `M 12 3.5 A 8.5 8.5 0 0 1 12 20.5 A ${rx.toFixed(2)} 8.5 0 0 ${isGibbous ? 1 : 0} 12 3.5 Z`
          : `M 12 3.5 A 8.5 8.5 0 0 0 12 20.5 A ${rx.toFixed(2)} 8.5 0 0 ${isGibbous ? 0 : 1} 12 3.5 Z`;

  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="#0E1525" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
      {litPath && <path d={litPath} fill="#E2E8F0" />}
    </svg>
  );
}

function ShadedMoonCanvas({
  phaseFraction,
  size = 128,
}: {
  phaseFraction: number;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const imgData = ctx.createImageData(canvas.width, canvas.height);
    const data = imgData.data;

    const angle = phaseFraction * Math.PI * 2;
    const sx = Math.sin(angle);
    const sy = 0.08;
    const sz = -Math.cos(angle);
    const sLen = Math.hypot(sx, sy, sz) || 1;
    const lx = sx / sLen;
    const ly = sy / sLen;
    const lz = sz / sLen;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = canvas.width * 0.44;

    const maria = [
      { x: -0.32, y: -0.18, r: 0.34, depth: 0.34 },
      { x: -0.12, y: -0.26, r: 0.24, depth: 0.3 },
      { x: 0.22, y: -0.14, r: 0.22, depth: 0.32 },
      { x: 0.32, y: 0.05, r: 0.23, depth: 0.3 },
      { x: 0.46, y: 0.16, r: 0.16, depth: 0.28 },
      { x: -0.05, y: 0.16, r: 0.2, depth: 0.24 },
      { x: 0.52, y: -0.08, r: 0.12, depth: 0.32 },
    ];

    const craters = [
      { x: -0.16, y: 0.54, r: 0.08 },
      { x: -0.26, y: -0.06, r: 0.075 },
      { x: 0.08, y: 0.38, r: 0.06 },
      { x: -0.45, y: 0.22, r: 0.065 },
      { x: 0.36, y: -0.38, r: 0.07 },
    ];

    for (let py = 0; py < canvas.height; py++) {
      for (let px = 0; px < canvas.width; px++) {
        const dx = (px - cx) / radius;
        const dy = (py - cy) / radius;
        const r2 = dx * dx + dy * dy;
        const idx = (py * canvas.width + px) * 4;

        if (r2 > 1.0) {
          const distOutside = Math.sqrt(r2) - 1.0;
          const halo = Math.max(0, 1 - distOutside * 7.5);
          const litFactor = (1 - Math.cos(angle)) * 0.5;
          const glowAlpha = halo * halo * (14 + litFactor * 26);
          data[idx] = 200;
          data[idx + 1] = 220;
          data[idx + 2] = 245;
          data[idx + 3] = Math.min(255, Math.round(glowAlpha));
          continue;
        }

        const dz = Math.sqrt(Math.max(0, 1 - r2));
        const micro =
          Math.sin(dx * 23.0 + dy * 17.0) * 0.025 +
          Math.cos(dx * 47.0 - dy * 39.0) * 0.018;
        let albedo = 0.78 + micro;

        for (let i = 0; i < maria.length; i++) {
          const m = maria[i];
          const md = Math.hypot(dx - m.x, dy - m.y);
          if (md < m.r) {
            const t = 1 - md / m.r;
            albedo -= t * t * m.depth;
          }
        }

        for (let i = 0; i < craters.length; i++) {
          const c = craters[i];
          const cd = Math.hypot(dx - c.x, dy - c.y);
          if (cd < c.r) {
            const rim = Math.exp(-Math.pow((cd - c.r * 0.72) / (c.r * 0.25), 2));
            albedo += rim * 0.14 - (cd < c.r * 0.55 ? 0.07 : 0);
          }
        }

        const ndotl = dx * lx + dy * ly + dz * lz;
        const sunLight = ndotl > 0 ? Math.pow(ndotl, 0.72) : 0;
        const brightness = Math.min(1, albedo * (0.055 + sunLight * 1.12));
        const edgeAlpha = r2 > 0.95 ? Math.max(0, (1 - r2) / 0.05) : 1;

        data[idx] = Math.round(brightness * 238);
        data[idx + 1] = Math.round(brightness * 241);
        data[idx + 2] = Math.round(brightness * 246);
        data[idx + 3] = Math.round(edgeAlpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }, [phaseFraction, size]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Live shaded lunar phase disc"
      className="block shrink-0 select-none"
    />
  );
}

interface LiveOrbitalMonitorProps {
  mode?: 'combined' | 'iss' | 'moon';
  standalonePage?: boolean;
}

export function LiveOrbitalMonitor({
  mode = 'combined',
  standalonePage = false,
}: LiveOrbitalMonitorProps) {
  const showIss = mode === 'combined' || mode === 'iss';

  const [now, setNow] = useState<Date>(() => new Date());
  const [iss, setIss] = useState<IssTelemetry>(() => propagateIssModel(new Date()));
  const [fetchingIss, setFetchingIss] = useState<boolean>(false);
  const [mapHover, setMapHover] = useState<{ lat: number; lon: number } | null>(null);
  const [lunarDayOffset, setLunarDayOffset] = useState<number>(0);

  const fetchLiveIss = useCallback(async () => {
    if (!showIss) return;
    setFetchingIss(true);
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 4500);
      const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544', {
        signal: controller.signal,
      });
      window.clearTimeout(timeout);

      if (!res.ok) throw new Error('ISS feed unavailable');
      const json = await res.json();
      if (typeof json.latitude === 'number' && typeof json.longitude === 'number') {
        setIss({
          latitude: json.latitude,
          longitude: json.longitude,
          altitudeKm: typeof json.altitude === 'number' ? json.altitude : 418.5,
          velocityKmh: typeof json.velocity === 'number' ? json.velocity : 27580,
          footprintKm: typeof json.footprint === 'number' ? json.footprint : 4507,
          visibility: json.visibility === 'eclipsed' ? 'eclipsed' : 'daylight',
          timestampMs: Date.now(),
          source: 'live',
        });
        return;
      }
      throw new Error('Invalid ISS payload');
    } catch {
      setIss(propagateIssModel(new Date()));
    } finally {
      setFetchingIss(false);
    }
  }, [showIss]);

  useEffect(() => {
    let issInterval: number | null = null;
    if (showIss) {
      fetchLiveIss();
      issInterval = window.setInterval(fetchLiveIss, 5000);
    }
    const clockInterval = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      if (showIss) {
        setIss((prev) => (prev.source === 'model' ? propagateIssModel(current) : prev));
      }
    }, 1000);

    return () => {
      if (issInterval !== null) window.clearInterval(issInterval);
      window.clearInterval(clockInterval);
    };
  }, [fetchLiveIss, showIss]);

  const issX = ((iss.longitude + 180) / 360) * 720;
  const issY = ((90 - iss.latitude) / 180) * 360;

  const pastTrackPaths = useMemo(
    () => (showIss ? buildIssGroundTrackSegments(iss.latitude, iss.longitude, 42, -1) : []),
    [showIss, iss.latitude, iss.longitude]
  );

  const futureTrackPaths = useMemo(
    () => (showIss ? buildIssGroundTrackSegments(iss.latitude, iss.longitude, 60, 1) : []),
    [showIss, iss.latitude, iss.longitude]
  );

  const nightTerminatorPath = useMemo(
    () => (showIss ? buildNightTerminatorPath(now) : ''),
    [showIss, now]
  );
  const subsolar = useMemo(() => getSubsolarPoint(now), [now]);
  const sunX = ((subsolar.lon + 180) / 360) * 720;
  const sunY = ((90 - subsolar.lat) / 180) * 360;
  const overflightRegion = describeOverflightRegion(iss.latitude, iss.longitude);

  const inspectedMoonDate = useMemo(
    () => new Date(now.getTime() + lunarDayOffset * 86400000),
    [now, lunarDayOffset]
  );
  const lunarInfo = useMemo(() => getLunarPhaseInfo(inspectedMoonDate), [inspectedMoonDate]);

  const handleJumpToLunarPhase = (targetFraction: number) => {
    const livePhase = getLunarPhaseInfo(now).phaseFraction;
    let deltaCycles = targetFraction - livePhase;
    if (deltaCycles < -0.5) deltaCycles += 1;
    if (deltaCycles > 0.5) deltaCycles -= 1;
    setLunarDayOffset(Math.round(deltaCycles * 29.53 * 10) / 10);
  };

  const handleMapMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width;
    const ry = (event.clientY - rect.top) / rect.height;
    setMapHover({
      lon: rx * 360 - 180,
      lat: 90 - ry * 180,
    });
  };

  const utcTimeStr = now.toISOString().slice(11, 19) + ' UTC';
  const formatShortDate = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const formatFullDate = (d: Date) =>
    d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const isWaxing = lunarInfo.phaseFraction < 0.5;
  const lunarCyclePercent = Math.round(lunarInfo.phaseFraction * 100);

  const issCard = (
    <div
      className={`${
        mode === 'combined' ? 'lg:col-span-7' : 'w-full'
      } rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/60 shadow-[0_14px_36px_rgba(7,6,36,0.5),0_0_24px_rgba(56,189,248,0.14)] overflow-hidden flex flex-col justify-between`}
    >
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-white">
        <div className="flex items-center gap-2.5 text-xs font-mono">
          <span className="font-bold text-[#1B1954] text-sm font-sans">ISS (NORAD 25544)</span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              iss.source === 'live'
                ? 'bg-[#F8D0EA] text-[#9E1265]'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {iss.source === 'live' ? '● Live Feed' : '▲ Orbital Model'}
          </span>
          {mode === 'iss' && (
            <span className="hidden md:inline text-slate-500 font-sans font-medium">
              {overflightRegion}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <span className="hidden sm:inline tabular-nums">
            {mapHover
              ? `${formatCoord(mapHover.lat, 'N', 'S')} · ${formatCoord(mapHover.lon, 'E', 'W')}`
              : overflightRegion}
          </span>
          {mode === 'combined' && (
            <a
              href={ROUTES.issLive}
              className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white rounded-full bg-[#D91A8C] hover:bg-[#BE1479] transition-colors whitespace-nowrap shadow-sm"
            >
              <span>Full Page</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={fetchLiveIss}
            disabled={fetchingIss}
            aria-label="Refresh live ISS telemetry"
            className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white rounded-full bg-[#D91A8C] hover:bg-[#BE1479] transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
          >
            <RefreshCw className={`w-3 h-3 ${fetchingIss ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Geographical Natural Earth Equirectangular Map */}
      <div
        className={`relative bg-[#0B1230] border-b border-slate-200 ${
          mode === 'iss' ? 'px-3 sm:px-5 py-4' : 'px-3 py-2.5'
        } flex items-center justify-center`}
      >
        <svg
          viewBox="0 0 720 360"
          onMouseMove={handleMapMouseMove}
          onMouseLeave={() => setMapHover(null)}
          className={`w-full ${
            mode === 'iss' ? 'max-h-[450px]' : 'max-h-[225px]'
          } h-auto rounded-[3px] border border-cyan-400/25 cursor-crosshair select-none`}
          role="img"
          aria-label="Live International Space Station geographical world map"
        >
          <defs>
            <linearGradient id="iss-ocean-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E3B6E" />
              <stop offset="22%" stopColor="#0D4F8B" />
              <stop offset="50%" stopColor="#1268A8" />
              <stop offset="78%" stopColor="#0D4F8B" />
              <stop offset="100%" stopColor="#0A2E57" />
            </linearGradient>

            <linearGradient id="iss-land-base" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CBDCEB" />
              <stop offset="16%" stopColor="#4F8A5B" />
              <stop offset="36%" stopColor="#5E9C58" />
              <stop offset="50%" stopColor="#3B8249" />
              <stop offset="68%" stopColor="#669C54" />
              <stop offset="86%" stopColor="#588A5E" />
              <stop offset="100%" stopColor="#DCE8F4" />
            </linearGradient>

            <filter id="biome-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="11" />
            </filter>

            <clipPath id="world-land-clip">
              <path d={WORLD_VECTORS.landPath} />
            </clipPath>
          </defs>

          <rect width="720" height="360" fill="url(#iss-ocean-grad)" />

          {[60, 120, 180, 240, 300].map((y) => (
            <line
              key={`lat-${y}`}
              x1="0"
              y1={y}
              x2="720"
              y2={y}
              stroke={y === 180 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'}
              strokeWidth={y === 180 ? '0.8' : '0.5'}
            />
          ))}
          {[120, 240, 360, 480, 600].map((x) => (
            <line
              key={`lon-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="360"
              stroke={x === 360 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'}
              strokeWidth={x === 360 ? '0.8' : '0.5'}
            />
          ))}

          <path
            d={WORLD_VECTORS.landPath}
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.34"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          <path d={WORLD_VECTORS.landPath} fill="url(#iss-land-base)" />

          <g clipPath="url(#world-land-clip)" filter="url(#biome-soft)">
            {GEO_BIOME_PATCHES.map((patch, idx) => (
              <ellipse
                key={idx}
                cx={patch.cx}
                cy={patch.cy}
                rx={patch.rx}
                ry={patch.ry}
                fill={patch.color}
                fillOpacity={patch.opacity}
              />
            ))}
          </g>

          {WORLD_VECTORS.bordersPath && (
            <path
              d={WORLD_VECTORS.bordersPath}
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="0.65"
            />
          )}
          <path
            d={WORLD_VECTORS.landPath}
            fill="none"
            stroke="rgba(15,23,42,0.45)"
            strokeWidth="0.85"
          />

          <path d={nightTerminatorPath} fill="rgba(4, 10, 24, 0.46)" />

          <circle cx={sunX} cy={sunY} r="9" fill="#FDE047" fillOpacity="0.22" />
          <circle cx={sunX} cy={sunY} r="4" fill="#FACC15" stroke="#713F12" strokeWidth="0.8" />

          {pastTrackPaths.map((d, idx) => (
            <g key={`past-${idx}`}>
              <path d={d} fill="none" stroke="rgba(6,8,15,0.6)" strokeWidth="2.8" />
              <path d={d} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.3" />
            </g>
          ))}

          {futureTrackPaths.map((d, idx) => (
            <g key={`future-${idx}`}>
              <path
                d={d}
                fill="none"
                stroke="rgba(6,8,15,0.65)"
                strokeWidth="3.2"
                strokeDasharray="6 4"
              />
              <path d={d} fill="none" stroke="#34D399" strokeWidth="1.8" strokeDasharray="6 4" />
            </g>
          ))}

          <circle
            cx={issX}
            cy={issY}
            r="42"
            fill="rgba(52, 211, 153, 0.14)"
            stroke="#6EE7B7"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />

          <line
            x1={issX - 11}
            y1={issY}
            x2={issX + 11}
            y2={issY}
            stroke="#052E16"
            strokeWidth="2.6"
          />
          <line
            x1={issX}
            y1={issY - 11}
            x2={issX}
            y2={issY + 11}
            stroke="#052E16"
            strokeWidth="2.6"
          />
          <line
            x1={issX - 10}
            y1={issY}
            x2={issX + 10}
            y2={issY}
            stroke="#34D399"
            strokeWidth="1.4"
          />
          <line
            x1={issX}
            y1={issY - 10}
            x2={issX}
            y2={issY + 10}
            stroke="#34D399"
            strokeWidth="1.4"
          />
          <circle cx={issX} cy={issY} r="4.8" fill="#FFFFFF" stroke="#059669" strokeWidth="1.8" />

          <rect
            x={issX > 590 ? issX - 42 : issX + 10}
            y={issY < 28 ? issY + 6 : issY - 21}
            width="30"
            height="15"
            rx="3"
            fill="rgba(6, 10, 20, 0.82)"
            stroke="rgba(52, 211, 153, 0.6)"
            strokeWidth="0.7"
          />
          <text
            x={issX > 590 ? issX - 27 : issX + 25}
            y={issY < 28 ? issY + 17 : issY - 10}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontFamily='"Plus Jakarta Sans", "DM Sans", sans-serif'
            fontWeight="600"
          >
            ISS
          </text>
        </svg>
      </div>

      {/* Live ISS Telemetry Strip inside Crisp White Card */}
      <div
        className={`px-4 sm:px-6 py-4 grid gap-3 text-xs bg-white ${
          mode === 'iss' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        <div>
          <div className="text-[11px] font-medium text-slate-500">Latitude</div>
          <div className="font-mono tabular-nums text-sm font-bold text-[#1B1954] mt-0.5">
            {formatCoord(iss.latitude, 'N', 'S')}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Longitude</div>
          <div className="font-mono tabular-nums text-sm font-bold text-[#1B1954] mt-0.5">
            {formatCoord(iss.longitude, 'E', 'W')}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Altitude</div>
          <div className="font-mono tabular-nums text-sm font-bold text-[#1B1954] mt-0.5">
            {iss.altitudeKm.toFixed(1)}
            <span className="text-[11px] text-slate-500 font-normal ml-1">km</span>
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">
            {mode === 'iss' ? 'Orbital Velocity' : 'Velocity · Orbit'}
          </div>
          <div className="font-mono tabular-nums text-sm font-bold text-[#1B1954] mt-0.5">
            {Math.round(iss.velocityKmh).toLocaleString()}
            <span className="text-[11px] text-slate-500 font-normal ml-1">
              {mode === 'iss'
                ? 'km/h'
                : `km/h · ${iss.visibility === 'daylight' ? 'Sun' : 'Shadow'}`}
            </span>
          </div>
        </div>
        {mode === 'iss' && (
          <>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Visibility Horizon</div>
              <div className="font-mono tabular-nums text-sm font-bold text-[#1B1954] mt-0.5">
                {Math.round(iss.footprintKm).toLocaleString()}
                <span className="text-[11px] text-slate-500 font-normal ml-1">km</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Solar Illumination</div>
              <div className="font-mono tabular-nums text-sm font-bold mt-0.5 text-[#D91A8C]">
                {iss.visibility === 'daylight' ? 'In Sunlight' : 'Earth Shadow'}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Extra Orbital Briefing Strip on Dedicated ISS Page */}
      {mode === 'iss' && (
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
              Overflight: {overflightRegion}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-[#1B1954] font-mono font-semibold tabular-nums">
              Inclination 51.6°
            </span>
            <span className="px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-900 font-mono font-semibold tabular-nums">
              Period 92.7 min
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-200/80 text-[#1B1954] font-mono font-semibold tabular-nums">
              15.5 Orbits/Day
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-slate-400 inline-block" />
              Past 42m
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 inline-block" />
              Next 60m
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              Subsolar
            </span>
          </div>
        </div>
      )}
    </div>
  );

  const moonCard =
    mode === 'moon' ? (
      <div className="w-full space-y-6">
        {/* Signature Luminous 4-Column Top White Strip (Reference Image Hero Card) */}
        <div className="rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/75 shadow-[0_-4px_24px_rgba(34,211,238,0.3),0_12px_32px_rgba(217,26,140,0.22),0_18px_40px_rgba(7,6,36,0.5)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-4 sm:p-5 text-center flex flex-col items-center">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2.5">
              <Moon className="w-5 h-5" />
            </span>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Surface Illumination
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1B1954] mt-1">
              {lunarInfo.illuminationPercent.toFixed(1)}%
            </div>
            <div className="mt-2 h-1.5 w-24 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-[#D91A8C] rounded-full transition-all duration-200"
                style={{ width: `${Math.max(4, lunarInfo.illuminationPercent)}%` }}
              />
            </div>
          </div>

          <div className="p-4 sm:p-5 text-center flex flex-col items-center">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2.5">
              <Compass className="w-5 h-5" />
            </span>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Lunar Age
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#1B1954] mt-1">
              {lunarInfo.ageDays.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-500">days</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Synodic month: 29.53 d</p>
          </div>

          <div className="p-4 sm:p-5 text-center flex flex-col items-center">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2.5">
              <Globe className="w-5 h-5" />
            </span>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Earth–Moon Distance
            </div>
            <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#1B1954] mt-1">
              {lunarInfo.distanceKm.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-500">km</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Light time: {(lunarInfo.distanceKm / 299792.458).toFixed(2)} s
            </p>
          </div>

          <div className="p-4 sm:p-5 text-center flex flex-col items-center">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2.5">
              <Telescope className="w-5 h-5" />
            </span>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Next Full &amp; New Moon
            </div>
            <div className="mt-1.5 space-y-0.5 font-mono text-xs tabular-nums">
              <div className="text-[#1B1954] font-bold">
                Full: {formatShortDate(lunarInfo.nextFullMoon)}
              </div>
              <div className="text-[#D91A8C] font-bold">
                New: {formatShortDate(lunarInfo.nextNewMoon)}
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Crisp White Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 Columns: Dark Shaded Moon Stage inside Crisp White Card */}
          <div className="lg:col-span-5 rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] overflow-hidden flex flex-col justify-between text-center">
            <div className="bg-[#0B0F29] px-5 pt-4 pb-6 flex flex-col items-center">
              <div className="w-full flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                <span className="text-xs font-mono text-cyan-300">
                  {lunarDayOffset === 0
                    ? '● Live Lunar Disc'
                    : `Preview · ${formatShortDate(inspectedMoonDate)}`}
                </span>
                {lunarDayOffset !== 0 && (
                  <button
                    type="button"
                    onClick={() => setLunarDayOffset(0)}
                    className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white rounded-full bg-[#D91A8C] hover:bg-[#BE1479] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Today</span>
                  </button>
                )}
              </div>
              <ShadedMoonCanvas phaseFraction={lunarInfo.phaseFraction} size={220} />
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1954]">
                  {lunarInfo.phaseName}
                </h2>
                <p className="text-xs font-mono text-slate-500 mt-1.5 tabular-nums">
                  {formatFullDate(inspectedMoonDate)} ·{' '}
                  {isWaxing ? 'Waxing (growing)' : 'Waning (shrinking)'}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-200 flex items-center justify-between text-xs font-mono text-slate-500 tabular-nums">
                <span>Lunation Progress</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-bold">
                  {lunarCyclePercent}% of 29.53d
                </span>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Crisp White Interactive Lunar Cycle Scrubber & 8-Phase Picker */}
          <div className="lg:col-span-7 rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-200">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1B1954]">
                    Interactive Lunar Cycle Scrubber
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Slide forward or backward up to 30 days to preview illumination and phase
                    geometry.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#1B1954] text-xs font-mono font-semibold tabular-nums shrink-0">
                  {utcTimeStr}
                </span>
              </div>

              <div className="mt-5 p-4 rounded-[4px] bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1B1954]">
                    Day Offset
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] text-xs font-mono font-bold tabular-nums">
                    {lunarDayOffset === 0
                      ? 'Live Today'
                      : `${lunarDayOffset > 0 ? '+' : ''}${lunarDayOffset.toFixed(1)} days`}
                  </span>
                </div>

                <input
                  type="range"
                  min={-15}
                  max={30}
                  step={0.5}
                  value={lunarDayOffset}
                  onChange={(e) => setLunarDayOffset(Number(e.target.value))}
                  aria-label="Scrub days across the lunar phase cycle"
                  className="w-full h-2 accent-[#D91A8C] bg-slate-200 rounded-full cursor-pointer"
                />
              </div>

              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Jump to Lunar Phase
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {LUNAR_CYCLE_STOPS.map((stop) => {
                    const diff = Math.abs(lunarInfo.phaseFraction - stop.fraction);
                    const wrappedDiff = Math.min(diff, 1 - diff);
                    const isNear = wrappedDiff < 0.06;
                    return (
                      <button
                        key={stop.label}
                        type="button"
                        onClick={() => handleJumpToLunarPhase(stop.fraction)}
                        className={`flex items-center gap-2.5 py-2.5 px-3 rounded-[4px] border text-left transition-colors cursor-pointer ${
                          isNear
                            ? 'border-[#D91A8C] bg-[#D91A8C] text-white font-semibold shadow-sm'
                            : 'border-slate-200 bg-slate-50 text-[#1B1954] hover:border-[#D91A8C]/60 hover:bg-[#FDF2F8]'
                        }`}
                      >
                        <MiniMoonIcon fraction={stop.fraction} />
                        <span className="text-xs font-semibold truncate">{stop.fullLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                  Synodic Cycle
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-[#1B1954] font-semibold">
                  Live Ephemeris
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 font-semibold">
                  Lunar Libration
                </span>
              </div>
              <a
                href={ROUTES.skyTonight}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white text-xs font-semibold transition-colors shadow-sm"
              >
                <span>Open Sky Tonight Planner</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="lg:col-span-5 rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/60 shadow-[0_14px_36px_rgba(7,6,36,0.5),0_0_24px_rgba(217,26,140,0.14)] overflow-hidden flex flex-col justify-between">
        <div>
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-white">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-display text-base font-bold text-[#1B1954] truncate">
                {lunarInfo.phaseName}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] text-[10.5px] font-mono font-bold shrink-0">
                {lunarDayOffset === 0 ? 'Live' : formatShortDate(inspectedMoonDate)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {lunarDayOffset !== 0 && (
                <button
                  type="button"
                  onClick={() => setLunarDayOffset(0)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1B1954] border border-slate-300 hover:border-[#D91A8C] rounded-full bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Today</span>
                </button>
              )}
              <a
                href={ROUTES.moonPhase}
                className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white rounded-full bg-[#D91A8C] hover:bg-[#BE1479] transition-colors whitespace-nowrap shadow-sm"
              >
                <span>Full Page</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Side-by-Side Dark Moon Disc & Crisp White Readouts */}
          <div className="p-4 flex items-center gap-4 border-b border-slate-200">
            <div className="rounded-[4px] bg-[#0B0F29] p-2 shrink-0">
              <ShadedMoonCanvas phaseFraction={lunarInfo.phaseFraction} size={112} />
            </div>

            <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-2.5">
              <div>
                <div className="text-[11px] font-medium text-slate-500">Illumination</div>
                <div className="font-mono tabular-nums text-base font-bold text-[#1B1954]">
                  {lunarInfo.illuminationPercent.toFixed(1)}
                  <span className="text-[11px] text-slate-500 font-normal ml-0.5">%</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-500">Lunar Age</div>
                <div className="font-mono tabular-nums text-base font-bold text-[#1B1954]">
                  {lunarInfo.ageDays.toFixed(1)}
                  <span className="text-[11px] text-slate-500 font-normal ml-0.5">d</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-500">Distance</div>
                <div className="font-mono tabular-nums text-xs font-bold text-[#1B1954] mt-0.5">
                  {lunarInfo.distanceKm.toLocaleString()} km
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-500">Next Full / New</div>
                <div className="font-mono text-xs font-bold text-[#D91A8C] mt-0.5">
                  {formatShortDate(lunarInfo.nextFullMoon)} · {formatShortDate(lunarInfo.nextNewMoon)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Lunar Cycle Scrubber & 8-Phase Quick Bar */}
        <div className="p-4 bg-slate-50 space-y-2.5">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono font-semibold text-slate-500 shrink-0">
              Cycle
            </span>
            <input
              type="range"
              min={-15}
              max={30}
              step={0.5}
              value={lunarDayOffset}
              onChange={(e) => setLunarDayOffset(Number(e.target.value))}
              aria-label="Scrub days across the lunar phase cycle"
              className="flex-1 h-1.5 accent-[#D91A8C] bg-slate-200 rounded-full cursor-pointer"
            />
            <span className="text-[11px] font-mono font-bold tabular-nums text-[#1B1954] w-14 text-right shrink-0">
              {lunarDayOffset === 0
                ? 'Today'
                : `${lunarDayOffset > 0 ? '+' : ''}${lunarDayOffset.toFixed(1)}d`}
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
            {LUNAR_CYCLE_STOPS.map((stop) => {
              const diff = Math.abs(lunarInfo.phaseFraction - stop.fraction);
              const wrappedDiff = Math.min(diff, 1 - diff);
              const isNear = wrappedDiff < 0.06;
              return (
                <button
                  key={stop.label}
                  type="button"
                  onClick={() => handleJumpToLunarPhase(stop.fraction)}
                  className={`flex flex-col items-center gap-1 py-1.5 px-0.5 rounded-[3px] border text-[9px] font-mono transition-colors cursor-pointer ${
                    isNear
                      ? 'border-[#D91A8C] bg-[#D91A8C] text-white font-semibold'
                      : 'border-slate-200 bg-white text-slate-600 hover:text-[#1B1954] hover:border-[#D91A8C]/60'
                  }`}
                >
                  <MiniMoonIcon fraction={stop.fraction} />
                  <span className="truncate w-full text-center">{stop.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );

  return (
    <section
      id={mode === 'iss' ? 'iss-live' : mode === 'moon' ? 'moon-phase' : 'live-tracker'}
      aria-labelledby="live-tracker-heading"
      className={
        standalonePage
          ? 'relative min-h-screen py-8 sm:py-10 bg-[#141347] overflow-x-clip'
          : 'py-8 sm:py-10 border-t border-white/10'
      }
    >
      {standalonePage && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 left-1/4 w-[38rem] h-[20rem] rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[30rem] h-[24rem] rounded-full bg-[#D91A8C]/18 blur-3xl" />
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {standalonePage && (
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-white/15">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-indigo-200/80">
              <a href={ROUTES.explore} className="hover:text-white transition-colors">
                Explore
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-white font-semibold">
                {mode === 'iss' ? 'ISS Live Tracking' : 'Moon Phase Live'}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href={ROUTES.skyTonight}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors whitespace-nowrap"
              >
                <Telescope className="w-3.5 h-3.5 text-cyan-300" />
                <span>Sky Tonight</span>
              </a>
              <a
                href={ROUTES.starMap}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-cyan-300" />
                <span>Star Map</span>
              </a>
              {mode !== 'iss' && (
                <a
                  href={ROUTES.issLive}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white font-semibold transition-colors whitespace-nowrap shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>ISS Live Tracking</span>
                </a>
              )}
              {mode !== 'moon' && (
                <a
                  href={ROUTES.moonPhase}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white font-semibold transition-colors whitespace-nowrap shadow-sm"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Moon Phase Live</span>
                </a>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              {standalonePage ? (
                <h1
                  id="live-tracker-heading"
                  className="font-display font-bold tracking-tight text-[#C8ECFF] leading-[1.08]"
                  style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)' }}
                >
                  {mode === 'iss'
                    ? 'ISS Live Tracking'
                    : mode === 'moon'
                      ? 'Moon Phase Live'
                      : 'Live ISS Tracker & Phases of the Moon'}
                </h1>
              ) : (
                <h2
                  id="live-tracker-heading"
                  className="font-display text-xl sm:text-2xl font-bold text-[#C8ECFF]"
                >
                  {mode === 'iss'
                    ? 'ISS Live Tracking'
                    : mode === 'moon'
                      ? 'Moon Phase Live'
                      : 'Live ISS Tracker & Phases of the Moon'}
                </h2>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-cyan-300/35 text-xs font-mono text-cyan-200 tabular-nums">
                {utcTimeStr}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-indigo-100/80 mt-1.5">
              {mode === 'iss'
                ? 'Real-time International Space Station ground track, visibility footprint, solar terminator, and orbital telemetry.'
                : mode === 'moon'
                  ? 'Live shaded lunar illumination, age, Earth–Moon distance, upcoming Full and New Moons, and interactive cycle scrubbing.'
                  : 'Real-time orbital ground track and lunar illumination telemetry'}
            </p>
          </div>
        </div>

        {/* Dedicated ISS Top 4-Column Luminous White Banner (matches reference image top card) */}
        {mode === 'iss' && (
          <div className="mb-6 rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/75 shadow-[0_-4px_24px_rgba(34,211,238,0.3),0_12px_32px_rgba(217,26,140,0.22),0_18px_40px_rgba(7,6,36,0.5)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-4 sm:p-5 text-center flex flex-col items-center">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2">
                <Globe className="w-5 h-5" />
              </span>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Sub-Satellite Point
              </div>
              <div className="font-mono tabular-nums text-sm sm:text-base font-bold text-[#1B1954] mt-1">
                {formatCoord(iss.latitude, 'N', 'S')} · {formatCoord(iss.longitude, 'E', 'W')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-full">
                {overflightRegion}
              </p>
            </div>
            <div className="p-4 sm:p-5 text-center flex flex-col items-center">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2">
                <Telescope className="w-5 h-5" />
              </span>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Orbital Altitude
              </div>
              <div className="font-mono tabular-nums text-xl font-bold text-[#1B1954] mt-1">
                {iss.altitudeKm.toFixed(1)}{' '}
                <span className="text-xs font-normal text-slate-500">km</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Low Earth Orbit</p>
            </div>
            <div className="p-4 sm:p-5 text-center flex flex-col items-center">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2">
                <Compass className="w-5 h-5" />
              </span>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Ground Velocity
              </div>
              <div className="font-mono tabular-nums text-xl font-bold text-[#1B1954] mt-1">
                {Math.round(iss.velocityKmh).toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-500">km/h</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">7.66 km/s orbital speed</p>
            </div>
            <div className="p-4 sm:p-5 text-center flex flex-col items-center">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-2">
                <RefreshCw className="w-5 h-5" />
              </span>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Solar Illumination
              </div>
              <div className="font-mono text-base sm:text-lg font-bold text-[#D91A8C] mt-1">
                {iss.visibility === 'daylight' ? 'In Sunlight' : 'Earth Shadow'}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Horizon {Math.round(iss.footprintKm).toLocaleString()} km
              </p>
            </div>
          </div>
        )}

        {mode === 'combined' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {issCard}
            {moonCard}
          </div>
        ) : mode === 'iss' ? (
          issCard
        ) : (
          moonCard
        )}
      </div>
    </section>
  );
}
