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
  if (kp >= 7.67) return '#D91A8C';
  if (kp >= 4.67) return '#F43F5E';
  if (kp >= 3.67) return '#F59E0B';
  return '#10B981';
}

function kpTonePillClasses(tone: 'emerald' | 'amber' | 'rose' | 'fuchsia'): string {
  switch (tone) {
    case 'fuchsia':
      return 'bg-[#D91A8C] text-white';
    case 'rose':
      return 'bg-rose-600 text-white';
    case 'amber':
      return 'bg-amber-400 text-slate-950';
    default:
      return 'bg-[#F8D0EA] text-[#9E1265]';
  }
}

function impactToneClasses(tone: KpImpactDetail['tone']): string {
  if (tone === 'rose') return 'bg-rose-100 text-rose-800 border-rose-200';
  if (tone === 'amber') return 'bg-amber-100 text-amber-900 border-amber-200';
  return 'bg-[#F8D0EA] text-[#9E1265] border-[#E89CC9]';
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
    <section aria-labelledby="geomagnetic-heading" className="space-y-5 min-w-0">
      {/* Live Kp Gauge + Solar Wind Luminous White Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/75 shadow-[0_-4px_24px_rgba(34,211,238,0.28),0_12px_32px_rgba(217,26,140,0.2),0_18px_38px_rgba(7,6,36,0.48)] overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm shrink-0">
              <Gauge className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="geomagnetic-heading"
                className="text-base sm:text-lg font-bold text-[#1B1954] tracking-tight"
              >
                Geomagnetic Storm Forecast (Kp-Index)
              </h2>
              <p className="text-xs text-slate-500">
                Planetary K-Index (0–9), NOAA G-Scale &amp; DSCOVR L1 Solar Wind
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold shadow-sm ${kpTonePillClasses(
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
          {/* Crisp SVG Radial Kp Gauge on Subtle Light Indigo Stage */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-[4px] bg-slate-50 border border-slate-200 p-3">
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
                stroke="#D91A8C"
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
                    fill="#64748B"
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
                stroke="#1B1954"
                strokeWidth="2.8"
              />

              <text
                x="110"
                y="98"
                textAnchor="middle"
                fill="#1B1954"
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
                fill="#64748B"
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
                fill="#D91A8C"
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
              <div className="rounded-[4px] bg-slate-50 border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Wind className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span>Wind Speed</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={`text-xl font-mono font-bold tabular-nums ${
                      windFast ? 'text-[#D91A8C]' : 'text-[#1B1954]'
                    }`}
                  >
                    {data.solarWind.speedKms}
                  </span>
                  <span className="text-xs font-mono text-slate-500">km/s</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {windFast ? 'Elevated stream' : 'Nominal stream'}
                </p>
              </div>

              <div className="rounded-[4px] bg-slate-50 border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Compass className="w-3.5 h-3.5 text-[#D91A8C] shrink-0" />
                  <span>IMF Bz</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={`text-xl font-mono font-bold tabular-nums ${
                      bzSouthward ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {data.solarWind.bzNt > 0 ? `+${data.solarWind.bzNt}` : data.solarWind.bzNt}
                  </span>
                  <span className="text-xs font-mono text-slate-500">nT</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {bzSouthward ? 'Southward (Aurora +)' : 'North / Neutral'}
                </p>
              </div>

              <div className="rounded-[4px] bg-slate-50 border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Zap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Density</span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-xl font-mono font-bold tabular-nums text-[#1B1954]">
                    {data.solarWind.densityPcm3}
                  </span>
                  <span className="text-xs font-mono text-slate-500">p/cm³</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">IMF Bt {data.solarWind.btNt} nT</p>
              </div>
            </div>

            <div className="rounded-[4px] bg-indigo-50/70 border border-indigo-200/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
              <span>
                3-Day Forecast Peak:{' '}
                <strong className="font-mono text-[#D91A8C]">
                  Kp {peak3DayKp.toFixed(1)} ({classifyKpScale(peak3DayKp).gCode})
                </strong>
              </span>
              <span className="text-slate-500">
                Southward IMF Bz (&lt; 0 nT) opens Earth&apos;s magnetosphere to auroral storms.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Day Kp Forecast Bar Chart White Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className="text-base font-bold text-[#1B1954]">
              3-Day Planetary Kp Forecast (3-Hour Intervals)
            </h3>
            <p className="text-xs text-slate-500">
              Tap or hover any 3-hour bar to inspect storm level and UTC timing
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Quiet (0–3)
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Unsettled (4)
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#D91A8C]" /> Storm (5–9)
            </span>
          </div>
        </div>

        {/* Selected Interval Inspection Strip */}
        {activeInterval && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-[4px] bg-slate-50 border border-slate-200 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-2.5">
              <span className="text-slate-500">{activeInterval.dayLabel}</span>
              <span className="text-[#1B1954] font-bold">
                {String(activeInterval.hourUtc).padStart(2, '0')}:00–
                {String((activeInterval.hourUtc + 3) % 24).padStart(2, '0')}:00 UTC
              </span>
              <span
                className="font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200"
                style={{ color: kpBarHex(activeInterval.kp) }}
              >
                Kp {activeInterval.kp.toFixed(1)} ({classifyKpScale(activeInterval.kp).gCode})
              </span>
            </div>
            <span className="uppercase text-[10px] tracking-wider font-bold text-[#9E1265] bg-[#F8D0EA] px-2 py-0.5 rounded-full">
              {activeInterval.status}
            </span>
          </div>
        )}

        {/* Dark Deep-Indigo Bar Chart Frame */}
        <div className="rounded-[4px] bg-[#0B0F29] border border-indigo-950/80 p-3 sm:p-4">
          <div className="relative h-48 flex items-end gap-1 sm:gap-1.5 pt-4 pb-1">
            {[
              { kp: 7, label: 'Kp 7 (G3)', color: 'border-fuchsia-400/35 text-fuchsia-300/90' },
              { kp: 5, label: 'Kp 5 (G1 Storm)', color: 'border-rose-400/50 text-rose-300' },
              { kp: 3, label: 'Kp 3', color: 'border-indigo-400/35 text-indigo-300/75' },
            ].map((ref) => (
              <div
                key={ref.kp}
                style={{ bottom: `${(ref.kp / 9) * 100}%` }}
                className={`pointer-events-none absolute inset-x-0 border-t border-dashed ${ref.color}`}
              >
                <span className="absolute right-0 -top-4 text-[10px] font-mono bg-[#0B0F29]/90 px-1 rounded">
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
                      className="pointer-events-none absolute -left-1 sm:-left-1.5 top-0 bottom-0 w-px bg-indigo-400/35"
                    />
                  )}
                  <span
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: color,
                      opacity: isSelected ? 1 : item.status === 'predicted' ? 0.8 : 0.96,
                    }}
                    className={`w-full rounded-t-sm sm:rounded-t transition-all duration-150 ${
                      isSelected ? 'ring-2 ring-white shadow-lg' : 'group-hover:brightness-125'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-indigo-800/70 grid grid-cols-3 text-center text-xs font-mono text-indigo-200">
            {groupedDays.map((g) => (
              <span key={g.label}>{g.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Real-World Impact Breakdown White Card */}
      <div className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-4 sm:p-6">
        <div className="mb-4 pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold text-[#1B1954]">
            Geomagnetic Impact Breakdown ({kpMeta.gCode} Conditions)
          </h3>
          <p className="text-xs text-slate-500">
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
                className="rounded-[4px] bg-slate-50 border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 text-[#D91A8C] shrink-0" />
                    <h4 className="text-sm font-bold text-[#1B1954] truncate">{impact.title}</h4>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold shrink-0 ${impactToneClasses(
                      impact.tone
                    )}`}
                  >
                    {impact.severityLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{impact.summary}</p>
                <p className="text-[11px] text-slate-500 pt-1.5 border-t border-slate-200">
                  <span className="text-[#D91A8C] font-bold mr-1">•</span>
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
                className="rounded-[4px] bg-slate-50 border border-slate-200 overflow-hidden"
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
                    <Icon className="w-4 h-4 text-[#D91A8C] shrink-0" />
                    <span className="text-sm font-bold text-[#1B1954] truncate">
                      {impact.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-mono font-bold ${impactToneClasses(
                        impact.tone
                      )}`}
                    >
                      {impact.severityLabel}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180 text-[#D91A8C]' : ''
                      }`}
                    />
                  </div>
                </button>
                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200 bg-white space-y-1.5">
                    <p className="text-xs text-slate-600 leading-relaxed">{impact.summary}</p>
                    <p className="text-[11px] text-slate-500">
                      <span className="text-[#D91A8C] font-bold mr-1">•</span>
                      {impact.guidance}
                    </p>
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
