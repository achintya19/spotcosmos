import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Globe,
  Moon,
  Orbit,
  ShieldCheck,
  Sparkles,
  Star,
  Telescope,
} from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  GALLERY_PLATES,
  NAV_CATEGORIES,
  SPACE_IMAGES,
  SPACE_TOPICS,
  UPCOMING_EVENTS,
  type CategoryId,
  type GalleryPlate,
} from '../../data/spaceData';
import type { GlobalSearchItem } from '../../lib/globalSearch';
import { ROUTES } from '../../lib/routes';
import { KidsSpaceCartoonSection } from '../KidsSpaceCartoonSection';
import { MissionsCatalog } from '../MissionsCatalog';
import { RevealOnScroll } from '../MotionPrimitives';
import type { InteractiveLabTab } from '../ObservatoryQuickRail';
import { ResilientImage } from '../ResilientImage';
import { SolarSystemExplorer } from '../SolarSystemExplorer';
import { TopicDiagram } from '../TopicDiagram';
import { UniverseOriginIcon } from '../UniverseOriginIcon';
import { ExploreGlobalSearch } from './ExploreGlobalSearch';

type ArticleFilter = 'highlights' | CategoryId | 'all';

const SHOWCASE_PORTALS: {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}[] = [
  {
    id: 'portal-solar',
    title: 'Solar System',
    subtitle: 'Planets, ocean moons, rings & small bodies',
    image: SPACE_IMAGES.saturnRings,
    href: ROUTES.category('solar-system'),
  },
  {
    id: 'portal-universe',
    title: 'Deep Universe',
    subtitle: 'Black holes, nebulae, exoplanets & cosmology',
    image: SPACE_IMAGES.heroNebula,
    href: ROUTES.category('deep-universe'),
  },
  {
    id: 'portal-3d-solar',
    title: '3D Solar System',
    subtitle: 'Interactive 3D orbits & planet fly-tos',
    image: SPACE_IMAGES.jupiterStorms,
    href: ROUTES.solarSystem3D,
  },
  {
    id: 'portal-space-weather',
    title: 'Space Weather & Aurora',
    subtitle: 'Live solar flares, geomagnetic Kp storms & aurora oval',
    image: SPACE_IMAGES.parkerSolarProbe,
    href: ROUTES.spaceWeather,
  },
  {
    id: 'portal-observatories',
    title: 'Space Observatories',
    subtitle: 'Webb, Hubble, Gaia, Chandra & EHT arrays',
    image: SPACE_IMAGES.deepTelescope,
    href: ROUTES.category('observatories'),
  },
  {
    id: 'portal-human',
    title: 'Human Spaceflight',
    subtitle: 'Moonwalks, ISS, Lunar Gateway & heavy rockets',
    image: SPACE_IMAGES.astronautSpacewalk,
    href: ROUTES.category('human-spaceflight'),
  },
];

const ARTICLE_CATEGORIES = NAV_CATEGORIES.filter((c) => c.id !== 'missions');
const UNIQUE_ARTICLES = SPACE_TOPICS.filter(
  (t) => t.categoryId !== 'missions' && !DUPLICATE_TOPIC_IDS.has(t.id)
);

// Curated starter set (standout articles across core disciplines) so users never face a 28-card wall
const HIGHLIGHT_TOPIC_IDS = new Set([
  'saturn-ring-dynamics',
  'black-holes-relativity',
  'webb-infrared-observatory',
  'international-space-station',
  'exoplanets-habitability',
  'ocean-worlds',
]);

interface ExplorePageProps {
  activeLabTab: InteractiveLabTab;
  onSelectLabTab: (tab: InteractiveLabTab) => void;
  onOpenSchedule: () => void;
  onInspectPlate: (plate: GalleryPlate) => void;
}

