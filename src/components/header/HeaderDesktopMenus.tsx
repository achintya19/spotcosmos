import { Activity, ArrowRight, Flame, Gauge, Sparkles } from 'lucide-react';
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
  const isAmberGroup = activeGroup.accent === 'amber';

  return (
    <div
      role="menu"
      aria-label="Browse space missions sub-topics"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/10 bg-[#080C16]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-8">
        <div className="col-span-4 border-r border-white/10 pr-6 space-y-1">
          <p className="text-xs font-medium text-slate-400 px-3 pb-2">Mission categories</p>
          {MISSION_DROPDOWN_GROUPS.map((group) => {
            const isSelected = group.id === activeGroup.id;
            const isAmber = group.accent === 'amber';
            return (
              <a
                key={group.id}
                href={group.viewAllHref}
                onMouseEnter={() => onHoverGroup(group.id)}
                onFocus={() => onHoverGroup(group.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isSelected
                    ? isAmber
                      ? 'bg-amber-400/15 text-amber-200'
                      : 'bg-white/[0.08] text-white'
                    : isAmber
                      ? 'text-amber-200/90 hover:text-amber-100 hover:bg-amber-400/10'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span>{group.label}</span>
                <ArrowRight
                  className={`w-3.5 h-3.5 transition-opacity ${
                    isSelected
                      ? isAmber
                        ? 'text-amber-300 opacity-100'
                        : 'text-emerald-400 opacity-100'
                      : 'opacity-30'
                  }`}
                />
              </a>
            );
          })}

          <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
            <a
              href={ROUTES.missions}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10 transition-colors"
            >
              <span>All Space Missions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <span>Upcoming Launch Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 border-b border-white/10">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {activeGroup.label}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">{activeGroup.description}</p>
              </div>
              <a
                href={activeGroup.viewAllHref}
                className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  isAmberGroup
                    ? 'text-amber-300 hover:text-amber-200'
                    : 'text-emerald-400 hover:text-emerald-300'
                }`}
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
                  className="group block p-3 rounded-lg hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-medium text-slate-100 transition-colors ${
                        isAmberGroup
                          ? 'group-hover:text-amber-300'
                          : 'group-hover:text-emerald-300'
                      }`}
                    >
                      {item.label}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 text-slate-500 shrink-0 ${
                        isAmberGroup
                          ? 'group-hover:text-amber-300'
                          : 'group-hover:text-emerald-400'
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{item.summary}</p>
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
  activeClass: string;
  idleClass: string;
}[] = [
  {
    page: 'sky-tonight',
    href: ROUTES.skyTonight,
    label: 'Stargazing & Sky Tonight',
    activeClass: 'bg-emerald-500/15 text-emerald-200',
    idleClass: 'text-emerald-300/95 hover:text-emerald-200 hover:bg-emerald-500/10',
  },
  {
    page: 'star-map',
    href: ROUTES.starMap,
    label: 'Interactive Star Map',
    activeClass: 'bg-sky-500/15 text-sky-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
  {
    page: 'iss-live',
    href: ROUTES.issLive,
    label: 'ISS Live Tracking',
    activeClass: 'bg-emerald-500/15 text-emerald-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
  {
    page: 'moon-phase',
    href: ROUTES.moonPhase,
    label: 'Moon Phase Live',
    activeClass: 'bg-amber-400/15 text-amber-200',
    idleClass: 'text-slate-300 hover:text-white hover:bg-white/[0.05]',
  },
];

export function TopicsDropdownMenu({
  activePage,
  hoveredCatId,
  onHoverCategory,
  onClearPendingClose,
}: TopicsDropdownMenuProps) {
  const activeCategoryData =
    NAV_CATEGORIES.find((c) => c.id === hoveredCatId) ?? NAV_CATEGORIES[0];

  return (
    <div
      role="menu"
      aria-label="Browse space topics"
      onMouseEnter={onClearPendingClose}
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/10 bg-[#080C16]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-8">
        <div className="col-span-4 border-r border-white/10 pr-6 space-y-1">
          <p className="text-xs font-medium text-slate-400 px-3 pb-2">Choose a subject</p>
          {NAV_CATEGORIES.map((category) => {
            const isSelected = category.id === activeCategoryData.id;
            return (
              <a
                key={category.id}
                href={ROUTES.category(category.id)}
                onMouseEnter={() => onHoverCategory(category.id)}
                onFocus={() => onHoverCategory(category.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isSelected
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span>{category.label}</span>
                <ArrowRight
                  className={`w-3.5 h-3.5 transition-opacity ${
                    isSelected ? 'text-emerald-400 opacity-100' : 'opacity-30'
                  }`}
                />
              </a>
            );
          })}

          <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
            <a
              href={ROUTES.universeOrigin}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activePage === 'universe-origin'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-emerald-300/95 hover:text-emerald-200 hover:bg-emerald-500/10'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <UniverseOriginIcon className="w-4 h-4 shrink-0" />
                <span>Origin of the Universe</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={ROUTES.celestialBodies}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activePage === 'celestial-bodies'
                  ? 'bg-sky-500/15 text-sky-300'
                  : 'text-sky-300/95 hover:text-sky-200 hover:bg-sky-500/10'
              }`}
            >
              <span>Celestial Bodies Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={ROUTES.spaceMyths}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activePage === 'space-myths'
                  ? 'bg-pink-500/20 text-pink-200'
                  : 'text-pink-300/95 hover:text-pink-200 hover:bg-pink-500/10'
              }`}
            >
              <span>Space Myth Buster</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
            <p className="text-[11px] font-medium text-slate-400 px-3 pb-1">
              Live Sky &amp; Orbital Pages
            </p>
            {LIVE_SKY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activePage === link.page ? link.activeClass : link.idleClass
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 border-b border-white/10">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {activeCategoryData.label}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeCategoryData.shortDescription}
                </p>
              </div>
              <a
                href={ROUTES.category(activeCategoryData.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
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
                  className="group block p-3 rounded-lg hover:bg-white/[0.05] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-100 group-hover:text-emerald-300 transition-colors">
                      {sub.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{sub.summary}</p>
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
  tag: string;
  summary: string;
  icon: typeof Flame;
  accentClass: string;
}[] = [
  {
    page: 'solar-flares',
    href: ROUTES.solarFlares,
    label: 'Solar Flare Alerts & X-Ray Monitor',
    tag: 'NOAA R-Scale · GOES Flux',
    summary:
      'Live R0–R5 radio blackout status, interactive 24H/3D/7D X-ray flux graph, and active sunspot probabilities.',
    icon: Flame,
    accentClass: 'text-amber-300 bg-amber-500/15 border-amber-400/35',
  },
  {
    page: 'geomagnetic-storms',
    href: ROUTES.geomagneticStorms,
    label: 'Geomagnetic Storm Forecast',
    tag: 'Kp-Index 0–9 · Solar Wind',
    summary:
      'Live planetary Kp radial gauge, DSCOVR wind speed & IMF Bz telemetry, 3-day storm chart, and grid/GPS impacts.',
    icon: Gauge,
    accentClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
  },
  {
    page: 'aurora-map',
    href: ROUTES.auroraMap,
    label: 'Aurora Map',
    tag: 'OVATION Oval · Visibility',
    summary:
      'Interactive Northern, Southern & Global auroral oval heatmap, day/night terminator, 90-min scrubber & city checker.',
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
      className="hidden md:block absolute left-0 right-0 top-full border-b border-white/10 bg-[#080C16]/98 shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-6 grid grid-cols-12 gap-8">
        <div className="col-span-4 border-r border-white/10 pr-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
              <Activity className="w-3.5 h-3.5" />
              <span>NOAA SWPC Telemetry</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-white">
              Space Weather &amp; Aurora Suite
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Open any specialized solar, geomagnetic, or aurora tracker on its own dedicated
              page, or inspect all feeds together in the unified command center.
            </p>
          </div>

          <a
            href={ROUTES.spaceWeather}
            role="menuitem"
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
              activePage === 'space-weather'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 hover:text-white'
            }`}
          >
            <span>All-in-One Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>

        <div className="col-span-8 grid grid-cols-1 lg:grid-cols-3 gap-3">
          {SPACE_WEATHER_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.page;
            return (
              <a
                key={item.href}
                href={item.href}
                role="menuitem"
                aria-current={isActive ? 'page' : undefined}
                className={`group flex flex-col justify-between p-4 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isActive
                    ? 'border-emerald-400/60 bg-emerald-500/15'
                    : 'border-white/10 bg-white/[0.025] hover:border-emerald-400/40 hover:bg-white/[0.05]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center shrink-0 ${item.accentClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-300 transition-colors shrink-0" />
                  </div>
                  <div>
                    <p className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400">
                      {item.tag}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-white group-hover:text-emerald-200 transition-colors leading-snug">
                      {item.label}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.summary}</p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
