import { useMemo, useState } from 'react';
import {
  ChevronDown,
  Compass,
  Gauge,
  Navigation,
  Radio,
  Satellite,
  ShieldAlert,
  Wind,
  Zap,
} from 'lucide-react';
import {
  classifyKpScale,
  type KpImpactDetail,
  type KpInterval,
  type SpaceWeatherPayload,
} from '../../services/spaceWeatherService';

interface GeomagneticPanelProps {
  data: SpaceWeatherPayload;
}

const IMPACT_ICONS: Record<KpImpactDetail['id'], typeof Satellite> = {
  satellites: Satellite,
  gps: Navigation,
  'hf-radio': Radio,
  'power-grids': Zap,
};

function kpBarHex(kp: number): string {
  if (kp >= 7.67) return '#38BDF8';
  if (kp >= 4.67) return '#F43F5E';
  if (kp >= 3.67) return '#F59E0B';
  return '#10B981';
}

function kpToneTextClasses(tone: 'emerald' | 'amber' | 'rose' | 'fuchsia'): string {
  switch (tone) {
    case 'fuchsia':
      return 'text-[#38BDF8]';
    case 'rose':
      return 'text-rose-400';
    case 'amber':
      return 'text-amber-300';
    default:
      return 'text-emerald-300';
  }
}

