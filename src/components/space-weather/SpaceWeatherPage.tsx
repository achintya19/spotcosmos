import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Flame,
  Gauge,
  LayoutGrid,
  RefreshCw,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import {
  classifyKpScale,
  fetchSpaceWeatherData,
  type SpaceWeatherPayload,
} from '../../services/spaceWeatherService';
import { SolarFlarePanel } from './SolarFlarePanel';
import { GeomagneticPanel } from './GeomagneticPanel';
import { AuroraMapPanel } from './AuroraMapPanel';

export type SpaceWeatherViewMode = 'all' | 'flares' | 'geomagnetic' | 'aurora';
type MobileTabId = 'flares' | 'geomagnetic' | 'aurora';

interface SpaceWeatherPageProps {
  mode?: SpaceWeatherViewMode;
}

const PAGE_LINKS: {
  id: SpaceWeatherViewMode;
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: typeof Activity;
}[] = [
  {
    id: 'all',
    href: ROUTES.spaceWeather,
    label: 'All-in-One Space Weather Hub',
    shortLabel: 'Overview',
    description: 'Unified command center combining live flares, Kp storms, and the aurora map.',
    icon: LayoutGrid,
  },
  {
    id: 'flares',
    href: ROUTES.solarFlares,
    label: 'Solar Flare Alerts & X-Ray Monitor',
    shortLabel: 'Solar Flares',
    description: 'Live NOAA R-scale alerts, 24H/3D/7D GOES X-ray flux, and sunspot regions.',
    icon: Flame,
  },
  {
    id: 'geomagnetic',
    href: ROUTES.geomagneticStorms,
    label: 'Geomagnetic Storm Forecast',
    shortLabel: 'Kp Storms',
    description: 'Planetary Kp-index radial gauge, DSCOVR solar wind, and 3-day storm bars.',
    icon: Gauge,
  },
  {
    id: 'aurora',
    href: ROUTES.auroraMap,
    label: 'Aurora Visibility Map',
    shortLabel: 'Aurora Map',
    description: 'Live NOAA OVATION oval, solar terminator, 90-min forecast, and city checker.',
    icon: Sparkles,
  },
];

const MOBILE_ALL_TABS: {
  id: MobileTabId;
  shortLabel: string;
  icon: typeof Flame;
}[] = [
  { id: 'flares', shortLabel: 'Solar Flares', icon: Flame },
  { id: 'geomagnetic', shortLabel: 'Kp Storms', icon: Gauge },
  { id: 'aurora', shortLabel: 'Aurora Map', icon: Sparkles },
];

const PAGE_META: Record<
  SpaceWeatherViewMode,
  { heading: string; icon: typeof Activity }
> = {
  all: {
    heading: 'Space Weather & Aurora Tracker',
    icon: Activity,
  },
  flares: {
    heading: 'Solar Flare Alerts & X-Ray Monitor',
    icon: Flame,
  },
  geomagnetic: {
    heading: 'Geomagnetic Storm Forecast (Kp-Index)',
    icon: Gauge,
  },
  aurora: {
    heading: 'Northern & Southern Lights Aurora Map',
    icon: Sparkles,
  },
};

