import { lazy, Suspense, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Globe, Moon, Rocket, Sparkles, Telescope } from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  GALLERY_PLATES,
  NAV_CATEGORIES,
  SPACE_IMAGES,
  SPACE_TOPICS,
  type CategoryId,
  type GalleryPlate,
} from '../../data/spaceData';
import type { GlobalSearchItem } from '../../lib/globalSearch';
import { ROUTES } from '../../lib/routes';
import type { InteractiveLabTab } from '../ObservatoryQuickRail';
import { ResilientImage } from '../ResilientImage';
import { ExploreGlobalSearch } from './ExploreGlobalSearch';

const SolarSystemExplorer = lazy(() =>
  import('../SolarSystemExplorer').then((m) => ({ default: m.SolarSystemExplorer }))
);
const KidsSpaceCartoonSection = lazy(() =>
  import('../KidsSpaceCartoonSection').then((m) => ({ default: m.KidsSpaceCartoonSection }))
);

type ArticleFilter = 'highlights' | CategoryId;

const CORE_DESTINATIONS: {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}[] = [
  {
    id: 'dest-scale',
    title: 'Scale of Space',
    subtitle: 'Zoom smoothly from a Proton to the Observable Universe across 50 real-life milestones.',
    image: SPACE_IMAGES.heroNebula,
    href: ROUTES.scaleOfSpace,
  },
  {
    id: 'dest-3d-solar',
    title: '3D Solar System',
    subtitle: 'Interactive orbital model with planets, rings, and close-up planetary views.',
    image: SPACE_IMAGES.saturnRings,
    href: ROUTES.solarSystem3D,
  },
  {
    id: 'dest-missions',
    title: 'Space Missions',
    subtitle: 'Verified ISRO, NASA, ESA, and JAXA mission archives from Apollo to Chandrayaan.',
    image: SPACE_IMAGES.astronautSpacewalk,
    href: ROUTES.missions,
  },
  {
    id: 'dest-weather',
    title: 'Space Weather & Aurora',
    subtitle: 'Solar flares, geomagnetic Kp storm forecasts, and live aurora visibility.',
    image: SPACE_IMAGES.parkerSolarProbe,
    href: ROUTES.spaceWeather,
  },
  {
    id: 'dest-universe',
    title: 'Origin of the Universe',
    subtitle: 'Cosmic timeline from the Big Bang to galaxies and leading cosmology theories.',
    image: SPACE_IMAGES.deepTelescope,
    href: ROUTES.universeOrigin,
  },
  {
    id: 'dest-bodies',
    title: 'Celestial Bodies',
    subtitle: 'Field guide to planets, moons, pulsars, nebulae, and supermassive black holes.',
    image: SPACE_IMAGES.jupiterStorms,
    href: ROUTES.celestialBodies,
  },
];

const LIVE_INSTRUMENTS = [
  {
    title: 'Sky Tonight',
    description: 'Local darkness hours, visible planets, and clear stargazing guidance.',
    href: ROUTES.skyTonight,
    icon: Telescope,
  },
  {
    title: 'Star Map',
    description: 'Interactive night sky dome with constellations, stars, and Messier targets.',
    href: ROUTES.starMap,
    icon: Compass,
  },
  {
    title: 'ISS Live',
    description: 'Real-time International Space Station orbital coordinates and ground track.',
    href: ROUTES.issLive,
    icon: Globe,
  },
  {
    title: 'Moon Phase',
    description: 'Live lunar illumination, cycle age, and Earth–Moon orbital distance.',
    href: ROUTES.moonPhase,
    icon: Moon,
  },
] as const;

