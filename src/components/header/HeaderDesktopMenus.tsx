import {
  Activity,
  ArrowRight,
  Compass,
  Flame,
  Gauge,
  Maximize2,
  Orbit,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { NAV_CATEGORIES, type CategoryId } from '../../data/spaceData';
import { ROUTES } from '../../lib/routes';
import { UniverseOriginIcon } from '../UniverseOriginIcon';
import type { ActivePage } from '../Header';
import {
  MISSION_DROPDOWN_GROUPS,
  type MissionDropdownGroupId,
} from './missionDropdownData';

interface MissionsDropdownMenuProps {
  hoveredGroupId: MissionDropdownGroupId;
  onHoverGroup: (id: MissionDropdownGroupId) => void;
  onClearPendingClose: () => void;
  onOpenSchedule: () => void;
}

export function MissionsDropdownMenu({
  hoveredGroupId,
  onHoverGroup,
  onClearPendingClose,
  onOpenSchedule,
}: MissionsDropdownMenuProps) {
  const activeGroup =
    MISSION_DROPDOWN_GROUPS.find((g) => g.id === hoveredGroupId) ??
    MISSION_DROPDOWN_GROUPS[0];

  return (
    <div
      role="menu"
      aria-label="Browse space missions sub-topics"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/15 bg-[#141414]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-8">
        <div className="col-span-4 border-r border-white/12 pr-6 space-y-1">
          <p className="text-xs font-medium text-neutral-400 px-3 pb-2">Mission categories</p>
          {MISSION_DROPDOWN_GROUPS.map((group) => {
            const isSelected = group.id === activeGroup.id;
            return (
              <a
                key={group.id}
                href={group.viewAllHref}
                onMouseEnter={() => onHoverGroup(group.id)}
                onFocus={() => onHoverGroup(group.id)}
                className={`relative flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                  isSelected
                    ? 'border-[#CCFF00] text-white bg-white/[0.04]'
                    : 'border-transparent text-neutral-300 hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <span>{group.label}</span>
                <ArrowRight
                  className={`w-3.5 h-3.5 transition-opacity ${
                    isSelected ? 'text-[#CCFF00] opacity-100' : 'opacity-30'
                  }`}
                />
              </a>
            );
          })}

          <div className="pt-2 mt-2 border-t border-white/12 space-y-1">
            <a
              href={ROUTES.missions}
              className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#CCFF00] hover:bg-white/[0.04] transition-colors"
            >
              <span>All Space Missions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-neutral-300 hover:text-[#CCFF00] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <span>Upcoming Launch Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 pb-3.5 mb-3.5 border-b border-white/12">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-white">
                  {activeGroup.label}
                </h2>
                <p className="text-xs text-neutral-300 leading-relaxed mt-1 max-w-2xl">
                  {activeGroup.description}
                </p>
              </div>
              <a
                href={activeGroup.viewAllHref}
                className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 mt-0.5 text-[#CCFF00] hover:text-white transition-colors"
              >
                <span>{activeGroup.viewAllLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {activeGroup.items.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  className="group flex flex-col justify-between gap-1.5 px-3.5 py-3 border border-white/10 bg-white/[0.02] hover:border-[#CCFF00]/75 hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                      {item.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#CCFF00] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {item.summary}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TopicsDropdownMenuProps {
  activePage: ActivePage;
  hoveredCatId: CategoryId;
  onHoverCategory: (id: CategoryId) => void;
  onClearPendingClose: () => void;
}

const LIVE_SKY_LINKS: {
  page: ActivePage;
  href: string;
  label: string;
  summary: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    page: 'sky-tonight',
    href: ROUTES.skyTonight,
    label: 'Stargazing & Sky Tonight',
    summary: 'Tonight’s visible planets, darkness hours, and clear-sky guide.',
    activeClass: 'bg-emerald-500/15 text-emerald-200',
    idleClass: 'text-emerald-300/95 hover:text-emerald-200 hover:bg-emerald-500/10',
  },
  {
    page: 'star-map',
    href: ROUTES.starMap,
    label: 'Interactive Star Map',
    summary: 'Explore constellations, bright stars, and deep-sky objects live.',
    activeClass: 'bg-sky-500/15 text-sky-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
  {
    page: 'iss-live',
    href: ROUTES.issLive,
    label: 'ISS Live Tracking',
    summary: 'Track the International Space Station’s real-time orbit overhead.',
    activeClass: 'bg-emerald-500/15 text-emerald-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
  {
    page: 'moon-phase',
    href: ROUTES.moonPhase,
    label: 'Moon Phase Live',
    summary: 'Current lunar illumination, cycle age, and Earth–Moon distance.',
    activeClass: 'bg-amber-400/15 text-amber-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
];

const TOPIC_NAV_CATEGORIES = NAV_CATEGORIES.filter((c) => c.id !== 'missions');

export function TopicsDropdownMenu({
  activePage,
  hoveredCatId,
  onHoverCategory,
  onClearPendingClose,
}: TopicsDropdownMenuProps) {
  const activeCategoryData =
    TOPIC_NAV_CATEGORIES.find((c) => c.id === hoveredCatId) ?? TOPIC_NAV_CATEGORIES[0];

  return (
    <div
      role="menu"
      aria-label="Browse space topics"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/15 bg-[#141414]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-8">
        <div className="col-span-4 border-r border-white/12 pr-6 space-y-1">
          <p className="text-xs font-medium text-neutral-400 px-3 pb-2">Choose a subject</p>
          {TOPIC_NAV_CATEGORIES.map((category) => {
            const isSelected = category.id === activeCategoryData.id;
            return (
              <a
                key={category.id}
                href={ROUTES.category(category.id)}
                onMouseEnter={() => onHoverCategory(category.id)}
                onFocus={() => onHoverCategory(category.id)}
                className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                  isSelected
                    ? 'border-[#CCFF00] bg-white/[0.04] text-white'
                    : 'border-transparent text-neutral-300 hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <span>{category.label}</span>
                <ArrowRight
                  className={`w-3.5 h-3.5 transition-opacity ${
                    isSelected ? 'text-[#CCFF00] opacity-100' : 'opacity-30'
                  }`}
                />
              </a>
            );
          })}

          <div className="pt-2.5 mt-2.5 border-t border-white/12 space-y-1">
            <p className="text-[11px] font-medium text-neutral-400 px-3 pb-1">
              Live Sky &amp; Orbital Pages
            </p>
            {LIVE_SKY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`block px-3 py-2 transition-colors border-b-2 ${
                  activePage === link.page
                    ? 'border-[#CCFF00] text-white bg-white/[0.04]'
                    : 'border-transparent text-neutral-200 hover:text-[#CCFF00] hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span>{link.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                  {link.summary}
                </p>
              </a>
            ))}
          </div>
        </div>

        <div className="col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 pb-3.5 mb-3.5 border-b border-white/12">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-white">
                  {activeCategoryData.label}
                </h2>
                <p className="text-xs text-neutral-300 leading-relaxed mt-1 max-w-2xl">
                  {activeCategoryData.shortDescription}
                </p>
              </div>
              <a
                href={ROUTES.category(activeCategoryData.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#CCFF00] hover:text-white whitespace-nowrap shrink-0 mt-0.5 transition-colors"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {activeCategoryData.subTopics.map((sub) => (
                <a
                  key={sub.id}
                  href={ROUTES.topic(sub.id)}
                  role="menuitem"
                  className="group flex flex-col justify-between gap-1.5 px-3.5 py-3 border border-white/10 bg-white/[0.02] hover:border-[#CCFF00]/75 hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                      {sub.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#CCFF00] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {sub.summary}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SpaceWeatherDropdownMenuProps {
  activePage: ActivePage;
  onClearPendingClose: () => void;
}

const SPACE_WEATHER_MENU_ITEMS: {
  page: ActivePage;
  href: string;
  label: string;
  icon: typeof Flame;
  accentClass: string;
}[] = [
  {
    page: 'solar-flares',
    href: ROUTES.solarFlares,
    label: 'Solar Flare Alerts & X-Ray Monitor',
    icon: Flame,
    accentClass: 'text-amber-300 bg-amber-500/15 border-amber-400/35',
  },
  {
    page: 'geomagnetic-storms',
    href: ROUTES.geomagneticStorms,
    label: 'Geomagnetic Storm Forecast',
    icon: Gauge,
    accentClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
  },
  {
    page: 'aurora-map',
    href: ROUTES.auroraMap,
    label: 'Aurora Map',
    icon: Sparkles,
    accentClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35',
  },
];

export function SpaceWeatherDropdownMenu({
  activePage,
  onClearPendingClose,
}: SpaceWeatherDropdownMenuProps) {
  return (
    <div
      role="menu"
      aria-label="Space Weather live modules"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/15 bg-[#141414]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-5 grid grid-cols-12 gap-8 items-center">
        <div className="col-span-4 border-r border-white/12 pr-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#CCFF00]">
            <Activity className="w-3.5 h-3.5" />
            <span>Space Weather &amp; Aurora</span>
          </div>

          <a
            href={ROUTES.spaceWeather}
            role="menuitem"
            className={`flex items-center justify-between px-3.5 py-2.5 border text-sm font-medium transition-colors ${
              activePage === 'space-weather'
                ? 'border-[#CCFF00] bg-[#CCFF00]/12 text-white'
                : 'border-white/20 bg-white/[0.03] text-neutral-200 hover:border-[#CCFF00] hover:text-white'
            }`}
          >
            <span>All-in-One Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#CCFF00] shrink-0" />
          </a>
        </div>

        <div className="col-span-8 grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {SPACE_WEATHER_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.page;
            return (
              <a
                key={item.href}
                href={item.href}
                role="menuitem"
                aria-current={isActive ? 'page' : undefined}
                className={`group flex items-center justify-between gap-3 px-3.5 py-3 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                  isActive
                    ? 'border-b-[2.5px] border-white/20 border-b-[#CCFF00] bg-white/[0.06]'
                    : 'border-white/12 bg-white/[0.02] hover:border-[#CCFF00]/70 hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 border inline-flex items-center justify-center shrink-0 ${item.accentClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-sm font-medium text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                    {item.label}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#CCFF00] transition-colors shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface DiscoverDropdownMenuProps {
  activePage: ActivePage;
  onClearPendingClose: () => void;
}

const DISCOVER_MENU_ITEMS: {
  page: ActivePage;
  href: string;
  label: string;
  accentClass: string;
  activeBorderClass: string;
  iconKind: 'scale' | 'quiz' | 'myths' | 'origin' | 'bodies';
}[] = [
  {
    page: 'scale-of-space',
    href: ROUTES.scaleOfSpace,
    label: 'Scale of Space',
    accentClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
    activeBorderClass: 'border-cyan-400/65 bg-cyan-500/15',
    iconKind: 'scale',
  },
  {
    page: 'space-quiz',
    href: ROUTES.spaceQuiz,
    label: 'Space Knowledge Quiz',
    accentClass: 'text-pink-300 bg-[#D91A8C]/20 border-[#D91A8C]/45',
    activeBorderClass: 'border-[#D91A8C]/65 bg-[#D91A8C]/15',
    iconKind: 'quiz',
  },
  {
    page: 'space-myths',
    href: ROUTES.spaceMyths,
    label: 'Space Myth Buster',
    accentClass: 'text-amber-300 bg-amber-500/15 border-amber-400/35',
    activeBorderClass: 'border-amber-400/60 bg-amber-500/15',
    iconKind: 'myths',
  },
  {
    page: 'universe-origin',
    href: ROUTES.universeOrigin,
    label: 'Origin of the Universe',
    accentClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35',
    activeBorderClass: 'border-emerald-400/60 bg-emerald-500/15',
    iconKind: 'origin',
  },
  {
    page: 'celestial-bodies',
    href: ROUTES.celestialBodies,
    label: 'Celestial Bodies Guide',
    accentClass: 'text-sky-300 bg-sky-500/15 border-sky-400/35',
    activeBorderClass: 'border-sky-400/60 bg-sky-500/15',
    iconKind: 'bodies',
  },
];

export function DiscoverDropdownMenu({
  activePage,
  onClearPendingClose,
}: DiscoverDropdownMenuProps) {
  return (
    <div
      role="menu"
      aria-label="Discover interactive guides and quizzes"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/15 bg-[#141414]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-5 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#CCFF00]">
          <Compass className="w-3.5 h-3.5" />
          <span>Discover</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
          {DISCOVER_MENU_ITEMS.map((item) => {
            const isActive = activePage === item.page;
            return (
              <a
                key={item.href}
                href={item.href}
                role="menuitem"
                aria-current={isActive ? 'page' : undefined}
                className={`group flex items-center justify-between gap-2.5 px-3 py-3 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                  isActive
                    ? 'border-white/20 border-b-[2.5px] border-b-[#CCFF00] bg-white/[0.06]'
                    : 'border-white/12 bg-white/[0.02] hover:border-[#CCFF00]/70 hover:bg-white/[0.05]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 border inline-flex items-center justify-center shrink-0 ${item.accentClass}`}
                  >
                    {item.iconKind === 'scale' && <Maximize2 className="w-3.5 h-3.5" />}
                    {item.iconKind === 'quiz' && <Star className="w-3.5 h-3.5 fill-current" />}
                    {item.iconKind === 'myths' && <ShieldCheck className="w-3.5 h-3.5" />}
                    {item.iconKind === 'origin' && <UniverseOriginIcon className="w-3.5 h-3.5" />}
                    {item.iconKind === 'bodies' && <Orbit className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-sm font-medium text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                    {item.label}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#CCFF00] transition-colors shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