export function SpaceWeatherPage({ mode = 'all' }: SpaceWeatherPageProps) {
  const [data, setData] = useState<SpaceWeatherPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<MobileTabId>('flares');
  const [utcNow, setUtcNow] = useState(() => new Date().toISOString().slice(11, 19));

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const loadData = useCallback(async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    try {
      const payload = await fetchSpaceWeatherData(force);
      setData(payload);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
    const poll = window.setInterval(() => {
      loadData(true);
    }, 3 * 60 * 1000);
    return () => window.clearInterval(poll);
  }, [loadData]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setUtcNow(new Date().toISOString().slice(11, 19));
    }, 1000);
    return () => window.clearInterval(tick);
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (mode !== 'all' || window.innerWidth >= 768) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'CANVAS' ||
        target.tagName === 'SVG' ||
        target.closest('svg'))
    ) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || mode !== 'all' || window.innerWidth >= 768) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const order: MobileTabId[] = ['flares', 'geomagnetic', 'aurora'];
    const idx = order.indexOf(activeTab);
    if (dx < 0 && idx < order.length - 1) {
      setActiveTab(order[idx + 1]);
    } else if (dx > 0 && idx > 0) {
      setActiveTab(order[idx - 1]);
    }
  };

  const kpMeta = data ? classifyKpScale(data.currentKp) : null;
  const meta = PAGE_META[mode];
  const HeaderIcon = meta.icon;

  return (
    <div
      className="relative min-h-screen bg-[#141347] text-slate-100 pb-24 md:pb-14 overflow-x-clip"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Luminous Cyan & Magenta Deep-Indigo Ambient Backdrop (matching reference image) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/4 w-[40rem] h-[22rem] rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="absolute top-1/3 right-0 w-[32rem] h-[26rem] rounded-full bg-[#D91A8C]/18 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[28rem] h-[20rem] rounded-full bg-indigo-500/15 blur-3xl" />
      </div>

      {/* Sticky Command-Center Sub-Navigation Bar */}
      <div className="sticky top-14 sm:top-16 z-30 border-b border-white/15 bg-[#100F3B]/94 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white flex items-center justify-center shrink-0 shadow-sm">
              <HeaderIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold text-[#C8ECFF] tracking-tight truncate">
                {meta.heading}
              </h1>
              <div className="flex items-center gap-2 text-[11px] font-mono text-indigo-200/80">
                <span className="inline-flex items-center gap-1.5">
                  {data?.dataSource === 'fallback' ? (
                    <WifiOff className="w-3 h-3 text-amber-300" />
                  ) : (
                    <Wifi className="w-3 h-3 text-cyan-300" />
                  )}
                  <span>
                    {data?.dataSource === 'live'
                      ? 'NOAA SWPC Live'
                      : data?.dataSource === 'partial'
                        ? 'NOAA SWPC Partial Live'
                        : 'NOAA Model Fallback'}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-white">{utcNow} UTC</span>
              </div>
            </div>
          </div>

          {/* Desktop Dedicated Page Switcher + Live Scales + Magenta Refresh Pill */}
          <div className="flex items-center gap-2 sm:gap-3">
            {data && kpMeta && (
              <div className="hidden xl:flex items-center gap-1.5 font-mono text-xs">
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-amber-200 font-semibold">
                  R{data.scales.rScale}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-cyan-200 font-semibold">
                  S{data.scales.sScale}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#D91A8C]/25 border border-[#D91A8C]/50 text-pink-200 font-semibold">
                  {kpMeta.gCode} · Kp {data.currentKp.toFixed(1)}
                </span>
              </div>
            )}

            <nav
              aria-label="Space weather pages"
              className="hidden md:flex items-center gap-1 rounded-full bg-white/10 border border-white/15 p-1 text-xs"
            >
              {PAGE_LINKS.map((link) => {
                const active = mode === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#D91A8C] text-white font-semibold shadow-sm'
                        : 'text-indigo-100 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {link.shortLabel}
                  </a>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              aria-label="Refresh NOAA space weather telemetry"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{refreshing ? 'Syncing…' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Top Switcher */}
        <div className="md:hidden border-t border-white/10 px-3 py-2">
          {mode === 'all' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {MOBILE_ALL_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-2 py-1.5 rounded-full border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D91A8C] border-[#D91A8C] text-white shadow-sm'
                        : 'bg-white/10 border-white/15 text-indigo-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {PAGE_LINKS.map((link) => {
                const Icon = link.icon;
                const active = mode === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`min-h-[44px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#D91A8C] border-[#D91A8C] text-white shadow-sm'
                        : 'bg-white/10 border-white/15 text-indigo-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{link.shortLabel}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Responsive Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 space-y-6">
        {loading && !data ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className={`rounded-[4px] bg-white/95 border border-cyan-300/60 p-6 animate-pulse space-y-4 ${
                  mode !== 'all' ? 'xl:col-span-2 h-80' : 'h-72'
                }`}
              >
                <div className="h-5 w-48 rounded bg-slate-200" />
                <div className="h-36 w-full rounded bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : data ? (
          <>
            {/* Unified Overview Mode (/space-weather/) */}
            {mode === 'all' && (
              <>
                <div className="hidden md:grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div id="section-flares" className="xl:col-span-6 scroll-mt-36 min-w-0">
                    <SolarFlarePanel data={data} />
                  </div>
                  <div id="section-geomagnetic" className="xl:col-span-6 scroll-mt-36 min-w-0">
                    <GeomagneticPanel data={data} />
                  </div>
                  <div id="section-aurora" className="xl:col-span-12 scroll-mt-36 min-w-0">
                    <AuroraMapPanel data={data} />
                  </div>
                </div>

                <div className="md:hidden">
                  {activeTab === 'flares' && <SolarFlarePanel data={data} />}
                  {activeTab === 'geomagnetic' && <GeomagneticPanel data={data} />}
                  {activeTab === 'aurora' && <AuroraMapPanel data={data} />}
                </div>
              </>
            )}

            {mode === 'flares' && <SolarFlarePanel data={data} />}
            {mode === 'geomagnetic' && <GeomagneticPanel data={data} />}
            {mode === 'aurora' && <AuroraMapPanel data={data} />}

            {/* Cross-Module White Cards with Magenta CTA Buttons (matching reference 2/3-col cards) */}
            {mode !== 'all' && (
              <section aria-label="Explore other space weather trackers" className="space-y-4 pt-2">
                <h2 className="text-center font-display text-xl sm:text-2xl font-bold text-[#C8ECFF] tracking-tight">
                  Explore More Live Space Weather Trackers
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {PAGE_LINKS.filter((l) => l.id !== mode).map((link) => {
                    const Icon = link.icon;
                    return (
                      <div
                        key={link.id}
                        className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm">
                            <Icon className="w-5 h-5" />
                          </span>
                          <h3 className="text-base font-bold text-[#1B1954]">{link.label}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {link.description}
                          </p>
                        </div>
                        <div>
                          <a
                            href={link.href}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white text-xs font-semibold transition-colors shadow-sm"
                          >
                            <span>Open {link.shortLabel}</span>
                            <span aria-hidden="true">→</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Educational Guide Cards (matching reference white cards + magenta bullets/tags) */}
            <section aria-labelledby="space-weather-guide-heading" className="space-y-4 pt-2">
              <h2
                id="space-weather-guide-heading"
                className="text-center font-display text-xl sm:text-2xl font-bold text-[#C8ECFF] tracking-tight"
              >
                Understanding Space Weather Alerts, Kp-Index &amp; Aurora Viewing
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <article className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <h3 className="text-base font-bold text-[#1B1954]">
                      Solar Flares &amp; NOAA R-Scale
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Solar flares are classified logarithmically as A, B, C, M, and X based on
                      peak GOES 0.1–0.8 nm X-ray irradiance. M-class and X-class eruptions trigger
                      NOAA Radio Blackouts (R1–R5) on Earth&apos;s sunlit hemisphere and can launch
                      coronal mass ejections (CMEs).
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      NOAA R1–R5
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      GOES X-Ray
                    </span>
                  </div>
                </article>

                <article className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <h3 className="text-base font-bold text-[#1B1954]">
                      Planetary Kp-Index &amp; Solar Wind Bz
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      The 0–9 planetary Kp-index measures global geomagnetic disturbance every 3
                      hours. When fast solar wind (&gt;500 km/s) couples with a southward
                      interplanetary magnetic field (negative IMF Bz), geomagnetic storms (G1 at Kp
                      5 through G5 at Kp 9) energize the polar ionosphere.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      Kp 0–9 Scale
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      DSCOVR L1
                    </span>
                  </div>
                </article>

                <article className="rounded-[4px] bg-white text-[#1B1954] border border-white/90 shadow-[0_14px_34px_rgba(7,6,36,0.48)] p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <h3 className="text-base font-bold text-[#1B1954]">
                      Tips for Spotting the Aurora
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      For the best chance to see the Northern or Southern Lights, seek clear,
                      astronomically dark skies away from urban light pollution near local magnetic
                      midnight (22:30–02:30), face toward the magnetic pole, and check our live
                      OVATION oval and Location Visibility Checker.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      OVATION Oval
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8D0EA] text-[#9E1265] font-semibold">
                      Dark Skies
                    </span>
                  </div>
                </article>
              </div>
            </section>
          </>
        ) : null}
      </div>

      {/* Mobile Sticky Bottom Bar (< 768px, >= 48px touch targets) */}
      <nav
        aria-label="Space Weather mobile navigation"
        className="md:hidden fixed bottom-2 inset-x-2 z-40 rounded-2xl border border-cyan-300/35 bg-[#100F3B]/96 backdrop-blur-md shadow-2xl px-1.5 py-1.5"
      >
        {mode === 'all' ? (
          <div className="grid grid-cols-3 gap-1.5">
            {MOBILE_ALL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-[#D91A8C] text-white font-bold shadow-sm'
                      : 'text-indigo-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] leading-tight truncate">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {PAGE_LINKS.filter((l) => l.id !== 'all').map((link) => {
              const Icon = link.icon;
              const active = mode === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                    active
                      ? 'bg-[#D91A8C] text-white font-bold shadow-sm'
                      : 'text-indigo-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] leading-tight truncate">{link.shortLabel}</span>
                </a>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );
}