const ARTICLE_CATEGORIES = NAV_CATEGORIES.filter((c) => c.id !== 'missions');
const UNIQUE_ARTICLES = SPACE_TOPICS.filter(
  (t) => t.categoryId !== 'missions' && !DUPLICATE_TOPIC_IDS.has(t.id)
);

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
      } else if (action.lab === 'live') {
        window.location.href = ROUTES.issLive;
      } else if (action.lab === 'kids') {
        onSelectLabTab('kids');
        document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        onSelectLabTab('planets');
        document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const visibleArticles = useMemo(() => {
    if (articleFilter === 'highlights') {
      return UNIQUE_ARTICLES.filter((t) => HIGHLIGHT_TOPIC_IDS.has(t.id));
    }
    return UNIQUE_ARTICLES.filter((t) => t.categoryId === articleFilter).slice(0, 6);
  }, [articleFilter]);

  return (
    <div className="text-slate-100">
      {/* Deep-Space Atlas Hero & Global Search */}
      <section
        aria-labelledby="explore-portals-heading"
        className="pt-10 sm:pt-14 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 border-b border-white/10"
      >
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            SpotCosmos Interactive Space Atlas
          </p>
          <h1
            id="explore-portals-heading"
            className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight"
          >
            Explore the Universe
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
            Search planets, stars, space missions, live sky tools, and deep-universe field guides.
          </p>
          <div className="mt-7">
            <ExploreGlobalSearch onAction={handleSearchAction} />
          </div>
        </div>
      </section>

      {/* Section 1: Core Destinations */}
      <section
        aria-labelledby="destinations-heading"
        className="py-10 sm:py-14 border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
                Featured Portals
              </p>
              <h2
                id="destinations-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white"
              >
                Explore Destinations
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_DESTINATIONS.map((dest) => (
              <a
                key={dest.id}
                href={dest.href}
                className="cosmic-card card-interactive group overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div>
                  <div className="relative h-40 w-full overflow-hidden bg-[#060913]">
                    <ResilientImage
                      src={dest.image}
                      alt={dest.title}
                      fallbackTitle={dest.title}
                      className="w-full h-full object-cover opacity-90 transition-transform duration-500 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                        {dest.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-sky-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <p className="text-sm text-slate-300 mt-2 leading-relaxed line-clamp-2">
                      {dest.subtitle}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Live Sky Instruments */}
      <section
        aria-labelledby="instruments-heading"
        className="py-10 sm:py-14 border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Real-Time Observatory
            </p>
            <h2
              id="instruments-heading"
              className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white"
            >
              Live Instruments
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIVE_INSTRUMENTS.map((tool) => {
              const Icon = tool.icon;
              return (
                <a
                  key={tool.href}
                  href={tool.href}
                  className="cosmic-card card-interactive group p-5 flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <div>
                    <span className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/30 inline-flex items-center justify-center text-sky-300">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-semibold text-white group-hover:text-sky-300 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-sky-300 inline-flex items-center gap-1">
                    <span>Open Tool</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Interactive Space Lab (Planets Comparator + Junior Space Club) */}
      <section
        id="interactive-lab"
        aria-labelledby="interactive-lab-heading"
        className="py-10 sm:py-14 border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
                Hands-On Simulation
              </p>
              <h2
                id="interactive-lab-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white"
              >
                Interactive Space Lab
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Interactive Space Lab views"
              className="nav-tab-bar self-start max-w-full overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeLabTab === 'planets'}
                onClick={() => onSelectLabTab('planets')}
                className="nav-tab-item"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#CCFF00]" />
                <span>Planetary Comparator</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeLabTab === 'kids'}
                onClick={() => onSelectLabTab('kids')}
                className="nav-tab-item"
              >
                <Rocket className="w-3.5 h-3.5 text-[#CCFF00]" />
                <span>Junior Space Club</span>
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="cosmic-card p-12 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full border-2 border-white/15 border-t-sky-400 animate-spin" />
              </div>
            }
          >
            {activeLabTab === 'planets' ? <SolarSystemExplorer /> : <KidsSpaceCartoonSection />}
          </Suspense>
        </div>
      </section>

      {/* Section 4: Curated Articles */}
      <section
        id="topics-explorer"
        aria-labelledby="topics-heading"
        className="py-10 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">
                Reading Library
              </p>
              <h2
                id="topics-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white"
              >
                Featured Guides
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter articles by category"
              className="nav-tab-bar max-w-full overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={articleFilter === 'highlights'}
                onClick={() => setArticleFilter('highlights')}
                className="nav-tab-item"
              >
                Highlights
              </button>

              {ARTICLE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={articleFilter === cat.id}
                  onClick={() => setArticleFilter(cat.id)}
                  className="nav-tab-item"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleArticles.map((topic) => {
              const cat = NAV_CATEGORIES.find((c) => c.id === topic.categoryId);
              const subSummary = cat?.subTopics.find((s) => s.id === topic.id)?.summary;

              return (
                <a
                  key={topic.id}
                  href={ROUTES.topic(topic.id)}
                  className="cosmic-card card-interactive group overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
                >
                  <div className="p-5">
                    <div className="text-[11px] font-medium text-[#CCFF00]">
                      {topic.categoryLabel}
                      <span aria-hidden="true" className="mx-1.5 text-slate-500">
                        ·
                      </span>
                      <span className="text-slate-200">{topic.subTopicLabel}</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-500">
                        ·
                      </span>
                      <span className="text-slate-300 font-mono tabular-nums">
                        {topic.readTime}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-[#E6EFF7] mt-2 leading-relaxed">
                      {subSummary ?? topic.subtitle}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-300">
            <a href={ROUTES.spaceMyths} className="py-1 hover:text-sky-300 transition-colors">
              Space Myth Buster
            </a>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <a href={ROUTES.spaceQuiz} className="py-1 hover:text-sky-300 transition-colors">
              Space Quiz
            </a>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <a href={ROUTES.timeline} className="py-1 hover:text-sky-300 transition-colors">
              Spaceflight Timeline
            </a>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="py-1 hover:text-sky-300 transition-colors cursor-pointer"
            >
              Launch Schedule
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
