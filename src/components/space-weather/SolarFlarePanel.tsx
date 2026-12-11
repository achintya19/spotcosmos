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

function getRScaleTextClasses(rScale: number): string {
  if (rScale >= 4) return 'text-rose-400';
  if (rScale >= 3) return 'text-red-400';
  if (rScale >= 1) return 'text-amber-300';
  return 'text-[#38BDF8]';
}

function getMagClassText(magClass: string): string {
  const lower = magClass.toLowerCase();
  if (lower.includes('delta')) return 'text-rose-300';
  if (lower.includes('gamma')) return 'text-amber-300';
  return 'text-[#38BDF8]';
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
    <section aria-labelledby="solar-flares-heading" className="space-y-6 min-w-0">
      {/* Top 4-Column Status Card */}
      <div className="cosmic-card overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-white/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Sun className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <h2
                id="solar-flares-heading"
                className="font-display text-lg sm:text-xl font-bold text-white"
              >
                Solar Flare Alerts &amp; X-Ray Flux Monitor
              </h2>
              <p className="text-xs text-slate-400">
                GOES-16/18 Primary Long-Channel (0.1–0.8 nm) Solar Irradiance
              </p>
            </div>
          </div>

          <span className="text-xs font-mono text-[#38BDF8] tabular-nums">
            {formatUtcFull(data.latestFlare.timestamp)}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/20">
          <div className="p-4 text-center flex flex-col items-center">
            <Radio className="w-4 h-4 text-[#38BDF8] mb-1.5" />
            <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400">
              NOAA Radio Scale
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-lg font-mono font-bold tabular-nums ${getRScaleTextClasses(
                  data.latestFlare.rScale
                )}`}
              >
                R{data.latestFlare.rScale}
              </span>
              <span className="text-sm font-semibold text-white">
                {data.latestFlare.rText}
              </span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Flame className="w-4 h-4 text-[#38BDF8] mb-1.5" />
            <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400">
              Current X-Ray Class
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tabular-nums text-white">
                {data.latestFlare.label}
              </span>
              <span className="text-xs text-slate-400">
                {data.latestFlare.letter}-Class
              </span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Zap className="w-4 h-4 text-amber-300 mb-1.5" />
            <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400">
              24H Peak Flare
            </span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-mono font-bold tabular-nums text-[#38BDF8]">
                {data.latestFlare.peak24hLabel}
              </span>
              <span className="text-[11px] font-mono text-slate-400">Peak</span>
            </div>
          </div>

          <div className="p-4 text-center flex flex-col items-center">
            <Activity className="w-4 h-4 text-[#38BDF8] mb-1.5" />
            <span className="text-[11px] uppercase tracking-[0.14em] text-slate-400">
              Peak Flux Reading
            </span>
            <p className="mt-2 text-xs sm:text-sm font-mono font-bold tabular-nums text-white truncate max-w-full">
              {formatScientificFlux(data.latestFlare.peak24hFlux)}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive X-Ray Flux Graph Card */}
      <div className="cosmic-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              GOES Solar X-Ray Flux (Log Scale)
            </h3>
            <p className="text-xs text-slate-400">
              Hover or drag across the curve to inspect flare magnitude and UTC timestamp
            </p>
          </div>

          <div
            role="group"
            aria-label="X-Ray flux timeframe"
            className="inline-flex items-center gap-1 self-start sm:self-auto"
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
                  className={`min-h-[40px] min-w-[54px] px-3.5 border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#38BDF8] text-black border-[#38BDF8]'
                      : 'bg-[#070B16]/90 text-slate-300 border-white/25 hover:text-white hover:border-[#38BDF8]'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>
        </div>

        {activePoint && activeClass && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#070B16]/90 border border-white/20 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">
                {hoverIdx !== null ? 'Selected' : 'Latest'}:
              </span>
              <span className="text-[#38BDF8] font-bold">{activeClass.label}</span>
              <span className="text-white">{formatScientificFlux(activePoint.flux)}</span>
            </div>
            <span className="text-slate-400">{formatUtcFull(activePoint.timestamp)}</span>
          </div>
        )}

        <div className="w-full overflow-hidden bg-[#070B16]/90 border border-white/20">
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
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.3" />
                <stop offset="65%" stopColor="#9333EA" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.01" />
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
                    fill="#94A3B8"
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
              stroke="rgba(216,167,232,0.28)"
              strokeWidth="1"
            />

            {chartGeometry.ticks.map((t, idx) => (
              <g key={idx}>
                <line
                  x1={t.x}
                  x2={t.x}
                  y1={PAD_T}
                  y2={CHART_H - PAD_B}
                  stroke="rgba(216,167,232,0.14)"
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
                  fill="#94A3B8"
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
                  stroke="#38BDF8"
                  strokeOpacity="0.45"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r="5.5"
                  fill="#000000"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="2.2" fill="#FFFFFF" />
              </g>
            )}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-400">
          <span className="text-cyan-300">C-Class (10⁻⁶)</span>
          <span className="text-amber-300">M-Class (10⁻⁵ · R1–R2)</span>
          <span className="text-rose-400">X-Class (10⁻⁴ · R3–R5)</span>
        </div>
      </div>

      {/* Active Sunspot Regions Card */}
      <div className="cosmic-card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/20">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Active Sunspot Regions &amp; 24H Flare Probabilities
            </h3>
            <p className="text-xs text-slate-400">
              Magnetic complexity (Hale classification) and forecast solar flare likelihood
            </p>
          </div>
          <span className="text-xs font-mono text-[#38BDF8] tabular-nums shrink-0">
            {data.activeRegions.length} Regions
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Region</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Magnetic Class</th>
                <th className="py-2.5 px-3 text-right">Spots</th>
                <th className="py-2.5 px-3 text-right">C-Flare</th>
                <th className="py-2.5 px-3 text-right">M-Flare</th>
                <th className="py-2.5 pl-3 text-right">X-Flare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/15 text-sm">
              {data.activeRegions.map((reg) => (
                <tr key={reg.region} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3 pr-3 font-mono font-bold text-white">
                    {reg.region}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-400">
                    {reg.location}
                  </td>
                  <td className={`py-3 px-3 text-xs font-semibold ${getMagClassText(reg.magClass)}`}>
                    {reg.magClass}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                    {reg.spotCount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-cyan-300 font-semibold">
                    {reg.cProb}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-amber-300 font-semibold">
                    {reg.mProb}%
                  </td>
                  <td className="py-3 pl-3 text-right font-mono tabular-nums text-[#38BDF8] font-semibold">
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
              className="bg-[#070B16]/90 border border-white/20 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-white text-sm">
                    {reg.region}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{reg.location}</span>
                </div>
                <span className={`text-[11px] font-semibold ${getMagClassText(reg.magClass)}`}>
                  {reg.magClass}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-[#080C17] border border-white/15 px-2.5 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    C-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-cyan-300">
                    {reg.cProb}%
                  </div>
                </div>
                <div className="bg-[#080C17] border border-white/15 px-2.5 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    M-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-amber-300">
                    {reg.mProb}%
                  </div>
                </div>
                <div className="bg-[#080C17] border border-white/15 px-2.5 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    X-Class
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-[#38BDF8]">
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
