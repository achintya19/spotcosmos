import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Flame,
  Gauge,
  LayoutGrid,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import {
  classifyKpScale,
  fetchSpaceWeatherData,
  type SpaceWeatherPayload,
} from '../../services/spaceWeatherService';
import { OuterSpacePageBanner } from '../OuterSpacePageBanner';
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
  shortLabel: string;
  icon: typeof Activity;
}[] = [
  { id: 'all', href: ROUTES.spaceWeather, shortLabel: 'Overview', icon: LayoutGrid },
  { id: 'flares', href: ROUTES.solarFlares, shortLabel: 'Solar Flares', icon: Flame },
  { id: 'geomagnetic', href: ROUTES.geomagneticStorms, shortLabel: 'Kp Storms', icon: Gauge },
  { id: 'aurora', href: ROUTES.auroraMap, shortLabel: 'Aurora Map', icon: Sparkles },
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

const PAGE_META: Record<SpaceWeatherViewMode, { title: string; subtitle: string }> = {
  all: {
    title: 'Space Weather',
    subtitle: 'Live NOAA solar flare flux, planetary Kp geomagnetic activity, and global aurora visibility.',
  },
  flares: {
    title: 'Solar Flares',
    subtitle: 'Real-time GOES X-ray flux and NOAA R-scale solar flare classifications.',
  },
  geomagnetic: {
    title: 'Geomagnetic Storms',
    subtitle: 'Planetary Kp-index gauge, DSCOVR solar wind readings, and 3-day storm forecast.',
  },
  aurora: {
    title: 'Aurora Map',
    subtitle: 'NOAA OVATION auroral oval and hemispheric visibility forecast.',
  },
};

export function SpaceWeatherPage({ mode = 'all' }: SpaceWeatherPageProps) {
  const [data, setData] = useState<SpaceWeatherPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<MobileTabId>('flares');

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

  return (
    <div
      className="min-h-screen bg-[#070B16]/90 text-white pb-20 overflow-x-clip"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <OuterSpacePageBanner
        title={meta.title}
        subtitle={meta.subtitle}
        headingId="space-weather-heading"
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          {data && kpMeta && (
            <div className="font-mono text-xs text-[#38BDF8]">
              R{data.scales.rScale} · S{data.scales.sScale} · {kpMeta.gCode} (Kp{' '}
              {data.currentKp.toFixed(1)})
            </div>
          )}
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            aria-label="Refresh NOAA space weather data"
            className="cosmic-cta-magenta cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing…' : 'Refresh'}</span>
          </button>
        </div>
      </OuterSpacePageBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        {/* Clean Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Space weather pages"
            className="hidden md:inline-flex nav-tab-bar w-full"
          >
            {PAGE_LINKS.map((link) => {
              const active = mode === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className="nav-tab-item"
                >
                  {link.shortLabel}
                </a>
              );
            })}
          </nav>

          <div className="md:hidden w-full">
            {mode === 'all' ? (
              <div
                role="tablist"
                aria-label="Space weather panels"
                className="nav-tab-bar w-full justify-between overflow-x-auto no-scrollbar"
              >
                {MOBILE_ALL_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      onClick={() => setActiveTab(tab.id)}
                      aria-selected={active}
                      className="nav-tab-item"
                    >
                      {tab.shortLabel}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="nav-tab-bar w-full overflow-x-auto no-scrollbar">
                {PAGE_LINKS.map((link) => {
                  const active = mode === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className="nav-tab-item"
                    >
                      {link.shortLabel}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {loading && !data ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className={`cosmic-card p-6 animate-pulse space-y-4 ${
                  mode !== 'all' ? 'xl:col-span-2 h-80' : 'h-72'
                }`}
              >
                <div className="h-5 w-48 bg-white/10" />
                <div className="h-36 w-full bg-white/5" />
                <div className="h-4 w-2/3 bg-white/10" />
              </div>
            ))}
          </div>
        ) : data ? (
          <>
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
          </>
        ) : null}
      </div>
    </div>
  );
}
