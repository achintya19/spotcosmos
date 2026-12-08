import { useMemo, useRef, useState } from 'react';
import { Activity, Flame, Radio, Sun, Zap } from 'lucide-react';
import {
  classifyXrayFlux,
  formatScientificFlux,
  type SpaceWeatherPayload,
  type XrayTimeframe,
} from '../../services/spaceWeatherService';

interface SolarFlarePanelProps {
  data: SpaceWeatherPayload;
}

const TIMEFRAMES: { id: XrayTimeframe; label: string; subtitle: string }[] = [
  { id: '24H', label: '24H', subtitle: 'Past 24 Hours' },
  { id: '3D', label: '3D', subtitle: 'Past 3 Days' },
  { id: '7D', label: '7D', subtitle: 'Past 7 Days' },
];

const CHART_W = 760;
const CHART_H = 264;
const PAD_L = 52;
const PAD_R = 46;
const PAD_T = 18;
const PAD_B = 34;

const LOG_MIN = -8;
const LOG_MAX = -3;

const THRESHOLDS = [
  { label: 'X', exp: -4, color: '#F43F5E', desc: 'X-Class (Major)' },
  { label: 'M', exp: -5, color: '#F59E0B', desc: 'M-Class (Moderate)' },
  { label: 'C', exp: -6, color: '#22D3EE', desc: 'C-Class (Minor)' },
  { label: 'B', exp: -7, color: '#10B981', desc: 'B-Class (Background)' },
];

