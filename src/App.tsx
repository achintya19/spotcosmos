import { useEffect, useMemo, useState } from 'react';
import {
  NAV_CATEGORIES,
  SPACE_TOPICS,
  type CategoryId,
  type GalleryPlate,
  type SpaceTopic,
} from './data/spaceData';
import { resolveCurrentRoute, type ResolvedRoute } from './lib/routes';
import { trackEvent, trackPageView } from './lib/analytics';
import { getFactOfTheDay } from './data/spaceFacts';
import { SpaceCanvas, type AnimationSpeedMode } from './components/SpaceCanvas';
import { Header, type ActivePage } from './components/Header';
import { Footer } from './components/Footer';
import { SpaceVideoTheater } from './components/SpaceVideoTheater';
import { SpaceHomeHero } from './components/SpaceHomeHero';
import { InteractiveStarMap } from './components/InteractiveStarMap';
import { CelestialWeightMeter } from './components/CelestialWeightMeter';
import { LiveOrbitalMonitor } from './components/LiveOrbitalMonitor';
import { SkyTonightPage } from './components/SkyTonightPage';
import { HumanSpaceChroniclePage } from './components/HumanSpaceChroniclePage';
import { CategoryPage } from './components/CategoryPage';
import { TopicDetailPage } from './components/TopicDetailPage';
import { SolarSystem3DPage } from './components/SolarSystem3DPage';
import { KidsSpaceCartoonSection } from './components/KidsSpaceCartoonSection';
import { UniverseOriginPage } from './components/UniverseOriginPage';
import { CelestialBodiesPage } from './components/CelestialBodiesPage';
import { MissionsCatalog } from './components/MissionsCatalog';
import { LaunchScheduleModal } from './components/LaunchScheduleModal';
import { SpaceFactModal } from './components/SpaceFactModal';
import { GalleryLightboxModal } from './components/GalleryLightboxModal';
import { ScrollProgressBar } from './components/MotionPrimitives';
import {
  ObservatoryQuickRail,
  type InteractiveLabTab,
  type ObservatoryRouteKind,
} from './components/ObservatoryQuickRail';
import { ExplorePage } from './components/explore/ExplorePage';
import { AboutPage } from './components/legal/AboutPage';
import { ContactPage } from './components/legal/ContactPage';
import { PrivacyPolicyPage } from './components/legal/PrivacyPolicyPage';
import { TermsPage } from './components/legal/TermsPage';

const SPEED_STORAGE_KEY = 'meridian-galaxy-speed';
const FACT_VIEWED_DATE_STORAGE_KEY = 'cosmicdive-fact-last-viewed';

