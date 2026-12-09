import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { CategoryId, GalleryPlate } from './data/spaceData';
import { resolveCurrentRoute, type ResolvedRoute } from './lib/routes';
import { trackEvent, trackPageView } from './lib/analytics';
import type { AnimationSpeedMode } from './components/SpaceCanvas';
import { Header, type ActivePage } from './components/Header';
import { ScrollProgressBar } from './components/MotionPrimitives';
import type {
  InteractiveLabTab,
  ObservatoryRouteKind,
} from './components/ObservatoryQuickRail';

// Route-level & feature-level code splitting so each page downloads only what it needs
const SpaceCanvas = lazy(() =>
  import('./components/SpaceCanvas').then((m) => ({ default: m.SpaceCanvas }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);
const SpaceHomeHero = lazy(() =>
  import('./components/SpaceHomeHero').then((m) => ({ default: m.SpaceHomeHero }))
);
const ExplorePage = lazy(() =>
  import('./components/explore/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const InteractiveStarMap = lazy(() =>
  import('./components/InteractiveStarMap').then((m) => ({ default: m.InteractiveStarMap }))
);
const LiveOrbitalMonitor = lazy(() =>
  import('./components/LiveOrbitalMonitor').then((m) => ({ default: m.LiveOrbitalMonitor }))
);
const SkyTonightPage = lazy(() =>
  import('./components/SkyTonightPage').then((m) => ({ default: m.SkyTonightPage }))
);
const SpaceWeatherPage = lazy(() =>
  import('./components/space-weather/SpaceWeatherPage').then((m) => ({
    default: m.SpaceWeatherPage,
  }))
);
const HumanSpaceChroniclePage = lazy(() =>
  import('./components/HumanSpaceChroniclePage').then((m) => ({
    default: m.HumanSpaceChroniclePage,
  }))
);
const CategoryPage = lazy(() =>
  import('./components/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const TopicDetailPage = lazy(() =>
  import('./components/TopicDetailPage').then((m) => ({ default: m.TopicDetailPage }))
);
const SolarSystem3DPage = lazy(() =>
  import('./components/SolarSystem3DPage').then((m) => ({ default: m.SolarSystem3DPage }))
);
const KidsSpaceCartoonSection = lazy(() =>
  import('./components/KidsSpaceCartoonSection').then((m) => ({
    default: m.KidsSpaceCartoonSection,
  }))
);
const UniverseOriginPage = lazy(() =>
  import('./components/UniverseOriginPage').then((m) => ({ default: m.UniverseOriginPage }))
);
const CelestialBodiesPage = lazy(() =>
  import('./components/CelestialBodiesPage').then((m) => ({ default: m.CelestialBodiesPage }))
);
const SpaceMythsPage = lazy(() =>
  import('./components/SpaceMythsPage').then((m) => ({ default: m.SpaceMythsPage }))
);
const SpaceQuizPage = lazy(() =>
  import('./components/SpaceQuizPage').then((m) => ({ default: m.SpaceQuizPage }))
);
const MissionsCatalog = lazy(() =>
  import('./components/MissionsCatalog').then((m) => ({ default: m.MissionsCatalog }))
);
const AboutPage = lazy(() =>
  import('./components/legal/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/legal/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./components/legal/PrivacyPolicyPage').then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);
const TermsPage = lazy(() =>
  import('./components/legal/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const ObservatoryQuickRail = lazy(() =>
  import('./components/ObservatoryQuickRail').then((m) => ({
    default: m.ObservatoryQuickRail,
  }))
);
const CelestialWeightMeter = lazy(() =>
  import('./components/CelestialWeightMeter').then((m) => ({
    default: m.CelestialWeightMeter,
  }))
);
const SpaceQuizFloatingButton = lazy(() =>
  import('./components/SpaceQuizFloatingButton').then((m) => ({
    default: m.SpaceQuizFloatingButton,
  }))
);
const LaunchScheduleModal = lazy(() =>
  import('./components/LaunchScheduleModal').then((m) => ({ default: m.LaunchScheduleModal }))
);
const SpaceFactModal = lazy(() =>
  import('./components/SpaceFactModal').then((m) => ({ default: m.SpaceFactModal }))
);
const GalleryLightboxModal = lazy(() =>
  import('./components/GalleryLightboxModal').then((m) => ({ default: m.GalleryLightboxModal }))
);

const SPEED_STORAGE_KEY = 'meridian-galaxy-speed';
const FACT_VIEWED_DATE_STORAGE_KEY = 'spotcosmos-fact-last-viewed';
const EXPLORE_FACT_TRIGGER_KEY = 'spotcosmos-show-fact-on-explore';

const STATIC_ROUTE_TITLES: Partial<Record<ResolvedRoute['kind'], string>> = {
  timeline: 'Human Spaceflight Timeline (1957–2030s) — SpotCosmos',
  'sky-tonight': 'Sky Tonight & Local Stargazing Guide — SpotCosmos',
  'star-map': 'Interactive Night Sky Star Map — SpotCosmos',
  'iss-live': 'ISS Live Tracking & Orbital Telemetry — SpotCosmos',
  'moon-phase': 'Moon Phase Live & Lunar Cycle — SpotCosmos',
  'space-weather': 'Space Weather & Aurora Tracker — SpotCosmos',
  'solar-flares': 'Solar Flare Alerts & X-Ray Monitor — SpotCosmos',
  'geomagnetic-storms': 'Geomagnetic Storm Forecast (Kp-Index) — SpotCosmos',
  'aurora-map': 'Live Aurora Visibility Map & Forecast — SpotCosmos',
  'solar-system-3d': '3D Interactive Solar System Model — SpotCosmos',
  'space-club': 'Junior Space Club — Kids Solar System — SpotCosmos',
  'universe-origin': 'Origin of the Universe & Cosmic Theories — SpotCosmos',
  'celestial-bodies': 'Types of Celestial Bodies in Space — SpotCosmos',
  'space-myths': 'Space Myth Buster — Quick Astronomy Fact Checks',
  'space-quiz': 'Space Knowledge Quiz — 10-Star Test — SpotCosmos',
  explore: 'Explore SpotCosmos — Space Atlas & Live Tools',
  home: 'SpotCosmos — Exploration, Astronomy & Deep Universe',
  about: 'About SpotCosmos — Space & Astronomy Mission Guide',
  contact: 'Contact SpotCosmos — Editorial & Feedback Desk',
  privacy: 'Privacy Policy & Data Practices — SpotCosmos',
  terms: 'Terms and Conditions — SpotCosmos',
};

const CATEGORY_TITLES: Record<CategoryId, string> = {
  missions: 'Space Missions & ISRO Flight Archive — SpotCosmos',
  'solar-system': 'Solar System Planets, Moons & Rings — SpotCosmos',
  'deep-universe': 'Deep Universe, Black Holes & Galaxies — SpotCosmos',
  observatories: 'Space Observatories & Telescopes — SpotCosmos',
  'human-spaceflight': 'Human Spaceflight, ISS & Lunar Bases — SpotCosmos',
};

const FLOATING_LEFT_RAIL_ROUTES = new Set<ObservatoryRouteKind>([
  'explore',
  'sky-tonight',
  'star-map',
  'iss-live',
  'moon-phase',
]);

function isObservatoryRouteKind(kind: ResolvedRoute['kind']): kind is ObservatoryRouteKind {
  return FLOATING_LEFT_RAIL_ROUTES.has(kind as ObservatoryRouteKind);
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readStoredSpeedMode(): AnimationSpeedMode {
  try {
    const val = window.localStorage.getItem(SPEED_STORAGE_KEY);
    if (val === 'nebula' || val === 'warp' || val === 'calm' || val === 'paused') {
      return val;
    }
  } catch {
    // Ignore storage errors in sandboxed contexts
  }
  return 'nebula';
}

function hasViewedFactToday(dateKey: string): boolean {
  try {
    return window.localStorage.getItem(FACT_VIEWED_DATE_STORAGE_KEY) === dateKey;
  } catch {
    return false;
  }
}

function resolveActivePage(route: ResolvedRoute): ActivePage {
  if (route.kind === 'category') {
    return route.categoryId === 'missions' ? 'missions' : 'category';
  }
  if (route.kind === 'timeline') {
    return 'chronicle';
  }
  return route.kind;
}

function PageFallback() {
  return (
    <div
      aria-busy="true"
      className="min-h-[60vh] w-full flex items-center justify-center px-6 py-20"
    >
      <div className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#7AA2E3] animate-spin" />
    </div>
  );
}

export default function App() {
  const route = useMemo(() => resolveCurrentRoute(), []);
  const todayDateKey = useMemo(() => getTodayDateKey(), []);

  const [activeLabTab, setActiveLabTab] = useState<InteractiveLabTab>('planets');
  const [speedMode, setSpeedMode] = useState<AnimationSpeedMode>(() => readStoredSpeedMode());
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(false);
  const [factOpen, setFactOpen] = useState<boolean>(false);
  const [hasUnseenFact, setHasUnseenFact] = useState<boolean>(
    () => !hasViewedFactToday(todayDateKey)
  );
  const [activePlate, setActivePlate] = useState<GalleryPlate | null>(null);
  const [mountAmbientCanvas, setMountAmbientCanvas] = useState<boolean>(false);

  const isStandaloneViewport = route.kind === 'home' || route.kind === 'solar-system-3d';
  const isDedicatedDashboard =
    route.kind === 'space-weather' ||
    route.kind === 'solar-flares' ||
    route.kind === 'geomagnetic-storms' ||
    route.kind === 'aurora-map' ||
    route.kind === 'space-myths' ||
    route.kind === 'space-quiz';
  const showFloatingLeftRail = isObservatoryRouteKind(route.kind);
  const showFloatingRightDock = !isStandaloneViewport && !isDedicatedDashboard;
  const showFloatingQuizIcon =
    route.kind !== 'home' && route.kind !== 'space-quiz' && route.kind !== 'solar-system-3d';
  const hasDesktopRightRail = showFloatingRightDock || showFloatingQuizIcon;
  const desktopGutterClass = showFloatingLeftRail
    ? 'md:pl-[96px] md:pr-[96px] 2xl:px-0'
    : hasDesktopRightRail
      ? 'md:pr-[96px] 2xl:pr-0'
      : '';
  const mainSurfaceClass =
    route.kind === 'iss-live' || route.kind === 'moon-phase' ? 'bg-[#141347]' : '';

  // Defer ambient 3D WebGL galaxy backdrop on desktop non-standalone pages until after first paint
  // (skipped on homepage which has its own lightweight 2D orbital horizon, and on mobile/reduced-motion)
  useEffect(() => {
    if (isStandaloneViewport || isDedicatedDashboard) return;
    if (typeof window === 'undefined') return;
    const isDesktop = window.innerWidth >= 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isDesktop || reducedMotion) return;

    const enable = () => setMountAmbientCanvas(true);
    const win = window as Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(enable, { timeout: 600 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = globalThis.setTimeout(enable, 250);
    return () => globalThis.clearTimeout(timer);
  }, [isStandaloneViewport, isDedicatedDashboard]);

  const handleSpeedModeChange = (mode: AnimationSpeedMode) => {
    setSpeedMode(mode);
    try {
      window.localStorage.setItem(SPEED_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const activePage = resolveActivePage(route);
  const activeCategory: CategoryId | 'all' =
    route.kind === 'category' || route.kind === 'topic' ? route.categoryId : 'all';

  const handleOpenSchedule = () => {
    setScheduleOpen(true);
    trackEvent('open_launch_schedule', { source_page: route.kind });
  };

  const handleOpenFact = () => {
    setFactOpen(true);
    setHasUnseenFact(false);
    try {
      window.localStorage.setItem(FACT_VIEWED_DATE_STORAGE_KEY, todayDateKey);
    } catch {
      // Ignore storage errors in sandboxed contexts
    }
    trackEvent('open_fact_of_the_day', {
      date_key: todayDateKey,
      source_page: route.kind,
    });
  };

  const handleInspectPlate = (plate: GalleryPlate) => {
    setActivePlate(plate);
    trackEvent('inspect_gallery_plate', { plate_id: plate.id, plate_title: plate.title });
  };

  useEffect(() => {
    let title = document.title;
    if (route.kind === 'category') {
      title = CATEGORY_TITLES[route.categoryId] ?? title;
      document.title = title;
    } else if (route.kind !== 'topic') {
      title = STATIC_ROUTE_TITLES[route.kind] ?? title;
      document.title = title;
    }
    trackPageView(`${window.location.pathname}${window.location.search}`, title);
  }, [route]);

  // Open "Space Fact of the Day" popup when arriving on Explore from the homepage Explore button
  useEffect(() => {
    if (route.kind !== 'explore' || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const hasQueryTrigger = params.get('fact') === '1';
    let hasSessionTrigger = false;
    try {
      hasSessionTrigger = window.sessionStorage.getItem(EXPLORE_FACT_TRIGGER_KEY) === '1';
      if (hasSessionTrigger) {
        window.sessionStorage.removeItem(EXPLORE_FACT_TRIGGER_KEY);
      }
    } catch {
      // Ignore storage errors in sandboxed contexts
    }

    if (!hasQueryTrigger && !hasSessionTrigger) return;

    if (hasQueryTrigger) {
      params.delete('fact');
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      try {
        window.history.replaceState(null, '', cleanUrl);
      } catch {
        // Ignore history errors
      }
    }

    setFactOpen(true);
    setHasUnseenFact(false);
    try {
      window.localStorage.setItem(FACT_VIEWED_DATE_STORAGE_KEY, todayDateKey);
    } catch {
      // Ignore storage errors in sandboxed contexts
    }
    trackEvent('open_fact_of_the_day', {
      date_key: todayDateKey,
      source_page: 'explore-entry',
    });
  }, [route.kind, todayDateKey]);

  const renderPageContent = () => {
    switch (route.kind) {
      case 'home':
        return <SpaceHomeHero />;
      case 'timeline':
        return <HumanSpaceChroniclePage onOpenSchedule={handleOpenSchedule} />;
      case 'sky-tonight':
        return <SkyTonightPage />;
      case 'star-map':
        return (
          <InteractiveStarMap
            standalonePage
            speedMode={speedMode}
            onChangeSpeedMode={handleSpeedModeChange}
          />
        );
      case 'iss-live':
        return <LiveOrbitalMonitor mode="iss" standalonePage />;
      case 'moon-phase':
        return <LiveOrbitalMonitor mode="moon" standalonePage />;
      case 'space-weather':
        return <SpaceWeatherPage mode="all" />;
      case 'solar-flares':
        return <SpaceWeatherPage mode="flares" />;
      case 'geomagnetic-storms':
        return <SpaceWeatherPage mode="geomagnetic" />;
      case 'aurora-map':
        return <SpaceWeatherPage mode="aurora" />;
      case 'solar-system-3d':
        return <SolarSystem3DPage />;
      case 'space-club':
        return <KidsSpaceCartoonSection standalonePage />;
      case 'universe-origin':
        return <UniverseOriginPage />;
      case 'celestial-bodies':
        return <CelestialBodiesPage onInspectPlate={handleInspectPlate} />;
      case 'space-myths':
        return <SpaceMythsPage />;
      case 'space-quiz':
        return <SpaceQuizPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PrivacyPolicyPage />;
      case 'terms':
        return <TermsPage />;
      case 'category':
        return route.categoryId === 'missions' ? (
          <MissionsCatalog variant="page" />
        ) : (
          <CategoryPage categoryId={route.categoryId} onInspectPlate={handleInspectPlate} />
        );
      case 'topic':
        return <TopicDetailPage topicId={route.topicId} onInspectPlate={handleInspectPlate} />;
      case 'explore':
      default:
        return (
          <ExplorePage
            activeLabTab={activeLabTab}
            onSelectLabTab={setActiveLabTab}
            onOpenSchedule={handleOpenSchedule}
            onInspectPlate={handleInspectPlate}
          />
        );
    }
  };

  return (
    <div className="relative min-h-[100dvh] text-slate-100 bg-[#05070D] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#324D7C] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7AA2E3]"
      >
        Skip to main content
      </a>

      {/* Subtle Top Reading Progress Bar */}
      {!isStandaloneViewport && <ScrollProgressBar />}

      {/* Lightweight CSS Deep-Space Backdrop (instant 0ms paint) + Lazy Desktop WebGL Galaxies */}
      {!isStandaloneViewport && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_20%_15%,rgba(30,58,138,0.22),transparent_55%),radial-gradient(ellipse_at_80%_75%,rgba(126,34,206,0.14),transparent_55%),#04060D]"
        />
      )}
      {mountAmbientCanvas && (
        <Suspense fallback={null}>
          <SpaceCanvas activeCategory={activeCategory} speedMode={speedMode} />
        </Suspense>
      )}

      {/* Main Page Layer */}
      <div className="relative z-10 flex flex-col min-h-[100dvh]">
        <Header
          activePage={activePage}
          activeCategory={activeCategory}
          onOpenSchedule={handleOpenSchedule}
          onOpenFact={handleOpenFact}
          hasUnseenFact={hasUnseenFact}
        />

        {/* Observatory Navigation: In-flow sub-bar on mobile (<md) so it never overlaps text; fixed left rail inside reserved gutter on desktop (md+) */}
        {showFloatingLeftRail && (
          <Suspense fallback={null}>
            <ObservatoryQuickRail
              currentRouteKind={route.kind as ObservatoryRouteKind}
              activeLabTab={activeLabTab}
              onSelectLabTab={setActiveLabTab}
            />
          </Suspense>
        )}

        <main id="main-content" className={`flex-1 min-w-0 ${mainSurfaceClass} ${desktopGutterClass}`}>
          <Suspense fallback={<PageFallback />}>{renderPageContent()}</Suspense>

          {/* Mobile (<md) Non-Overlapping In-Flow Interactive Tools (Weight Meter & Space Quiz) */}
          {(showFloatingRightDock || (showFloatingQuizIcon && !isStandaloneViewport)) && (
            <Suspense fallback={null}>
              <section
                aria-label="Interactive space utilities"
                className="md:hidden border-t border-white/10 bg-[#070B16]/90 px-4 py-6"
              >
                <div className="max-w-xl mx-auto space-y-3">
                  <p className="text-[11px] font-display font-medium uppercase tracking-[0.16em] text-slate-400">
                    Quick Interactive Tools
                  </p>
                  <div className="flex flex-col gap-3">
                    {showFloatingRightDock && <CelestialWeightMeter variant="inline" />}
                    {showFloatingQuizIcon && <SpaceQuizFloatingButton variant="inline" />}
                  </div>
                </div>
              </section>
            </Suspense>
          )}
        </main>

        {!isStandaloneViewport && (
          <Suspense fallback={null}>
            <div className={desktopGutterClass}>
              <Footer />
            </div>
          </Suspense>
        )}
      </div>

      {/* Desktop (md+) Right-Side Floating Dock: sits strictly inside reserved 96px right gutter */}
      {(showFloatingRightDock || showFloatingQuizIcon) && (
        <Suspense fallback={null}>
          <div className="hidden md:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 pointer-events-none">
            {showFloatingRightDock && <CelestialWeightMeter variant="floating" />}
            {showFloatingQuizIcon && <SpaceQuizFloatingButton variant="floating" />}
          </div>
        </Suspense>
      )}

      {/* Interactive Utility Modals (only loaded on demand when opened) */}
      {scheduleOpen && (
        <Suspense fallback={null}>
          <LaunchScheduleModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
        </Suspense>
      )}
      {factOpen && (
        <Suspense fallback={null}>
          <SpaceFactModal open={factOpen} onClose={() => setFactOpen(false)} />
        </Suspense>
      )}
      {activePlate && (
        <Suspense fallback={null}>
          <GalleryLightboxModal plate={activePlate} onClose={() => setActivePlate(null)} />
        </Suspense>
      )}
    </div>
  );
}