function impactToneClasses(tone: KpImpactDetail['tone']): string {
  if (tone === 'rose') return 'text-rose-300';
  if (tone === 'amber') return 'text-amber-300';
  return 'text-[#38BDF8]';
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const start = {
    x: cx + r * Math.cos(rad(endAngleDeg)),
    y: cy + r * Math.sin(rad(endAngleDeg)),
  };
  const end = {
    x: cx + r * Math.cos(rad(startAngleDeg)),
    y: cy + r * Math.sin(rad(startAngleDeg)),
  };
  const largeArc = endAngleDeg - startAngleDeg <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

export function GeomagneticPanel({ data }: GeomagneticPanelProps) {
  const kpMeta = useMemo(() => classifyKpScale(data.currentKp), [data.currentKp]);
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);
  const [openAccordionId, setOpenAccordionId] = useState<KpImpactDetail['id']>('satellites');

  const forecast = data.kpForecast;
  const activeInterval: KpInterval | null =
    selectedBarIdx !== null && forecast[selectedBarIdx]
      ? forecast[selectedBarIdx]
      : forecast.find((f) => f.status === 'estimated') ?? forecast[0] ?? null;

  const clampedKp = Math.max(0, Math.min(9, data.currentKp));
  const needleAngle = -120 + (clampedKp / 9) * 240;
  const needleRad = ((needleAngle - 90) * Math.PI) / 180;
  const knobX = 110 + 78 * Math.cos(needleRad);
  const knobY = 108 + 78 * Math.sin(needleRad);

  const groupedDays = useMemo(() => {
    const groups: { label: 'Today' | 'Tomorrow' | 'Day 3'; startIdx: number; count: number }[] =
      [];
    let cursor = 0;
    for (const label of ['Today', 'Tomorrow', 'Day 3'] as const) {
      const count = forecast.filter((f) => f.dayLabel === label).length;
      if (count > 0) {
        groups.push({ label, startIdx: cursor, count });
        cursor += count;
      }
    }
    return groups;
  }, [forecast]);

  const peak3DayKp = useMemo(
    () => forecast.reduce((max, item) => Math.max(max, item.kp), data.currentKp),
    [forecast, data.currentKp]
  );

  const bzSouthward = data.solarWind.bzNt <= -4;
  const windFast = data.solarWind.speedKms >= 500;

  return (
    <section aria-labelledby="geomagnetic-heading" className="space-y-6 min-w-0">
      {/* Live Kp Gauge + Solar Wind Card */}
      <div className="cosmic-card overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-white/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Gauge className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <h2
                id="geomagnetic-heading"
                className="font-display text-lg sm:text-xl font-bold text-white"
              >
                Geomagnetic Storm Forecast (Kp-Index)
              </h2>
              <p className="text-xs text-slate-400">
                Planetary K-Index (0–9), NOAA G-Scale &amp; DSCOVR L1 Solar Wind
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-[0.12em] ${kpToneTextClasses(
              kpMeta.tone
            )}`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>
              {kpMeta.gCode} · {kpMeta.label}
            </span>
          </span>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* SVG Radial Kp Gauge */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#070B16]/90 border border-white/20 p-3">
            <svg
              viewBox="0 0 220 156"
              role="img"
              aria-label={`Current planetary Kp-Index is ${clampedKp.toFixed(1)} out of 9 (${kpMeta.gCode} ${kpMeta.label})`}
              className="w-full max-w-[230px] h-auto"
            >
              <path
                d={describeArc(110, 108, 78, -120, -24)}
                fill="none"
                stroke="#10B981"
                strokeWidth="12"
                strokeLinecap="round"
                strokeOpacity="0.25"
              />
              <path
                d={describeArc(110, 108, 78, -20, 6)}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="12"
                strokeOpacity="0.3"
              />
              <path
                d={describeArc(110, 108, 78, 10, 84)}
                fill="none"
                stroke="#F43F5E"
                strokeWidth="12"
                strokeOpacity="0.3"
              />
              <path
                d={describeArc(110, 108, 78, 88, 120)}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="12"
                strokeLinecap="round"
                strokeOpacity="0.35"
              />

              {clampedKp > 0.1 && (
                <path
                  d={describeArc(110, 108, 78, -120, needleAngle)}
                  fill="none"
                  stroke={kpMeta.barColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              )}

              {[0, 3, 5, 7, 9].map((tick) => {
                const ang = -120 + (tick / 9) * 240;
                const r = ((ang - 90) * Math.PI) / 180;
                const tx = 110 + 96 * Math.cos(r);
                const ty = 108 + 96 * Math.sin(r) + 3;
                return (
                  <text
                    key={tick}
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {tick}
                  </text>
                );
              })}

              <circle
                cx={knobX}
                cy={knobY}
                r="7"
                fill="#FFFFFF"
                stroke="#000000"
                strokeWidth="2.8"
              />

              <text
                x="110"
                y="98"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="32"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {clampedKp.toFixed(1)}
              </text>
              <text
                x="110"
                y="118"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="11"
                letterSpacing="1.6"
                fontWeight="600"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                KP INDEX
              </text>
              <text
                x="110"
                y="142"
                textAnchor="middle"
                fill="#38BDF8"
                fontSize="12"
                fontWeight="700"
              >
                {kpMeta.gCode} · {kpMeta.label}
              </text>
            </svg>
          </div>

          {/* Live Solar Wind Telemetry Tiles */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="bg-[#070B16]/90 border border-white/20 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-slate-400">
                  <Wind className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span>Wind Speed</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={`text-xl font-mono font-bold tabular-nums ${
                      windFast ? 'text-[#38BDF8]' : 'text-white'
                    }`}
                  >
                    {data.solarWind.speedKms}
                  </span>
                  <span className="text-xs font-mono text-slate-400">km/s</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {windFast ? 'Elevated stream' : 'Nominal stream'}
                </p>
              </div>

              <div className="bg-[#070B16]/90 border border-white/20 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-slate-400">
                  <Compass className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span>IMF Bz</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={`text-xl font-mono font-bold tabular-nums ${
                      bzSouthward ? 'text-rose-400' : 'text-emerald-300'
                    }`}
                  >
                    {data.solarWind.bzNt > 0 ? `+${data.solarWind.bzNt}` : data.solarWind.bzNt}
                  </span>
                  <span className="text-xs font-mono text-slate-400">nT</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {bzSouthward ? 'Southward (Aurora +)' : 'North / Neutral'}
                </p>
              </div>

              <div className="bg-[#070B16]/90 border border-white/20 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-slate-400">
                  <Zap className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span>Density</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-xl font-mono font-bold tabular-nums text-white">
                    {data.solarWind.densityPcm3}
                  </span>
                  <span className="text-xs font-mono text-slate-400">p/cm³</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">IMF Bt {data.solarWind.btNt} nT</p>
              </div>
            </div>

            <div className="bg-[#070B16]/90 border border-white/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                3-Day Forecast Peak:{' '}
                <strong className="font-mono text-[#38BDF8]">
                  Kp {peak3DayKp.toFixed(1)} ({classifyKpScale(peak3DayKp).gCode})
                </strong>
              </span>
              <span className="text-slate-400">
                Southward IMF Bz (&lt; 0 nT) opens Earth&apos;s magnetosphere to auroral storms.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Day Kp Forecast Bar Chart Card */}
      <div className="cosmic-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              3-Day Planetary Kp Forecast (3-Hour Intervals)
            </h3>
            <p className="text-xs text-slate-400">
              Tap or hover any 3-hour bar to inspect storm level and UTC timing
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
            <span className="text-emerald-300">Quiet (0–3)</span>
            <span className="text-amber-300">Unsettled (4)</span>
            <span className="text-rose-400">Storm (5–9)</span>
          </div>
        </div>

        {activeInterval && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#070B16]/90 border border-white/20 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-3">
              <span className="text-slate-400">{activeInterval.dayLabel}</span>
              <span className="text-white font-semibold">
                {String(activeInterval.hourUtc).padStart(2, '0')}:00–
                {String((activeInterval.hourUtc + 3) % 24).padStart(2, '0')}:00 UTC
              </span>
              <span
                className="font-bold"
                style={{ color: kpBarHex(activeInterval.kp) }}
              >
                Kp {activeInterval.kp.toFixed(1)} ({classifyKpScale(activeInterval.kp).gCode})
              </span>
            </div>
            <span className="uppercase text-[10px] tracking-[0.14em] font-semibold text-[#38BDF8]">
              {activeInterval.status}
            </span>
          </div>
        )}

        <div className="bg-[#070B16]/90 border border-white/20 p-3 sm:p-4">
          <div className="relative h-48 flex items-end gap-1 sm:gap-1.5 pt-4 pb-1">
            {[
              { kp: 7, label: 'Kp 7 (G3)', color: 'border-[#38BDF8]/40 text-[#38BDF8]' },
              { kp: 5, label: 'Kp 5 (G1 Storm)', color: 'border-rose-400/50 text-rose-300' },
              { kp: 3, label: 'Kp 3', color: 'border-slate-500/40 text-slate-400' },
            ].map((ref) => (
              <div
                key={ref.kp}
                style={{ bottom: `${(ref.kp / 9) * 100}%` }}
                className={`pointer-events-none absolute inset-x-0 border-t border-dashed ${ref.color}`}
              >
                <span className="absolute right-0 -top-4 text-[10px] font-mono bg-[#070B16]/90 px-1">
                  {ref.label}
                </span>
              </div>
            ))}

            {forecast.map((item, idx) => {
              const heightPct = Math.max(8, (Math.min(9, item.kp) / 9) * 100);
              const color = kpBarHex(item.kp);
              const isSelected = selectedBarIdx === idx;
              const isDayBoundary = idx > 0 && forecast[idx - 1].dayLabel !== item.dayLabel;

              return (
                <button
                  key={`${item.timeTag}-${idx}`}
                  type="button"
                  onMouseEnter={() => setSelectedBarIdx(idx)}
                  onFocus={() => setSelectedBarIdx(idx)}
                  onClick={() => setSelectedBarIdx(idx)}
                  aria-label={`${item.dayLabel} ${String(item.hourUtc).padStart(2, '0')}:00 UTC, Kp ${item.kp.toFixed(1)}`}
                  className={`group relative flex-1 h-full flex flex-col justify-end items-center min-w-0 cursor-pointer focus-visible:outline-none ${
                    isDayBoundary ? 'ml-1.5 sm:ml-2.5' : ''
                  }`}
                >
                  {isDayBoundary && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-1 sm:-left-1.5 top-0 bottom-0 w-px bg-sky-400/30"
                    />
                  )}
                  <span
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: color,
                      opacity: isSelected ? 1 : item.status === 'predicted' ? 0.78 : 0.96,
                    }}
                    className={`w-full transition-all duration-150 ${
                      isSelected ? 'ring-2 ring-white' : 'group-hover:brightness-125'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-white/20 grid grid-cols-3 text-center text-xs font-mono text-slate-400">
            {groupedDays.map((g) => (
              <span key={g.label}>{g.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Real-World Impact Breakdown Card */}
      <div className="cosmic-card p-4 sm:p-6">
        <div className="mb-4 pb-3 border-b border-white/20">
          <h3 className="font-display text-lg font-bold text-white">
            Geomagnetic Impact Breakdown ({kpMeta.gCode} Conditions)
          </h3>
          <p className="text-xs text-slate-400">
            Real-world effects calibrated to current planetary geomagnetic activity
          </p>
        </div>

        {/* Desktop 2x2 Grid */}
        <div className="hidden md:grid grid-cols-2 gap-3.5">
          {kpMeta.impacts.map((impact) => {
            const Icon = IMPACT_ICONS[impact.id];
            return (
              <div
                key={impact.id}
                className="bg-[#070B16]/90 border border-white/20 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <h4 className="text-sm font-bold text-white truncate">{impact.title}</h4>
                  </div>
                  <span
                    className={`text-[11px] font-mono uppercase tracking-[0.1em] font-semibold shrink-0 ${impactToneClasses(
                      impact.tone
                    )}`}
                  >
                    {impact.severityLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{impact.summary}</p>
                <p className="text-[11px] text-slate-400 pt-1.5 border-t border-white/15">
                  {impact.guidance}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile Collapsible Accordion */}
        <div className="md:hidden space-y-2">
          {kpMeta.impacts.map((impact) => {
            const Icon = IMPACT_ICONS[impact.id];
            const isOpen = openAccordionId === impact.id;
            return (
              <div
                key={impact.id}
                className="bg-[#070B16]/90 border border-white/20 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenAccordionId((prev) => (prev === impact.id ? prev : impact.id))
                  }
                  className="w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <span className="text-sm font-semibold text-white truncate">
                      {impact.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10.5px] font-mono font-semibold ${impactToneClasses(
                        impact.tone
                      )}`}
                    >
                      {impact.severityLabel}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-[#38BDF8]' : ''
                      }`}
                    />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-white/15 bg-[#080C17] space-y-1.5">
                    <p className="text-xs text-slate-300 leading-relaxed">{impact.summary}</p>
                    <p className="text-[11px] text-slate-400">{impact.guidance}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
