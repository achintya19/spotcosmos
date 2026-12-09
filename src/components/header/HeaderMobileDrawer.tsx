import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { NAV_CATEGORIES, type CategoryId } from '../../data/spaceData';
import { ROUTES } from '../../lib/routes';
import { UniverseOriginIcon } from '../UniverseOriginIcon';
import { SpaceFactIcon } from '../SpaceFactIcon';
import type { ActivePage } from '../Header';
import {
  MOBILE_GLOBAL_MISSION_LINKS,
  MOBILE_ISRO_LINKS,
} from './missionDropdownData';

interface HeaderMobileDrawerProps {
  activePage: ActivePage;
  hasUnseenFact: boolean;
  onOpenFact: () => void;
}

const MOBILE_OBSERVATORY_LINKS: {
  page: ActivePage;
  href: string;
  label: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    page: 'sky-tonight',
    href: ROUTES.skyTonight,
    label: 'Sky Tonight',
    activeClass: 'border-[#7AA2E3]/70 bg-[#324D7C]/40 text-white',
    idleClass: 'border-white/10 bg-white/[0.025] text-white/80 hover:text-white',
  },
  {
    page: 'star-map',
    href: ROUTES.starMap,
    label: 'Star Map',
    activeClass: 'border-[#7AA2E3]/70 bg-[#324D7C]/40 text-white',
    idleClass: 'border-white/10 bg-white/[0.025] text-white/80 hover:text-white',
  },
  {
    page: 'iss-live',
    href: ROUTES.issLive,
    label: 'ISS Live',
    activeClass: 'border-[#7AA2E3]/70 bg-[#324D7C]/40 text-white',
    idleClass: 'border-white/10 bg-white/[0.025] text-white/80 hover:text-white',
  },
  {
    page: 'moon-phase',
    href: ROUTES.moonPhase,
    label: 'Moon Live',
    activeClass: 'border-[#7AA2E3]/70 bg-[#324D7C]/40 text-white',
    idleClass: 'border-white/10 bg-white/[0.025] text-white/80 hover:text-white',
  },
];