function fluxToY(flux: number): number {
  const clamped = Math.max(Math.pow(10, LOG_MIN), Math.min(Math.pow(10, LOG_MAX), flux));
  const logVal = Math.log10(clamped);
  const ratio = (logVal - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return PAD_T + (1 - ratio) * (CHART_H - PAD_T - PAD_B);
}

function formatUtcShort(ms: number, timeframe: XrayTimeframe): string {
  const d = new Date(ms);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  if (timeframe === '24H') return `${hh}:${mm}`;
  const mon = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = d.getUTCDate();
  return `${mon} ${day}`;
}

function formatUtcFull(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'UTC Live';
  return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

function getRScaleBadgeClasses(rScale: number): string {
  if (rScale >= 4) return 'bg-rose-600 text-white';
  if (rScale >= 3) return 'bg-red-600 text-white';
  if (rScale >= 1) return 'bg-amber-500 text-slate-950';
  return 'bg-[#F8D0EA] text-[#9E1265]';
}

function getMagClassBadge(magClass: string): string {
  const lower = magClass.toLowerCase();
  if (lower.includes('delta')) {
    return 'bg-[#F8D0EA] text-[#9E1265] border-[#E89CC9]';
  }
  if (lower.includes('gamma')) {
    return 'bg-amber-100 text-amber-900 border-amber-300';
  }
  return 'bg-indigo-50 text-[#1B1954] border-indigo-200';
}

export function SolarFlarePanel({ data }: SolarFlarePanelProps) {
  const [timeframe, setTimeframe] = useState<XrayTimeframe>('24H');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const points = data.xrayByTimeframe[timeframe];

  const chartGeometry = useMemo(() => {
    if (!points.length) {
      return {
        linePath: '',
        areaPath: '',
        coords: [] as { x: number; y: number }[],
        ticks: [] as { x: number; label: string }[],
      };
    }
    const minT = points[0].timeMs;
    const maxT = Math.max(minT + 1, points[points.length - 1].timeMs);
    const plotW = CHART_W - PAD_L - PAD_R;
    const bottomY = CHART_H - PAD_B;

    const coords = points.map((pt) => {
      const x = PAD_L + ((pt.timeMs - minT) / (maxT - minT)) * plotW;
      const y = fluxToY(pt.flux);
      return { x, y };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${bottomY} L${coords[0].x.toFixed(1)},${bottomY} Z`;

    const tickCount = 5;
    const ticks: { x: number; label: string }[] = [];
    for (let i = 0; i <= tickCount; i++) {
      const frac = i / tickCount;
      const tMs = minT + frac * (maxT - minT);
      ticks.push({
        x: PAD_L + frac * plotW,
        label: formatUtcShort(tMs, timeframe),
      });
    }

    return { linePath, areaPath, coords, ticks };
  }, [points, timeframe]);

  const handlePointerInteract = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * CHART_W;
    const plotW = CHART_W - PAD_L - PAD_R;
    const clampedFrac = Math.max(0, Math.min(1, (relX - PAD_L) / plotW));
    const idx = Math.round(clampedFrac * (points.length - 1));
    setHoverIdx(idx);
  };

  const activePoint =
    hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : points[points.length - 1];
  const activeCoord =
    hoverIdx !== null && chartGeometry.coords[hoverIdx]
      ? chartGeometry.coords[hoverIdx]
      : chartGeometry.coords[chartGeometry.coords.length - 1];
  const activeClass = activePoint ? classifyXrayFlux(activePoint.flux) : null;

  return (
    <section aria-labelledby="solar-flares-heading" className="space-y-5 min-w-0">
      {/* Top Luminous White 4-Column Status Hero Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/75 shadow-[0_-4px_24px_rgba(34,211,238,0.28),0_12px_32px_rgba(217,26,140,0.2),0_18px_38px_rgba(7,6,36,0.48)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm shrink-0">
              <Sun className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="solar-flares-heading"
                className="text-base sm:text-lg font-bold text-[#1B1954] tracking-tight"
              >
                Solar Flare Alerts &amp; X-Ray Flux Monitor
              </h2>
              <p className="text-xs text-slate-500">
                GOES-16/18 Primary Long-Channel (0.1–0.8 nm) Solar Irradiance
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8D0EA] text-[#9E1265] text-xs font-mono font-semibold tabular-nums">
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D91A8C] opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D91A8C]" />
            </span>
            <span>{formatUtcFull(data.latestFlare.timestamp)}</span>
          </div>
        </div>

        {/* 4-Column Divided Feature Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-4 text-center flex flex-col items-center">
            <Radio className="w-5 h-5 text-cyan-600 mb-1.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              NOAA Radio Scale
            </span>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums ${getRScaleBadgeClasses(
                  data.latestFlare.rScale
                )}`}
              >
                R{data.latestFlare.rScale}
              </span>
              <span className="text-sm font-bold text-[#1B1954]">
                {data.latestFlare.rText}
              </span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Flame className="w-5 h-5 text-[#D91A8C] mb-1.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Current X-Ray Class
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tabular-nums text-[#1B1954]">
                {data.latestFlare.label}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {data.latestFlare.letter}-Class
              </span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Zap className="w-5 h-5 text-amber-500 mb-1.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              24H Peak Flare
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tabular-nums text-[#D91A8C]">
                {data.latestFlare.peak24hLabel}
              </span>
              <span className="text-[11px] font-mono text-slate-500">Peak</span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Activity className="w-5 h-5 text-indigo-600 mb-1.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Peak Flux Reading
            </span>
            <p className="mt-2 text-xs sm:text-sm font-mono font-bold tabular-nums text-[#1B1954] truncate max-w-full">
              {formatScientificFlux(data.latestFlare.peak24hFlux)}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive X-Ray Flux Graph White Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
          <div>
            <h3 className="text-base font-bold text-[#1B1954]">
              GOES Solar X-Ray Flux (Log Scale)
            </h3>
            <p className="text-xs text-slate-500">
              Tap or drag across the curve to inspect flare magnitude and UTC timestamp
            </p>
          </div>

          {/* Magenta Active Timeframe Pill Toggles (44px touch targets) */}
          <div
            role="group"
            aria-label="X-Ray flux timeframe"
            className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 p-1 self-start sm:self-auto"
          >
            {TIMEFRAMES.map((tf) => {
              const active = timeframe === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => {
                    setTimeframe(tf.id);
                    setHoverIdx(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[40px] sm:min-h-[34px] min-w-[54px] px-3.5 rounded-full text-xs font-mono font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D91A8C] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#1B1954] hover:bg-white'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Inspection Strip */}
        {activePoint && activeClass && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-[4px] bg-slate-50 border border-slate-200 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-2.5">
              <span className="text-slate-500">
                {hoverIdx !== null ? 'Selected' : 'Latest'}:
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-bold">
                {activeClass.label}
              </span>
              <span className="text-[#1B1954] font-semibold">
                {formatScientificFlux(activePoint.flux)}
              </span>
            </div>
            <span className="text-slate-500">{formatUtcFull(activePoint.timestamp)}</span>
          </div>
        )}

        {/* Dark Deep-Indigo Chart Stage Framed Inside Crisp White Card */}
        <div className="w-full overflow-hidden rounded-[4px] bg-[#0B0F29] border border-indigo-950/80">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            role="img"
            aria-label={`GOES X-Ray Flux chart over ${timeframe}`}
            className="w-full h-auto block touch-none select-none cursor-crosshair"
            onPointerMove={(e) => handlePointerInteract(e.clientX)}
            onPointerDown={(e) => handlePointerInteract(e.clientX)}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="xrayAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.34" />
                <stop offset="65%" stopColor="#D91A8C" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#0B0F29" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="xrayStrokeGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="48%" stopColor="#22D3EE" />
                <stop offset="76%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#F43F5E" />
              </linearGradient>
            </defs>

            {THRESHOLDS.map((th) => {
              const y = fluxToY(Math.pow(10, th.exp));
              const isAlert = th.label === 'C' || th.label === 'M' || th.label === 'X';
              return (
                <g key={th.label}>
                  <line
                    x1={PAD_L}
                    x2={CHART_W - PAD_R}
                    y1={y}
                    y2={y}
                    stroke={th.color}
                    strokeOpacity={isAlert ? 0.56 : 0.28}
                    strokeWidth={isAlert ? 1.15 : 0.9}
                    strokeDasharray={isAlert ? '5 4' : '2 4'}
                  />
                  <text
                    x={PAD_L - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#A5B4FC"
                    fontSize="10"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    1e{th.exp}
                  </text>
                  <text
                    x={CHART_W - PAD_R + 8}
                    y={y + 4}
                    textAnchor="start"
                    fill={th.color}
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {th.label}1
                  </text>
                </g>
              );
            })}

            <line
              x1={PAD_L}
              x2={CHART_W - PAD_R}
              y1={CHART_H - PAD_B}
              y2={CHART_H - PAD_B}
              stroke="#312E81"
              strokeWidth="1"
            />

            {chartGeometry.ticks.map((t, idx) => (
              <g key={idx}>
                <line
                  x1={t.x}
                  x2={t.x}
                  y1={PAD_T}
                  y2={CHART_H - PAD_B}
                  stroke="#312E81"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <text
                  x={t.x}
                  y={CHART_H - 12}
                  textAnchor={
                    idx === 0
                      ? 'start'
                      : idx === chartGeometry.ticks.length - 1
                        ? 'end'
                        : 'middle'
                  }
                  fill="#A5B4FC"
                  fontSize="10"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {t.label}
                </text>
              </g>
            ))}

            {chartGeometry.areaPath && (
              <path d={chartGeometry.areaPath} fill="url(#xrayAreaGrad)" />
            )}
            {chartGeometry.linePath && (
              <path
                d={chartGeometry.linePath}
                fill="none"
                stroke="url(#xrayStrokeGrad)"
                strokeWidth="2.3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}

            {activeCoord && (
              <g>
                <line
                  x1={activeCoord.x}
                  x2={activeCoord.x}
                  y1={PAD_T}
                  y2={CHART_H - PAD_B}
                  stroke="#E2E8F0"
                  strokeOpacity="0.4"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r="5.5"
                  fill="#0B0F29"
                  stroke="#22D3EE"
                  strokeWidth="2.2"
                />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="2.2" fill="#F472B6" />
              </g>
            )}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900 font-semibold">
            C-Class (10⁻⁶)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
            M-Class (10⁻⁵ · R1–R2)
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
            X-Class (10⁻⁴ · R3–R5)
          </span>
        </div>
      </div>

      {/* Active Sunspot Regions White Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-[#1B1954]">
              Active Sunspot Regions &amp; 24H Flare Probabilities
            </h3>
            <p className="text-xs text-slate-500">
              Magnetic complexity (Hale classification) and forecast solar flare likelihood
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] text-xs font-mono font-bold tabular-nums shrink-0">
            {data.activeRegions.length} Regions
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Region</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Magnetic Class</th>
                <th className="py-2.5 px-3 text-right">Spots</th>
                <th className="py-2.5 px-3 text-right">C-Flare</th>
                <th className="py-2.5 px-3 text-right">M-Flare</th>
                <th className="py-2.5 pl-3 text-right">X-Flare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {data.activeRegions.map((reg) => (
                <tr key={reg.region} className="hover:bg-indigo-50/50 transition-colors">
                  <td className="py-3 pr-3 font-mono font-bold text-[#1B1954]">
                    {reg.region}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-600">
                    {reg.location}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold ${getMagClassBadge(
                        reg.magClass
                      )}`}
                    >
                      {reg.magClass}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 font-medium">
                    {reg.spotCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-cyan-700 font-bold">
                    {reg.cProb}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-600 font-bold">
                    {reg.mProb}%
                  </td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums text-[#D91A8C] font-bold">
                    {reg.xProb}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden space-y-2.5">
          {data.activeRegions.map((reg) => (
            <div
              key={reg.region}
              className="rounded-[4px] bg-slate-50 border border-slate-200 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#1B1954] text-sm">
                    {reg.region}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{reg.location}</span>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${getMagClassBadge(
                    reg.magClass
                  )}`}
                >
                  {reg.magClass}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-[4px] bg-white border border-slate-200 px-2.5 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    C-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-cyan-700">
                    {reg.cProb}%
                  </div>
                </div>
                <div className="rounded-[4px] bg-white border border-slate-200 px-2.5 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    M-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-amber-600">
                    {reg.mProb}%
                  </div>
                </div>
                <div className="rounded-[4px] bg-white border border-slate-200 px-2.5 py-2 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    X-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-[#D91A8C]">
                    {reg.xProb}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
