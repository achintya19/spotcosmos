import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Compass,
  Eye,
  Globe,
  LocateFixed,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  AURORA_CITY_PRESETS,
  computeSolarAltitudeDeg,
  computeSubsolarPoint,
  evaluateAuroraVisibility,
  type AuroraCity,
  type SpaceWeatherPayload,
} from '../../services/spaceWeatherService';

interface AuroraMapPanelProps {
  data: SpaceWeatherPayload;
}

type MapViewMode = 'north' | 'south' | 'global';

const LAND_RINGS: [number, number][][] = (() => {
  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;
  const landGeo = feature(topology, topology.objects.land);
  const rings: [number, number][][] = [];

  const collect = (geom: { type: string; coordinates?: unknown; geometries?: unknown[] }) => {
    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates)) {
      for (const ring of geom.coordinates as [number, number][][]) {
        rings.push(ring);
      }
    } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
      for (const poly of geom.coordinates as [number, number][][][]) {
        for (const ring of poly) rings.push(ring);
      }
    } else if (geom.type === 'GeometryCollection' && Array.isArray(geom.geometries)) {
      for (const child of geom.geometries) {
        collect(child as { type: string; coordinates?: unknown; geometries?: unknown[] });
      }
    }
  };

  for (const f of landGeo.features) {
    if (f.geometry) {
      collect(
        f.geometry as unknown as { type: string; coordinates?: unknown; geometries?: unknown[] }
      );
    }
  }
  return rings;
})();