export function HeaderMobileDrawer({
  activePage,
  hasUnseenFact,
  onOpenFact,
}: HeaderMobileDrawerProps) {
  const [missionsExpanded, setMissionsExpanded] = useState(false);
  const isSpaceWeatherActive =
    activePage === 'space-weather' ||
    activePage === 'solar-flares' ||
    activePage === 'geomagnetic-storms' ||
    activePage === 'aurora-map';
  const isDiscoverActive =
    activePage === 'space-quiz' ||
    activePage === 'space-myths' ||
    activePage === 'universe-origin' ||
    activePage === 'celestial-bodies';
  const [spaceWeatherExpanded, setSpaceWeatherExpanded] = useState(isSpaceWeatherActive);
  const [discoverExpanded, setDiscoverExpanded] = useState(isDiscoverActive);
  const [expandedCat, setExpandedCat] = useState<CategoryId | null>(null);

  return (
    <div className="md:hidden border-t border-white/[0.12] bg-[#070A12]/98 max-h-[82vh] overflow-y-auto">
      <div className="px-4 py-4 space-y-2.5">
        <button
          type="button"
          onClick={onOpenFact}
          className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 rounded-[2px] font-display text-xs font-medium uppercase tracking-[0.14em] border border-[#6E92CC]/45 bg-[#324D7C]/25 text-white hover:bg-[#324D7C]/40 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5">
            <span className="relative inline-flex items-center justify-center">
              <SpaceFactIcon className="w-4 h-4 text-sky-200 shrink-0" />
              {hasUnseenFact && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 flex h-2 w-2"
                >
                  <span className="absolute inline-flex h-full w-full rounded-full bg-sky-300 opacity-75 animate-ping motion-reduce:animate-none" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-300" />
                </span>
              )}
            </span>
            <span>Space Fact of the Day</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-sky-200">
            {hasUnseenFact && <span className="font-semibold text-white">New</span>}
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </span>
        </button>

        <a
          href={ROUTES.explore}
          className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 rounded-[2px] font-display text-xs font-medium uppercase tracking-[0.14em] border transition-colors ${
            activePage === 'explore'
              ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
              : 'border-white/10 bg-white/[0.025] text-white/85 hover:text-white'
          }`}
        >
          <span>Explore Hub</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </a>

        <div
          className={`rounded-[2px] border transition-colors ${
            activePage === 'missions'
              ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35'
              : 'border-white/10 bg-white/[0.025]'
          }`}
        >
          <button
            type="button"
            aria-expanded={missionsExpanded}
            onClick={() => setMissionsExpanded((prev) => !prev)}
            className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 font-display text-xs font-medium uppercase tracking-[0.14em] cursor-pointer ${
              activePage === 'missions' ? 'text-white' : 'text-white/85 hover:text-white'
            }`}
          >
            <span>Space Missions</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                missionsExpanded ? 'rotate-180 text-[#7AA2E3]' : ''
              }`}
            />
          </button>

          {missionsExpanded && (
            <div className="px-2.5 pb-3 pt-1.5 border-t border-white/10 space-y-3">
              <a
                href={ROUTES.missions}
                className="flex items-center justify-between min-h-[40px] py-2 px-3 rounded-md text-xs font-semibold text-emerald-300 bg-emerald-500/10"
              >
                <span>All Space Missions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <div className="space-y-1.5">
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
                  Indian Missions (ISRO)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {MOBILE_ISRO_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className={`min-h-[40px] flex items-center py-2 px-2.5 text-xs rounded-md ${
                        link.highlighted
                          ? 'text-amber-200 hover:text-white bg-amber-500/[0.08]'
                          : 'text-slate-200 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  International &amp; Destinations
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {MOBILE_GLOBAL_MISSION_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className={`min-h-[40px] flex items-center py-2 px-2.5 text-xs hover:text-white rounded-md hover:bg-white/5 ${
                        link.accent ?? 'text-slate-200'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {MOBILE_OBSERVATORY_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`min-h-[44px] flex items-center justify-center py-2.5 px-2.5 rounded-[2px] font-display text-[11px] font-medium uppercase tracking-[0.13em] border text-center transition-colors ${
                activePage === link.page ? link.activeClass : link.idleClass
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div
          className={`rounded-[2px] border transition-colors ${
            isSpaceWeatherActive
              ? 'border-emerald-400/70 bg-emerald-500/15'
              : 'border-emerald-500/35 bg-emerald-500/[0.06]'
          }`}
        >
          <button
            type="button"
            aria-expanded={spaceWeatherExpanded}
            onClick={() => setSpaceWeatherExpanded((prev) => !prev)}
            className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 font-display text-xs font-medium uppercase tracking-[0.14em] text-emerald-200 hover:text-white cursor-pointer"
          >
            <span>Space Weather</span>
            <ChevronDown
              className={`w-4 h-4 text-emerald-300/80 transition-transform ${
                spaceWeatherExpanded ? 'rotate-180 text-emerald-200' : ''
              }`}
            />
          </button>

          {spaceWeatherExpanded && (
            <div className="px-2.5 pb-3 pt-1.5 border-t border-emerald-500/20 space-y-1.5">
              <a
                href={ROUTES.solarFlares}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'solar-flares'
                    ? 'bg-amber-500/20 text-amber-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Solar Flare Alerts &amp; X-Ray Monitor</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.geomagneticStorms}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'geomagnetic-storms'
                    ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Geomagnetic Storm Forecast (Kp)</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.auroraMap}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'aurora-map'
                    ? 'bg-emerald-500/20 text-emerald-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Aurora Map (Northern &amp; Southern Lights)</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.spaceWeather}
                className={`flex items-center justify-between min-h-[40px] py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                  activePage === 'space-weather'
                    ? 'bg-emerald-500/25 text-emerald-100'
                    : 'text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20'
                }`}
              >
                <span>All-in-One Space Weather Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          )}
        </div>

        <a
          href={ROUTES.solarSystem3D}
          className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 rounded-[2px] font-display text-xs font-medium uppercase tracking-[0.14em] border transition-colors ${
            activePage === 'solar-system-3d'
              ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
              : 'border-white/10 bg-white/[0.025] text-white/85 hover:text-white'
          }`}
        >
          <span>3D Solar System</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </a>

        <div
          className={`rounded-[2px] border transition-colors ${
            isDiscoverActive
              ? 'border-sky-400/70 bg-sky-500/15'
              : 'border-sky-400/35 bg-sky-500/[0.06]'
          }`}
        >
          <button
            type="button"
            aria-expanded={discoverExpanded}
            onClick={() => setDiscoverExpanded((prev) => !prev)}
            className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 font-display text-xs font-medium uppercase tracking-[0.14em] text-sky-200 hover:text-white cursor-pointer"
          >
            <span>Discover</span>
            <ChevronDown
              className={`w-4 h-4 text-sky-300/80 transition-transform ${
                discoverExpanded ? 'rotate-180 text-sky-200' : ''
              }`}
            />
          </button>

          {discoverExpanded && (
            <div className="px-2.5 pb-3 pt-1.5 border-t border-sky-400/20 space-y-1.5">
              <a
                href={ROUTES.spaceQuiz}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'space-quiz'
                    ? 'bg-[#D91A8C]/25 text-white font-semibold'
                    : 'text-pink-200 hover:text-white hover:bg-[#D91A8C]/15'
                }`}
              >
                <span>Space Knowledge Quiz</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.spaceMyths}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'space-myths'
                    ? 'bg-amber-500/20 text-amber-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Space Myth Buster</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.universeOrigin}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'universe-origin'
                    ? 'bg-emerald-500/20 text-emerald-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <UniverseOriginIcon className="w-4 h-4 shrink-0" />
                  <span>Origin of the Universe</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={ROUTES.celestialBodies}
                className={`flex items-center justify-between min-h-[42px] py-2 px-3 rounded-md text-xs font-medium transition-colors ${
                  activePage === 'celestial-bodies'
                    ? 'bg-sky-500/20 text-sky-200 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>Celestial Bodies Guide</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          )}
        </div>

        <a
          href={ROUTES.spaceClub}
          className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 rounded-[2px] font-display text-xs font-medium uppercase tracking-[0.14em] border transition-colors ${
            activePage === 'space-club'
              ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
              : 'border-white/10 bg-white/[0.025] text-white/85 hover:text-white'
          }`}
        >
          <span>Junior Space Club</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </a>

        <a
          href={ROUTES.timeline}
          className={`w-full min-h-[44px] flex items-center justify-between py-2.5 px-3.5 rounded-[2px] font-display text-xs font-medium uppercase tracking-[0.14em] border transition-colors ${
            activePage === 'chronicle'
              ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
              : 'border-white/10 bg-white/[0.025] text-white/85 hover:text-white'
          }`}
        >
          <span>Space Timeline</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </a>

        <div className="pt-3 border-t border-white/10">
          <p className="text-xs font-medium text-slate-400 px-1 pb-2">Browse Topics</p>
          {NAV_CATEGORIES.map((category) => {
            const expanded = expandedCat === category.id;
            return (
              <div key={category.id} className="border-b border-white/10 last:border-b-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedCat(expanded ? null : category.id)}
                  className="w-full min-h-[44px] flex items-center justify-between py-2.5 px-1 text-left text-sm font-medium text-white cursor-pointer"
                >
                  <span>{category.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      expanded ? 'rotate-180 text-emerald-400' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="pl-2 pb-2.5 space-y-1">
                    {category.subTopics.map((sub) => (
                      <a
                        key={sub.id}
                        href={ROUTES.topic(sub.id)}
                        className="flex items-center min-h-[40px] py-2 px-3 text-xs text-slate-300 hover:text-white rounded-md hover:bg-white/5"
                      >
                        {sub.label}
                      </a>
                    ))}
                    <a
                      href={ROUTES.category(category.id)}
                      className="inline-flex items-center gap-1 min-h-[40px] px-3 py-2 text-xs font-medium text-emerald-400"
                    >
                      <span>All {category.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
          <a
            href={ROUTES.about}
            className={`min-h-[44px] flex items-center justify-center py-2.5 px-2.5 rounded-[2px] font-display text-[11px] font-medium uppercase tracking-[0.13em] border text-center transition-colors ${
              activePage === 'about'
                ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
                : 'border-white/10 bg-white/[0.02] text-white/80 hover:text-white'
            }`}
          >
            About Us
          </a>
          <a
            href={ROUTES.contact}
            className={`min-h-[44px] flex items-center justify-center py-2.5 px-2.5 rounded-[2px] font-display text-[11px] font-medium uppercase tracking-[0.13em] border text-center transition-colors ${
              activePage === 'contact'
                ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
                : 'border-white/10 bg-white/[0.02] text-white/80 hover:text-white'
            }`}
          >
            Contact
          </a>
          <a
            href={ROUTES.privacy}
            className={`min-h-[44px] flex items-center justify-center py-2.5 px-2.5 rounded-[2px] font-display text-[11px] font-medium uppercase tracking-[0.13em] border text-center transition-colors ${
              activePage === 'privacy'
                ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
                : 'border-white/10 bg-white/[0.02] text-white/80 hover:text-white'
            }`}
          >
            Privacy Policy
          </a>
          <a
            href={ROUTES.terms}
            className={`min-h-[44px] flex items-center justify-center py-2.5 px-2.5 rounded-[2px] font-display text-[11px] font-medium uppercase tracking-[0.13em] border text-center transition-colors ${
              activePage === 'terms'
                ? 'border-[#7AA2E3]/70 bg-[#324D7C]/35 text-white'
                : 'border-white/10 bg-white/[0.02] text-white/80 hover:text-white'
            }`}
          >
            Terms
          </a>
        </div>
      </div>
    </div>
  );
}