const STATIC_ROUTE_TITLES: Partial<Record<ResolvedRoute['kind'], string>> = {
  timeline: 'Human Advancements in Space (1957–2030s) — CosmicDive',
  'sky-tonight': 'Stargazing & Sky Tonight — CosmicDive',
  'star-map': 'Interactive Night Sky Star Map — CosmicDive',
  'iss-live': 'ISS Live Tracking & Orbital Telemetry — CosmicDive',
  'moon-phase': 'Moon Phase Live & Lunar Cycle — CosmicDive',
  'solar-system-3d': '3D Interactive Solar System — CosmicDive',
  'space-club': 'Junior Space Club — Cartoon Solar System & Space Comics — CosmicDive',
  'universe-origin': 'Origin of the Universe & Cosmic Theories — CosmicDive',
  'celestial-bodies': 'Types of Celestial Bodies in the Universe — CosmicDive',
  explore: 'Explore Space Atlas — CosmicDive',
  home: 'CosmicDive — Exploration, Astronomy & Deep Universe',
  about: 'About Us — CosmicDive',
  contact: 'Contact Us — CosmicDive',
  privacy: 'Privacy Policy — CosmicDive',
  terms: 'Terms and Conditions — CosmicDive',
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

function resolveDocumentTitle(route: ResolvedRoute, currentTopic: SpaceTopic | null): string {
  if (route.kind === 'topic' && currentTopic) {
    return `${currentTopic.subTopicLabel} — CosmicDive`;
  }
  if (route.kind === 'category') {
    const category = NAV_CATEGORIES.find((c) => c.id === route.categoryId);
    if (category) return `${category.label} — CosmicDive`;
  }
  return (
    STATIC_ROUTE_TITLES[route.kind] ??
    'CosmicDive — Exploration, Astronomy & Deep Universe'
  );
}

export default function App() {
  const route = useMemo(() => resolveCurrentRoute(), []);
  const dailyFact = useMemo(() => getFactOfTheDay(), []);

  const [activeLabTab, setActiveLabTab] = useState<InteractiveLabTab>('planets');
  const [speedMode, setSpeedMode] = useState<AnimationSpeedMode>(() => readStoredSpeedMode());
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(false);
  const [factOpen, setFactOpen] = useState<boolean>(false);
  const [hasUnseenFact, setHasUnseenFact] = useState<boolean>(
    () => !hasViewedFactToday(dailyFact.dateKey)
  );
  const [activePlate, setActivePlate] = useState<GalleryPlate | null>(null);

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

  const currentTopic = useMemo(() => {
    if (route.kind !== 'topic') return null;
    return SPACE_TOPICS.find((t) => t.id === route.topicId) ?? null;
  }, [route]);

  const handleOpenSchedule = () => {
    setScheduleOpen(true);
    trackEvent('open_launch_schedule', { source_page: route.kind });
  };

  const handleOpenFact = () => {
    setFactOpen(true);
    setHasUnseenFact(false);
    try {
      window.localStorage.setItem(FACT_VIEWED_DATE_STORAGE_KEY, dailyFact.dateKey);
    } catch {
      // Ignore storage errors in sandboxed contexts
    }
    trackEvent('open_fact_of_the_day', {
      fact_id: dailyFact.fact.id,
      fact_category: dailyFact.fact.category,
      source_page: route.kind,
    });
  };

  const handleInspectPlate = (plate: GalleryPlate) => {
    setActivePlate(plate);
    trackEvent('inspect_gallery_plate', { plate_id: plate.id, plate_title: plate.title });
  };

  useEffect(() => {
    const title = resolveDocumentTitle(route, currentTopic);
    document.title = title;
    trackPageView(`${window.location.pathname}${window.location.search}`, title);
  }, [route, currentTopic]);

  const isStandaloneViewport = route.kind === 'home' || route.kind === 'solar-system-3d';
  const showFloatingLeftRail = isObservatoryRouteKind(route.kind);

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
      case 'solar-system-3d':
        return <SolarSystem3DPage />;
      case 'space-club':
        return <KidsSpaceCartoonSection standalonePage />;
      case 'universe-origin':
        return <UniverseOriginPage />;
      case 'celestial-bodies':
        return <CelestialBodiesPage onInspectPlate={handleInspectPlate} />;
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
        return currentTopic ? (
          <TopicDetailPage topic={currentTopic} onInspectPlate={handleInspectPlate} />
        ) : (
          <ExplorePage
            activeLabTab={activeLabTab}
            onSelectLabTab={setActiveLabTab}
            onOpenSchedule={handleOpenSchedule}
            onInspectPlate={handleInspectPlate}
          />
        );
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
    <div className="relative min-h-screen text-slate-100">
      {/* Subtle Top Reading Progress Bar */}
      {!isStandaloneViewport && <ScrollProgressBar />}

      {/* Ambient Deep-Space Backdrop (disabled on 3D Solar System page for full GPU focus) */}
      {route.kind !== 'solar-system-3d' && (
        <SpaceCanvas activeCategory={activeCategory} speedMode={speedMode} />
      )}

      {/* Main Page Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          activePage={activePage}
          activeCategory={activeCategory}
          onOpenSchedule={handleOpenSchedule}
          onOpenFact={handleOpenFact}
          hasUnseenFact={hasUnseenFact}
        />

        <main
          className={`flex-1 ${
            showFloatingLeftRail
              ? 'md:pl-[88px] md:pr-[88px] xl:px-0 pb-20 md:pb-0'
              : !isStandaloneViewport
                ? 'md:pr-[88px] xl:pr-0'
                : ''
          }`}
        >
          {renderPageContent()}
        </main>

        {!isStandaloneViewport && <Footer />}
      </div>

      {/* Responsive Observatory Navigation (Desktop floating left rail + Mobile bottom dock) */}
      {isObservatoryRouteKind(route.kind) && (
        <ObservatoryQuickRail
          currentRouteKind={route.kind}
          activeLabTab={activeLabTab}
          onSelectLabTab={setActiveLabTab}
        />
      )}

      {/* Compact Fixed Floating Right-Side Dock: Cosmic Weight Meter & Space Cinema */}
      {!isStandaloneViewport && (
        <div
          className={`fixed right-2 md:right-3 z-30 flex flex-col items-end gap-2 md:gap-2.5 pointer-events-none ${
            showFloatingLeftRail
              ? 'bottom-[74px] md:bottom-auto md:top-1/2 md:-translate-y-1/2'
              : 'bottom-3 md:bottom-auto md:top-1/2 md:-translate-y-1/2'
          }`}
        >
          <CelestialWeightMeter />
          <SpaceVideoTheater />
        </div>
      )}

      {/* Interactive Utility Modals */}
      <LaunchScheduleModal open={scheduleOpen} onClose={() => setScheduleOpen(false)} />
      <SpaceFactModal
        open={factOpen}
        onClose={() => setFactOpen(false)}
        fact={dailyFact.fact}
        formattedDate={dailyFact.formattedDate}
        dayOfYear={dailyFact.dayOfYear}
      />
      <GalleryLightboxModal plate={activePlate} onClose={() => setActivePlate(null)} />
    </div>
  );
}