function projectPoint(
  lon: number,
  lat: number,
  mode: MapViewMode,
  width: number,
  height: number
): { x: number; y: number; visible: boolean } {
  if (mode === 'global') {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    return { x, y, visible: true };
  }

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.455;
  const minEdgeLat = 28;

  if (mode === 'north') {
    if (lat < minEdgeLat - 4) return { x: 0, y: 0, visible: false };
    const r = ((90 - lat) / (90 - minEdgeLat)) * radius;
    const theta = ((lon + 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
      visible: lat >= minEdgeLat,
    };
  }

  if (lat > -(minEdgeLat - 4)) return { x: 0, y: 0, visible: false };
  const r = ((90 + lat) / (90 - minEdgeLat)) * radius;
  const theta = ((-lon - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(theta),
    y: cy + r * Math.sin(theta),
    visible: lat <= -minEdgeLat,
  };
}

function unprojectPoint(
  x: number,
  y: number,
  mode: MapViewMode,
  width: number,
  height: number
): { lat: number; lon: number } | null {
  if (mode === 'global') {
    const lon = (x / width) * 360 - 180;
    const lat = 90 - (y / height) * 180;
    if (lat < -88 || lat > 88) return null;
    return { lat, lon };
  }

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.455;
  const minEdgeLat = 28;
  const dx = x - cx;
  const dy = y - cy;
  const r = Math.hypot(dx, dy);
  if (r > radius) return null;

  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (mode === 'north') {
    const lat = 90 - (r / radius) * (90 - minEdgeLat);
    let lon = angle - 90;
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    return { lat, lon };
  }

  const lat = -90 + (r / radius) * (90 - minEdgeLat);
  let lon = -angle - 90;
  while (lon > 180) lon -= 360;
  while (lon < -180) lon += 360;
  return { lat, lon };
}

function auroraColorForProb(prob: number): [number, number, number] {
  if (prob >= 75) return [244, 63, 94];
  if (prob >= 55) return [249, 115, 22];
  if (prob >= 38) return [234, 179, 8];
  if (prob >= 20) return [52, 211, 153];
  return [16, 185, 129];
}

function formatCoordShort(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}

export function AuroraMapPanel({ data }: AuroraMapPanelProps) {
  const [viewMode, setViewMode] = useState<MapViewMode>('north');
  const [offsetMinutes, setOffsetMinutes] = useState<number>(0);
  const [selectedLocation, setSelectedLocation] = useState<{
    label: string;
    lat: number;
    lon: number;
  }>({
    label: 'Tromsø, Norway',
    lat: 69.65,
    lon: 18.96,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [geoErrorMsg, setGeoErrorMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 720, height: 420 });

  const baseDate = useMemo(() => new Date(data.fetchedAt), [data.fetchedAt]);
  const forecastDate = useMemo(
    () => new Date(baseDate.getTime() + offsetMinutes * 60 * 1000),
    [baseDate, offsetMinutes]
  );

  const visibilityReport = useMemo(
    () =>
      evaluateAuroraVisibility(
        selectedLocation.lat,
        selectedLocation.lon,
        data.currentKp,
        data.ovation,
        baseDate,
        offsetMinutes
      ),
    [selectedLocation, data.currentKp, data.ovation, baseDate, offsetMinutes]
  );

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AURORA_CITY_PRESETS.slice(0, 8);
    return AURORA_CITY_PRESETS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h =
        viewMode === 'global'
          ? Math.max(220, Math.min(440, Math.round(w * 0.52)))
          : Math.max(300, Math.min(460, Math.round(w * 0.72)));
      setCanvasSize({ width: w, height: h });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvasSize;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#080C24';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const diskR = Math.min(width, height) * 0.455;

    ctx.save();
    if (viewMode !== 'global') {
      ctx.beginPath();
      ctx.arc(cx, cy, diskR, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, diskR);
      oceanGrad.addColorStop(0, '#101B46');
      oceanGrad.addColorStop(1, '#080D26');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, width, height);
    } else {
      const globalGrad = ctx.createLinearGradient(0, 0, 0, height);
      globalGrad.addColorStop(0, '#101A42');
      globalGrad.addColorStop(0.5, '#0B1230');
      globalGrad.addColorStop(1, '#101A42');
      ctx.fillStyle = globalGrad;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    if (viewMode === 'global') {
      for (let lat = -60; lat <= 60; lat += 30) {
        const y = ((90 - lat) / 180) * height;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let lon = -150; lon <= 150; lon += 30) {
        const x = ((lon + 180) / 360) * width;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
    } else {
      for (const ringLat of [40, 55, 70]) {
        const r = ((90 - ringLat) / (90 - 28)) * diskR;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let deg = 0; deg < 360; deg += 45) {
        const rad = (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + diskR * Math.cos(rad), cy + diskR * Math.sin(rad));
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#1B2A5A';
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
    ctx.lineWidth = 0.85;

    for (let r = 0; r < LAND_RINGS.length; r++) {
      const ring = LAND_RINGS[r];
      if (ring.length < 3) continue;
      ctx.beginPath();
      let started = false;
      let prevLon: number | null = null;
      for (let i = 0; i < ring.length; i++) {
        const [lon, lat] = ring[i];
        const pt = projectPoint(lon, lat, viewMode, width, height);
        if (!pt.visible) {
          started = false;
          prevLon = lon;
          continue;
        }
        const jump =
          viewMode === 'global' && prevLon !== null && Math.abs(lon - prevLon) > 165;
        if (!started || jump) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
        prevLon = lon;
      }
      if (started) {
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    const stepPx = viewMode === 'global' ? 8 : 7;
    for (let py = 0; py < height; py += stepPx) {
      for (let px = 0; px < width; px += stepPx) {
        const geo = unprojectPoint(px + stepPx * 0.5, py + stepPx * 0.5, viewMode, width, height);
        if (!geo) continue;
        const alt = computeSolarAltitudeDeg(geo.lat, geo.lon, forecastDate);
        if (alt < -0.5) {
          const darkness = Math.min(1, Math.max(0.18, -alt / 14));
          ctx.fillStyle = `rgba(3, 5, 20, ${(0.44 * darkness).toFixed(2)})`;
          ctx.fillRect(px, py, stepPx, stepPx);
        }
      }
    }

    const rotShiftLon = -(offsetMinutes / 60) * 15;
    const expandLat = (offsetMinutes / 90) * (data.currentKp >= 4 ? 1.8 : 0.7);
    const stampBase = viewMode === 'global' ? Math.max(8, width / 54) : Math.max(11, diskR / 15);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const points = data.ovation.points;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (viewMode === 'north' && p.lat < 25) continue;
      if (viewMode === 'south' && p.lat > -25) continue;

      let adjLon = p.lon + rotShiftLon;
      if (adjLon > 180) adjLon -= 360;
      if (adjLon < -180) adjLon += 360;
      const adjLat =
        p.lat >= 0 ? Math.max(28, p.lat - expandLat) : Math.min(-28, p.lat + expandLat);

      const pt = projectPoint(adjLon, adjLat, viewMode, width, height);
      if (!pt.visible) continue;

      const intensity = Math.min(1, p.prob / 90);
      const [r, g, b] = auroraColorForProb(p.prob);
      const rad = stampBase * (0.85 + intensity * 0.75);
      const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, rad);
      const alpha = 0.08 + intensity * 0.28;
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.45).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const sub = computeSubsolarPoint(forecastDate);
    const sunPt = projectPoint(sub.lon, sub.lat, viewMode, width, height);
    if (sunPt.visible) {
      ctx.beginPath();
      ctx.arc(sunPt.x, sunPt.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FBBF24';
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    const pinPt = projectPoint(
      selectedLocation.lon,
      selectedLocation.lat,
      viewMode,
      width,
      height
    );
    if (pinPt.visible) {
      ctx.beginPath();
      ctx.arc(pinPt.x, pinPt.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(217, 26, 140, 0.32)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pinPt.x, pinPt.y, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#EC4899';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();

    if (viewMode !== 'global') {
      ctx.beginPath();
      ctx.arc(cx, cy, diskR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = 'rgba(199, 210, 254, 0.78)';
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(viewMode === 'north' ? '90°N' : '90°S', cx, cy + 4);
      const lat60R = ((90 - 55) / (90 - 28)) * diskR;
      ctx.fillText(viewMode === 'north' ? '55°N' : '55°S', cx, cy - lat60R + 12);
    }
  }, [
    canvasSize,
    viewMode,
    data.ovation,
    data.currentKp,
    forecastDate,
    offsetMinutes,
    selectedLocation,
  ]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvasSize.width;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvasSize.height;
    const geo = unprojectPoint(x, y, viewMode, canvasSize.width, canvasSize.height);
    if (!geo) return;
    setSelectedLocation({
      label: `Custom (${formatCoordShort(geo.lat, geo.lon)})`,
      lat: Number(geo.lat.toFixed(2)),
      lon: Number(geo.lon.toFixed(2)),
    });
    setGeoErrorMsg(null);
  };

  const handleSelectCity = useCallback(
    (city: AuroraCity) => {
      setSelectedLocation({
        label: `${city.name}, ${city.country}`,
        lat: city.lat,
        lon: city.lon,
      });
      setSearchQuery('');
      setSearchOpen(false);
      setGeoErrorMsg(null);
      if (city.lat >= 28 && viewMode === 'south') {
        setViewMode('north');
      } else if (city.lat <= -28 && viewMode === 'north') {
        setViewMode('south');
      } else if (Math.abs(city.lat) < 28 && viewMode !== 'global') {
        setViewMode('global');
      }
    },
    [viewMode]
  );

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('error');
      setGeoErrorMsg('Browser geolocation is unavailable on this device.');
      return;
    }
    setGeoStatus('loading');
    setGeoErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(3));
        const lon = Number(pos.coords.longitude.toFixed(3));
        setSelectedLocation({
          label: `My Location (${formatCoordShort(lat, lon)})`,
          lat,
          lon,
        });
        setGeoStatus('idle');
        if (lat >= 28) setViewMode('north');
        else if (lat <= -28) setViewMode('south');
        else setViewMode('global');
      },
      () => {
        setGeoStatus('error');
        setGeoErrorMsg(
          'Location permission denied. Search any city above or tap directly on the map.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const verdictBadgeClass =
    visibilityReport.verdictTone === 'emerald'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
      : visibilityReport.verdictTone === 'cyan'
        ? 'bg-cyan-100 text-cyan-900 border-cyan-200'
        : visibilityReport.verdictTone === 'amber'
          ? 'bg-amber-100 text-amber-900 border-amber-200'
          : 'bg-[#F8D0EA] text-[#9E1265] border-[#E89CC9]';

  return (
    <section aria-labelledby="aurora-map-heading" className="space-y-5 min-w-0">
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/75 shadow-[0_-4px_24px_rgba(34,211,238,0.28),0_12px_32px_rgba(217,26,140,0.2),0_18px_38px_rgba(7,6,36,0.48)] p-4 sm:p-6">
        {/* Header & Projection Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="aurora-map-heading"
                className="text-base sm:text-lg font-bold text-[#1B1954] tracking-tight"
              >
                Northern &amp; Southern Lights (Aurora) Visibility Map
              </h2>
              <p className="text-xs text-slate-500">
                NOAA OVATION Auroral Oval Heatmap &amp; Real-Time Day/Night Solar Terminator
              </p>
            </div>
          </div>

          {/* Projection Pill Toggle (44px touch targets) */}
          <div
            role="group"
            aria-label="Aurora map hemisphere projection"
            className="grid grid-cols-3 sm:inline-flex items-center rounded-full bg-slate-100 border border-slate-200 p-1 gap-1"
          >
            {(
              [
                { id: 'north', label: 'Northern', full: 'Northern Hemisphere' },
                { id: 'south', label: 'Southern', full: 'Southern Hemisphere' },
                { id: 'global', label: 'Global', full: 'Global View' },
              ] as const
            ).map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setViewMode(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[40px] sm:min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#D91A8C] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#1B1954] hover:bg-white'
                  }`}
                >
                  <span className="sm:hidden">{opt.label}</span>
                  <span className="hidden sm:inline">{opt.full}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Map + Location Visibility Checker Split */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-5">
          {/* Left / Main: Dark Canvas Auroral Oval Map + Forecast Scrubber */}
          <div className="xl:col-span-7 space-y-3.5 min-w-0">
            <div
              ref={containerRef}
              className="relative w-full rounded-[4px] overflow-hidden border border-indigo-950/80 bg-[#080C24]"
            >
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                aria-label="Interactive NOAA OVATION Aurora probability map. Click or tap anywhere to inspect visibility."
                style={{ width: '100%', height: `${canvasSize.height}px` }}
                className="block cursor-crosshair"
              />

              <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#0B0F29]/90 border border-cyan-400/35 text-[11px] font-mono text-cyan-200 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-300" />
                <span>Tap map to pin location</span>
              </div>

              <div className="pointer-events-none absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-full bg-[#0B0F29]/90 border border-indigo-400/30 flex items-center gap-2 text-[10px] font-mono text-indigo-100">
                <span>10%</span>
                <span
                  aria-hidden="true"
                  className="w-20 h-2 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-rose-500"
                />
                <span>90%+</span>
              </div>
            </div>

            {/* Forecast Time Scrubber (0 to +90 Minutes) */}
            <div className="rounded-[4px] bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="aurora-time-scrubber"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B1954]"
                >
                  <Clock className="w-3.5 h-3.5 text-[#D91A8C]" />
                  <span>Forecast Time Scrubber</span>
                </label>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] text-xs font-mono font-bold tabular-nums">
                  {offsetMinutes === 0 ? 'Live Now' : `+${offsetMinutes} min`} ·{' '}
                  {forecastDate.toISOString().slice(11, 16)} UTC
                </span>
              </div>

              <input
                id="aurora-time-scrubber"
                type="range"
                min={0}
                max={90}
                step={5}
                value={offsetMinutes}
                onChange={(e) => setOffsetMinutes(Number(e.target.value))}
                className="w-full h-2.5 rounded-lg appearance-none bg-slate-200 accent-[#D91A8C] cursor-pointer"
              />

              <div className="grid grid-cols-4 gap-1.5">
                {[0, 30, 60, 90].map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => setOffsetMinutes(min)}
                    className={`min-h-[38px] rounded-full border text-xs font-mono font-bold transition-colors cursor-pointer ${
                      offsetMinutes === min
                        ? 'bg-[#D91A8C] border-[#D91A8C] text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-[#1B1954] hover:border-[#D91A8C]/60'
                    }`}
                  >
                    {min === 0 ? 'Now' : `+${min}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Crisp White/Slate Location Visibility Checker */}
          <div className="xl:col-span-5 flex flex-col gap-3 min-w-0">
            <div className="rounded-[4px] bg-slate-50 border border-slate-200 p-4 space-y-3.5 h-full">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1B1954] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D91A8C] shrink-0" />
                  <span>Location Visibility Checker</span>
                </h3>
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={geoStatus === 'loading'}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                  <span>{geoStatus === 'loading' ? 'Locating…' : 'Use My Location'}</span>
                </button>
              </div>

              {/* Searchable City Autocomplete */}
              <div className="relative">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    placeholder="Search city (e.g., Reykjavik, Fairbanks, Hobart)..."
                    aria-label="Search city for aurora visibility"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-[4px] bg-white border border-slate-300 text-sm text-[#1B1954] placeholder:text-slate-400 focus:outline-none focus:border-[#D91A8C] focus:ring-2 focus:ring-[#D91A8C]/20"
                  />
                </div>

                {searchOpen && (
                  <div className="absolute z-20 mt-1.5 w-full rounded-[4px] bg-white border border-slate-300 shadow-2xl max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {filteredCities.length > 0 ? (
                      filteredCities.map((city) => (
                        <button
                          key={`${city.name}-${city.country}`}
                          type="button"
                          onClick={() => handleSelectCity(city)}
                          className="w-full min-h-[44px] px-3.5 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#FDF2F8] transition-colors cursor-pointer"
                        >
                          <span className="text-sm text-[#1B1954] font-semibold">
                            {city.name}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              {city.country}
                            </span>
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 shrink-0">
                            {formatCoordShort(city.lat, city.lon)}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-3.5 py-3 text-xs text-slate-500">
                        No preset city matched. Tap anywhere on the map to check exact coordinates.
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="w-full min-h-[38px] text-center text-xs font-semibold text-[#D91A8C] hover:bg-slate-50 cursor-pointer"
                    >
                      Close list
                    </button>
                  </div>
                )}
              </div>

              {geoErrorMsg && (
                <p className="text-xs text-amber-900 bg-amber-100 border border-amber-300 rounded-[4px] px-3 py-2">
                  {geoErrorMsg}
                </p>
              )}

              {/* Active Location Banner */}
              <div className="rounded-[4px] bg-white border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1B1954] truncate">
                    {selectedLocation.label}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {formatCoordShort(selectedLocation.lat, selectedLocation.lon)} · Geomag{' '}
                    {Math.abs(visibilityReport.geomagLat).toFixed(1)}°
                    {visibilityReport.geomagLat >= 0 ? 'N' : 'S'}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${verdictBadgeClass}`}
                >
                  {visibilityReport.verdict}
                </span>
              </div>

              {/* 4-Metric Visibility Readout Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[4px] bg-white border border-slate-200 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Eye className="w-3.5 h-3.5 text-[#D91A8C] shrink-0" />
                    <span>Viewing Chance</span>
                  </div>
                  <div className="mt-1.5 text-2xl font-mono font-bold tabular-nums text-[#1B1954]">
                    {visibilityReport.probabilityPct}%
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(4, visibilityReport.probabilityPct)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-[#D91A8C] transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="rounded-[4px] bg-white border border-slate-200 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Compass className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                    <span>Min Kp Needed</span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs font-mono tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Overhead:</span>
                      <span className="font-bold text-[#1B1954]">
                        Kp {visibilityReport.minKpOverhead}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Horizon:</span>
                      <span className="font-bold text-[#D91A8C]">
                        Kp {visibilityReport.minKpHorizon}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[4px] bg-white border border-slate-200 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {visibilityReport.isDarkEnough ? (
                      <Moon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                    <span>Sky Darkness</span>
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm font-bold text-[#1B1954]">
                    {visibilityReport.darknessStatus}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-slate-500">
                    Sun alt {visibilityReport.solarAltitudeDeg.toFixed(1)}°
                  </div>
                </div>

                <div className="rounded-[4px] bg-white border border-slate-200 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-[#D91A8C] shrink-0" />
                    <span>Peak Window</span>
                  </div>
                  <div className="mt-1.5 text-xs font-mono font-bold text-[#1B1954] leading-snug">
                    {visibilityReport.peakWindowLocal}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">Near magnetic midnight</div>
                </div>
              </div>

              {/* Soft Pink/Magenta Quick Hotspot Pill Tags (matching reference card tags) */}
              <div className="pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Quick Aurora Hotspots
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Tromsø',
                    'Fairbanks',
                    'Reykjavik',
                    'Yellowknife',
                    'Invercargill',
                    'Ushuaia',
                  ].map((name) => {
                    const city = AURORA_CITY_PRESETS.find((c) => c.name === name);
                    if (!city) return null;
                    const active = selectedLocation.label.startsWith(city.name);
                    return (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => handleSelectCity(city)}
                        className={`min-h-[34px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D91A8C] text-white shadow-sm'
                            : 'bg-[#F8D0EA] text-[#9E1265] hover:bg-[#F3B5DD]'
                        }`}
                      >
                        {city.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