export function ExplorePage({
  activeLabTab,
  onSelectLabTab,
  onOpenSchedule,
  onInspectPlate,
}: ExplorePageProps) {
  const [articleFilter, setArticleFilter] = useState<ArticleFilter>('highlights');
  const [showAllPlates, setShowAllPlates] = useState<boolean>(false);
  const labScrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (labScrollTimerRef.current !== null) {
        window.clearTimeout(labScrollTimerRef.current);
      }
    };
  }, []);

  const handleSearchAction = (item: GlobalSearchItem) => {
    const action = item.action;
    if (action.type === 'open-plate') {
      const plate = GALLERY_PLATES.find((p) => p.id === action.plateId);
      if (plate) onInspectPlate(plate);
      return;
    }
    if (action.type === 'open-schedule') {
      onOpenSchedule();
      return;
    }
    if (action.type === 'focus-lab') {
      if (action.lab === 'starmap') {
        window.location.href = ROUTES.starMap;
        return;
      }
      if (action.lab === 'live') {
        window.location.href = ROUTES.issLive;
        return;
      }
      onSelectLabTab(action.lab);
      if (labScrollTimerRef.current !== null) {
        window.clearTimeout(labScrollTimerRef.current);
      }
      labScrollTimerRef.current = window.setTimeout(() => {
        document
          .getElementById('interactive-lab')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const visibleArticles = useMemo(() => {
    if (articleFilter === 'highlights') {
      return UNIQUE_ARTICLES.filter((t) => HIGHLIGHT_TOPIC_IDS.has(t.id));
    }
    if (articleFilter === 'all') {
      return UNIQUE_ARTICLES;
    }
    return UNIQUE_ARTICLES.filter((t) => t.categoryId === articleFilter);
  }, [articleFilter]);

  const visiblePlates = showAllPlates ? GALLERY_PLATES : GALLERY_PLATES.slice(0, 4);

  return (
    <>
      {/* 1. Primary Destinations + Instant Search */}
      <section
        aria-labelledby="explore-portals-heading"
        className="pt-10 sm:pt-12 pb-12 border-b border-white/10 bg-[#070A12]/78"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ExploreGlobalSearch onAction={handleSearchAction} />

          {/* 6 High-Priority Visual Destination Cards (Crisp White Photo-Top Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SHOWCASE_PORTALS.map((portal, idx) => (
              <RevealOnScroll key={portal.id} delayMs={idx * 45} distancePx={16}>
                <a
                  href={portal.href}
                  className="cosmic-card card-interactive group h-full overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
                >
                  <div>
                    <div className="relative h-32 sm:h-36 w-full overflow-hidden bg-slate-950">
                      <ResilientImage
                        src={portal.image}
                        alt={portal.title}
                        fallbackTitle={portal.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-base sm:text-[17px] font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                        <span>{portal.title}</span>
                        <span
                          aria-hidden="true"
                          className="ml-1.5 inline-block text-[#D91B8C] text-xs transition-transform duration-200 group-hover:translate-x-0.5"
                        >
                          ▸
                        </span>
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#4B556B] mt-1.5 leading-relaxed line-clamp-2">
                        {portal.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex items-center justify-between gap-2">
                    <span className="cosmic-tag-rose">Explore Atlas</span>
                    <ArrowUpRight className="w-4 h-4 text-[#D91B8C] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </a>
              </RevealOnScroll>
            ))}
          </div>

          {/* Signature Glowing White 4-Column Feature Strip (Discover Interactive Guides) */}
          <RevealOnScroll delayMs={120} distancePx={16}>
            <div className="mt-7 cosmic-card-glow overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 lg:bg-white lg:gap-0 lg:divide-x divide-slate-200">
              <a
                href={ROUTES.spaceQuiz}
                className="group bg-white p-5 sm:p-6 flex flex-col items-center text-center hover:bg-slate-50/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D91B8C]"
              >
                <div className="w-11 h-11 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105">
                  <Star className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3.5 font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Space Knowledge Quiz
                </div>
                <p className="text-xs text-[#4B556B] mt-1.5 leading-relaxed max-w-[22ch]">
                  10-star cosmic quiz with instant science facts
                </p>
              </a>

              <a
                href={ROUTES.spaceMyths}
                className="group bg-white p-5 sm:p-6 flex flex-col items-center text-center hover:bg-slate-50/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D91B8C]"
              >
                <div className="w-11 h-11 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3.5 font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Space Myth Buster
                </div>
                <p className="text-xs text-[#4B556B] mt-1.5 leading-relaxed max-w-[22ch]">
                  18 famous space myths debunked with telemetry
                </p>
              </a>

              <a
                href={ROUTES.universeOrigin}
                className="group bg-white p-5 sm:p-6 flex flex-col items-center text-center hover:bg-slate-50/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D91B8C]"
              >
                <div className="w-11 h-11 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105">
                  <UniverseOriginIcon className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3.5 font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Origin of the Universe
                </div>
                <p className="text-xs text-[#4B556B] mt-1.5 leading-relaxed max-w-[22ch]">
                  Big Bang timeline &amp; 6 cosmology theories
                </p>
              </a>

              <a
                href={ROUTES.celestialBodies}
                className="group bg-white p-5 sm:p-6 flex flex-col items-center text-center hover:bg-slate-50/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D91B8C]"
              >
                <div className="w-11 h-11 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105">
                  <Orbit className="w-5 h-5 text-white" />
                </div>
                <div className="mt-3.5 font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                  Celestial Bodies
                </div>
                <p className="text-xs text-[#4B556B] mt-1.5 leading-relaxed max-w-[22ch]">
                  12 cosmic object families with imagery
                </p>
              </a>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 2. Live Observatory Pages & Interactive Space Lab */}
      <section
        id="interactive-lab"
        aria-labelledby="interactive-lab-heading"
        className="py-12 sm:py-16 border-b border-white/10 scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll distancePx={16}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2
                  id="interactive-lab-heading"
                  className="font-display text-2xl sm:text-3xl font-semibold text-white"
                >
                  Live Sky Observatories &amp; Space Lab
                </h2>
                <p className="text-sm text-slate-400 mt-1.5">
                  Open Stargazing &amp; Sky Tonight, Star Map, ISS Live Tracking, or Moon Phase
                  Live in their own dedicated pages, or compare planets right below.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Dedicated Separate Page Launchers (Crisp White Editorial Split Cards with Magenta Pill CTAs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <RevealOnScroll delayMs={0} distancePx={16}>
              <a
                href={ROUTES.skyTonight}
                className="cosmic-card card-interactive group h-full p-5 sm:p-6 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
              >
                <div>
                  <div className="w-10 h-10 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Telescope className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                    Sky Tonight
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed">
                    Dynamic GPS/city stargazing planner with 24h date-time scrubber, twilight
                    curve, planets &amp; meteors.
                  </p>
                </div>
                <div>
                  <span className="cosmic-cta-magenta">
                    <span>Open Sky Tonight</span>
                    <span aria-hidden="true">▸</span>
                  </span>
                </div>
              </a>
            </RevealOnScroll>

            <RevealOnScroll delayMs={55} distancePx={16}>
              <a
                href={ROUTES.starMap}
                className="cosmic-card card-interactive group h-full p-5 sm:p-6 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
              >
                <div>
                  <div className="w-10 h-10 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Compass className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                    Interactive Star Map
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed">
                    High-detail 60fps sky dome with Milky Way dust lanes, 14 Messier objects, live
                    planets &amp; constellations.
                  </p>
                </div>
                <div>
                  <span className="cosmic-cta-magenta">
                    <span>Open Star Map</span>
                    <span aria-hidden="true">▸</span>
                  </span>
                </div>
              </a>
            </RevealOnScroll>

            <RevealOnScroll delayMs={110} distancePx={16}>
              <a
                href={ROUTES.issLive}
                className="cosmic-card card-interactive group h-full p-5 sm:p-6 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
              >
                <div>
                  <div className="w-10 h-10 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                    ISS Live Tracking
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed">
                    Real-time International Space Station world ground track, altitude, velocity,
                    daylight terminator &amp; overflight.
                  </p>
                </div>
                <div>
                  <span className="cosmic-cta-magenta">
                    <span>Track ISS Live</span>
                    <span aria-hidden="true">▸</span>
                  </span>
                </div>
              </a>
            </RevealOnScroll>

            <RevealOnScroll delayMs={165} distancePx={16}>
              <a
                href={ROUTES.moonPhase}
                className="cosmic-card card-interactive group h-full p-5 sm:p-6 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
              >
                <div>
                  <div className="w-10 h-10 rounded-full cosmic-icon-gradient flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <Moon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                    Moon Phase Live
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed">
                    Live high-resolution shaded lunar disc, illumination %, lunar age, Earth–Moon
                    distance &amp; 29.5-day scrubber.
                  </p>
                </div>
                <div>
                  <span className="cosmic-cta-magenta">
                    <span>Open Moon Live</span>
                    <span aria-hidden="true">▸</span>
                  </span>
                </div>
              </a>
            </RevealOnScroll>
          </div>

          {/* In-Page Lab Switcher: Planet Guide & Kids Space Club */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div
              role="tablist"
              aria-label="In-page interactive workspace"
              className="flex sm:inline-flex w-full sm:w-auto items-stretch overflow-x-auto no-scrollbar border border-white/[0.12] divide-x divide-white/[0.1] rounded-[2px] bg-[#070A12]/90"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeLabTab === 'planets'}
                onClick={() => onSelectLabTab('planets')}
                className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeLabTab === 'planets'
                    ? 'bg-[#324D7C] text-white font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Orbit className="w-3.5 h-3.5 shrink-0" />
                <span>Planet Guide</span>
                {activeLabTab === 'planets' && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                  />
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeLabTab === 'kids'}
                onClick={() => onSelectLabTab('kids')}
                className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeLabTab === 'kids'
                    ? 'bg-[#324D7C] text-white font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Kids Space Club</span>
                {activeLabTab === 'kids' && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Full-Width Active Interactive Workspace Stage */}
          <div className="w-full rounded-xl border border-white/10 bg-[#070B14]/65 overflow-hidden">
            {activeLabTab === 'planets' && <SolarSystemExplorer />}
            {activeLabTab === 'kids' && <KidsSpaceCartoonSection />}
          </div>
        </div>
      </section>

      {/* 2.5 Space Missions Directory Section */}
      <MissionsCatalog variant="section" />

      {/* 3. Curated Featured Articles */}
      <section
        id="topics-explorer"
        aria-labelledby="topics-heading"
        className="py-12 sm:py-16 border-b border-white/10 bg-[#070A12]/78"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <h2
                id="topics-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-white"
              >
                Featured Articles
              </h2>
              <p className="text-sm text-slate-400 mt-1.5">
                Hand-picked starting reads — choose a category to narrow down.
              </p>
            </div>

            {articleFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setArticleFilter('all')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Show all {UNIQUE_ARTICLES.length} articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter articles by category"
            className="flex sm:inline-flex w-full sm:w-auto items-stretch overflow-x-auto no-scrollbar border border-white/[0.12] divide-x divide-white/[0.1] rounded-[2px] bg-[#070A12]/90 mb-8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={articleFilter === 'highlights'}
              onClick={() => setArticleFilter('highlights')}
              className={`relative min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                articleFilter === 'highlights'
                  ? 'bg-[#324D7C] text-white font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span>Highlights (6)</span>
              {articleFilter === 'highlights' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                />
              )}
            </button>

            {ARTICLE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={articleFilter === cat.id}
                onClick={() => setArticleFilter(cat.id)}
                className={`relative min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  articleFilter === cat.id
                    ? 'bg-[#324D7C] text-white font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <span>{cat.label}</span>
                {articleFilter === cat.id && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                  />
                )}
              </button>
            ))}

            {articleFilter === 'all' && (
              <button
                type="button"
                onClick={() => setArticleFilter('highlights')}
                className="min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7AA2E3] hover:text-white hover:bg-white/[0.05] cursor-pointer whitespace-nowrap shrink-0"
              >
                Show fewer
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleArticles.map((topic, idx) => (
              <RevealOnScroll key={topic.id} delayMs={Math.min(idx, 5) * 45} distancePx={16}>
                <a
                  href={ROUTES.topic(topic.id)}
                  className="cosmic-card card-interactive group h-full overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
                >
                  <div>
                    {topic.image ? (
                      <div className="relative h-36 sm:h-40 overflow-hidden bg-slate-950">
                        <ResilientImage
                          src={topic.image}
                          alt={topic.title}
                          fallbackTitle={topic.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        />
                      </div>
                    ) : (
                      <TopicDiagram
                        type={topic.diagramType ?? 'orbit'}
                        coordinates={topic.coordinates}
                      />
                    )}

                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-base sm:text-[17px] font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                        <span>{topic.title}</span>
                        <span
                          aria-hidden="true"
                          className="ml-1.5 inline-block text-[#D91B8C] text-xs transition-transform duration-200 group-hover:translate-x-0.5"
                        >
                          ▸
                        </span>
                      </h3>

                      <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed line-clamp-2">
                        {topic.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
                    <span className="cosmic-tag-rose">{topic.categoryLabel}</span>
                    <span className="cosmic-tag-rose">{topic.subTopicLabel}</span>
                    <span className="ml-auto text-[11px] font-mono tabular-nums text-slate-500">
                      {topic.readTime}
                    </span>
                  </div>
                </a>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Compact Space Photo Archive & Next Launches */}
      <section
        id="observatory-archive"
        aria-labelledby="archive-heading"
        className="py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2
                  id="archive-heading"
                  className="font-display text-2xl font-semibold text-white"
                >
                  Deep-Space Photography
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Select any photograph to view full resolution and details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllPlates((prev) => !prev)}
                className="cosmic-cta-magenta cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>
                  {showAllPlates
                    ? 'Show fewer photos'
                    : `View all ${GALLERY_PLATES.length} photos`}
                </span>
                <span aria-hidden="true">▸</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visiblePlates.map((plate, idx) => (
                <RevealOnScroll key={plate.id} delayMs={Math.min(idx, 3) * 45} distancePx={16}>
                  <button
                    type="button"
                    onClick={() => onInspectPlate(plate)}
                    className="cosmic-card card-interactive group w-full h-full text-left overflow-hidden flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
                  >
                    <div className="w-full">
                      <div className="relative h-36 overflow-hidden bg-slate-950">
                        <ResilientImage
                          src={plate.image}
                          alt={plate.title}
                          fallbackTitle={plate.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                          <span>{plate.title}</span>
                          <span aria-hidden="true" className="ml-1 text-[#D91B8C] text-[11px]">
                            ▸
                          </span>
                        </h3>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-200 w-full">
                      <span className="cosmic-tag-rose truncate max-w-full">{plate.subject}</span>
                    </div>
                  </button>
                </RevealOnScroll>
              ))}
            </div>
          </div>

          <div className="pt-10 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  Next Launches &amp; Sky Events
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Upcoming missions and astronomical highlights on the calendar.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="cosmic-cta-magenta whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <span>Full Launch Schedule</span>
                <span aria-hidden="true">▸</span>
              </button>
            </div>

            <div className="cosmic-card-glow divide-y divide-slate-200 overflow-hidden">
              {UPCOMING_EVENTS.slice(0, 3).map((evt) => (
                <div
                  key={evt.id}
                  className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-6 items-start md:items-center hover:bg-slate-50 transition-colors"
                >
                  <div className="md:col-span-3 font-mono tabular-nums">
                    <div className="text-sm font-bold text-[#141A3B]">{evt.date}</div>
                    <div className="text-xs text-[#4B556B]">{evt.windowUtc}</div>
                  </div>
                  <div className="md:col-span-6">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="cosmic-tag-rose">{evt.category}</span>
                      <span className="text-xs font-medium text-[#4B556B]">{evt.agency}</span>
                    </div>
                    <div className="font-display text-base font-bold text-[#141A3B]">
                      {evt.title}
                    </div>
                  </div>
                  <div className="md:col-span-3 md:text-right text-xs font-medium text-[#4B556B]">
                    {evt.location}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
