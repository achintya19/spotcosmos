import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { CategoryId } from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { UniverseOriginIcon } from './UniverseOriginIcon';
import { SpaceFactIcon } from './SpaceFactIcon';
import { BrandLogo } from './BrandLogo';
import type { MissionDropdownGroupId } from './header/missionDropdownData';

const MissionsDropdownMenu = lazy(() =>
  import('./header/HeaderDesktopMenus').then((m) => ({ default: m.MissionsDropdownMenu }))
);
const TopicsDropdownMenu = lazy(() =>
  import('./header/HeaderDesktopMenus').then((m) => ({ default: m.TopicsDropdownMenu }))
);
const SpaceWeatherDropdownMenu = lazy(() =>
  import('./header/HeaderDesktopMenus').then((m) => ({
    default: m.SpaceWeatherDropdownMenu,
  }))
);
const DiscoverDropdownMenu = lazy(() =>
  import('./header/HeaderDesktopMenus').then((m) => ({
    default: m.DiscoverDropdownMenu,
  }))
);
const HeaderMobileDrawer = lazy(() =>
  import('./header/HeaderMobileDrawer').then((m) => ({ default: m.HeaderMobileDrawer }))
);

export type ActivePage =
  | 'home'
  | 'explore'
  | 'sky-tonight'
  | 'star-map'
  | 'iss-live'
  | 'moon-phase'
  | 'space-weather'
  | 'solar-flares'
  | 'geomagnetic-storms'
  | 'aurora-map'
  | 'solar-system-3d'
  | 'space-club'
  | 'universe-origin'
  | 'celestial-bodies'
  | 'space-myths'
  | 'space-quiz'
  | 'missions'
  | 'category'
  | 'chronicle'
  | 'topic'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

interface HeaderProps {
  activePage: ActivePage;
  activeCategory: CategoryId | 'all';
  onOpenSchedule: () => void;
  onOpenFact: () => void;
  hasUnseenFact: boolean;
}

type DesktopMenu = 'missions' | 'topics' | 'discover' | 'space-weather' | null;

export function Header({
  activePage,
  activeCategory,
  onOpenSchedule,
  onOpenFact,
  hasUnseenFact,
}: HeaderProps) {
  const [openMenu, setOpenMenu] = useState<DesktopMenu>(null);
  const [hoveredCatId, setHoveredCatId] = useState<CategoryId>(
    activeCategory !== 'all' ? activeCategory : 'solar-system'
  );
  const [hoveredMissionGroupId, setHoveredMissionGroupId] =
    useState<MissionDropdownGroupId>('indian-isro');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const clearPendingClose = useCallback(() => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  // Ensure any scheduled hover-close timer is cleared on unmount
  useEffect(() => clearPendingClose, [clearPendingClose]);

  const dismissMenus = useCallback(() => {
    clearPendingClose();
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [clearPendingClose]);

  useDismissibleLayer({
    enabled: openMenu !== null || mobileMenuOpen,
    onDismiss: dismissMenus,
    containerRef: headerRef,
  });

  const handleOpenMenu = (menu: Exclude<DesktopMenu, null>) => {
    clearPendingClose();
    setOpenMenu(menu);
  };

  const handleScheduleClose = () => {
    clearPendingClose();
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 180);
  };

  const closeDesktopMenus = () => {
    clearPendingClose();
    setOpenMenu(null);
  };

  const isTopicsActive =
    (activePage === 'category' && activeCategory !== 'missions') ||
    activePage === 'topic';

  const isDiscoverActive =
    activePage === 'space-quiz' ||
    activePage === 'space-myths' ||
    activePage === 'universe-origin' ||
    activePage === 'celestial-bodies';

  const isSpaceWeatherActive =
    activePage === 'space-weather' ||
    activePage === 'solar-flares' ||
    activePage === 'geomagnetic-storms' ||
    activePage === 'aurora-map';

  const missionsMenuOpen = openMenu === 'missions';
  const topicsMenuOpen = openMenu === 'topics';
  const discoverMenuOpen = openMenu === 'discover';
  const spaceWeatherMenuOpen = openMenu === 'space-weather';

  return (
    <header
      ref={headerRef}
      onMouseLeave={handleScheduleClose}
      className="sticky top-0 z-40 border-b border-white/[0.12] bg-[#070A12]/95 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Zone 1: Compact Professional SpotCosmos Brand Logo */}
        <a
          href={ROUTES.home}
          aria-label="SpotCosmos Home"
          className="group inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-[3px]"
        >
          <BrandLogo size="md" />
        </a>

        {/* Zone 2: Segmented Architectural Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-stretch h-full border-x border-white/[0.11] divide-x divide-white/[0.11]"
        >
          <a
            href={ROUTES.explore}
            onMouseEnter={closeDesktopMenus}
            aria-current={activePage === 'explore' ? 'page' : undefined}
            className={`relative h-full px-2.5 lg:px-3.5 xl:px-4 inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'explore'
                ? 'bg-[#324D7C]/35 text-white'
                : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
            }`}
          >
            <span>Explore</span>
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                activePage === 'explore' ? 'bg-[#7AA2E3] opacity-100' : 'opacity-0'
              }`}
            />
          </a>

          <div
            className="relative h-full flex items-stretch"
            onMouseEnter={() => handleOpenMenu('missions')}
          >
            <button
              type="button"
              aria-expanded={missionsMenuOpen}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((prev) => (prev === 'missions' ? null : 'missions'))}
              className={`relative h-full px-2.5 lg:px-3.5 xl:px-4 inline-flex items-center gap-1 font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.06] ${
                activePage === 'missions' || missionsMenuOpen
                  ? 'bg-[#324D7C]/35 text-white'
                  : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
              }`}
            >
              <span>Missions</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/70 transition-transform duration-150 ${
                  missionsMenuOpen ? 'rotate-180 text-white' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                  activePage === 'missions'
                    ? 'bg-[#7AA2E3] opacity-100'
                    : missionsMenuOpen
                      ? 'bg-[#7AA2E3]/70 opacity-100'
                      : 'opacity-0'
                }`}
              />
            </button>
          </div>

          <div
            className="relative h-full flex items-stretch"
            onMouseEnter={() => handleOpenMenu('topics')}
          >
            <button
              type="button"
              aria-expanded={topicsMenuOpen}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((prev) => (prev === 'topics' ? null : 'topics'))}
              className={`relative h-full px-2.5 lg:px-3.5 xl:px-4 inline-flex items-center gap-1 font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.06] ${
                isTopicsActive || topicsMenuOpen
                  ? 'bg-[#324D7C]/35 text-white'
                  : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
              }`}
            >
              <span>Topics</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-white/70 transition-transform duration-150 ${
                  topicsMenuOpen ? 'rotate-180 text-white' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                  isTopicsActive
                    ? 'bg-[#7AA2E3] opacity-100'
                    : topicsMenuOpen
                      ? 'bg-[#7AA2E3]/70 opacity-100'
                      : 'opacity-0'
                }`}
              />
            </button>
          </div>

          <div
            className="relative h-full flex items-stretch"
            onMouseEnter={() => handleOpenMenu('discover')}
          >
            <button
              type="button"
              aria-expanded={discoverMenuOpen}
              aria-haspopup="menu"
              onClick={() => setOpenMenu((prev) => (prev === 'discover' ? null : 'discover'))}
              className={`relative h-full px-2.5 lg:px-3.5 xl:px-4 inline-flex items-center gap-1 font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.06] ${
                isDiscoverActive || discoverMenuOpen
                  ? 'bg-[#324D7C]/35 text-white'
                  : 'text-sky-200/95 hover:text-white hover:bg-white/[0.045]'
              }`}
            >
              <span>Discover</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-sky-300/80 transition-transform duration-150 ${
                  discoverMenuOpen ? 'rotate-180 text-white' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                  isDiscoverActive
                    ? 'bg-sky-400 opacity-100'
                    : discoverMenuOpen
                      ? 'bg-sky-400/70 opacity-100'
                      : 'opacity-0'
                }`}
              />
            </button>
          </div>

          <a
            href={ROUTES.solarSystem3D}
            onMouseEnter={closeDesktopMenus}
            aria-current={activePage === 'solar-system-3d' ? 'page' : undefined}
            className={`relative h-full px-2 lg:px-3 xl:px-3.5 inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.13em] transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'solar-system-3d'
                ? 'bg-[#324D7C]/35 text-white'
                : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
            }`}
          >
            <span>3D Solar</span>
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                activePage === 'solar-system-3d' ? 'bg-[#7AA2E3] opacity-100' : 'opacity-0'
              }`}
            />
          </a>

          <div
            className="relative h-full flex items-stretch"
            onMouseEnter={() => handleOpenMenu('space-weather')}
          >
            <button
              type="button"
              aria-expanded={spaceWeatherMenuOpen}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'space-weather' ? null : 'space-weather'))
              }
              className={`relative h-full px-2 lg:px-3 xl:px-3.5 inline-flex items-center gap-1 font-display text-[11px] font-medium uppercase tracking-[0.13em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.06] ${
                isSpaceWeatherActive || spaceWeatherMenuOpen
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : 'text-emerald-300/90 hover:text-white hover:bg-white/[0.045]'
              }`}
            >
              <span className="xl:hidden">Weather</span>
              <span className="hidden xl:inline">Space Weather</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-emerald-300/80 transition-transform duration-150 ${
                  spaceWeatherMenuOpen ? 'rotate-180 text-white' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                  isSpaceWeatherActive
                    ? 'bg-emerald-400 opacity-100'
                    : spaceWeatherMenuOpen
                      ? 'bg-emerald-400/70 opacity-100'
                      : 'opacity-0'
                }`}
              />
            </button>
          </div>

          <a
            href={ROUTES.spaceClub}
            onMouseEnter={closeDesktopMenus}
            aria-current={activePage === 'space-club' ? 'page' : undefined}
            className={`relative h-full px-2 lg:px-3 xl:px-3.5 inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.13em] transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'space-club'
                ? 'bg-[#324D7C]/35 text-white'
                : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
            }`}
          >
            <span className="xl:hidden">Club</span>
            <span className="hidden xl:inline">Space Club</span>
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                activePage === 'space-club' ? 'bg-[#7AA2E3] opacity-100' : 'opacity-0'
              }`}
            />
          </a>

          <a
            href={ROUTES.timeline}
            onMouseEnter={closeDesktopMenus}
            aria-current={activePage === 'chronicle' ? 'page' : undefined}
            className={`relative h-full px-2 lg:px-3 xl:px-3.5 inline-flex items-center font-display text-[11px] font-medium uppercase tracking-[0.13em] transition-colors whitespace-nowrap shrink-0 ${
              activePage === 'chronicle'
                ? 'bg-[#324D7C]/35 text-white'
                : 'text-white/85 hover:text-white hover:bg-white/[0.045]'
            }`}
          >
            <span>Timeline</span>
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 bottom-0 h-[2px] transition-opacity ${
                activePage === 'chronicle' ? 'bg-[#7AA2E3] opacity-100' : 'opacity-0'
              }`}
            />
          </a>
        </nav>

        {/* Zone 3: Space Fact of the Day + Origin of Universe Icon + Primary Action + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              dismissMenus();
              onOpenFact();
            }}
            aria-label={
              hasUnseenFact
                ? 'Space Science Fact of the Day (new today)'
                : 'Space Science Fact of the Day'
            }
            title="Space Fact of the Day"
            className="group relative inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#6E92CC]/40 bg-[#324D7C]/20 text-sky-200 hover:border-[#7AA2E3] hover:bg-[#324D7C]/40 hover:text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7AA2E3]"
          >
            <SpaceFactIcon className="w-4 h-4 sm:w-5 sm:h-5 fact-icon-float" />
            {hasUnseenFact && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5"
              >
                <span className="absolute inline-flex h-full w-full rounded-full bg-sky-300 opacity-75 animate-ping motion-reduce:animate-none" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sky-300 ring-2 ring-[#070A12]" />
              </span>
            )}
            <span
              role="tooltip"
              className="pointer-events-none hidden sm:block absolute top-full right-0 mt-2 px-2.5 py-1 rounded-[2px] border border-white/15 bg-[#080C16]/96 font-display text-[10px] uppercase tracking-[0.14em] font-medium text-white whitespace-nowrap opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all shadow-lg"
            >
              Space Fact of the Day
            </span>
          </button>

          <a
            href={ROUTES.universeOrigin}
            aria-label="Origin of the Universe"
            aria-current={activePage === 'universe-origin' ? 'page' : undefined}
            title="Origin of the Universe"
            className={`hidden sm:inline-flex group relative items-center justify-center w-9 h-9 rounded-full border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7AA2E3] ${
              activePage === 'universe-origin'
                ? 'border-[#7AA2E3] bg-[#324D7C]/45 text-white'
                : 'border-white/20 bg-white/[0.04] text-slate-200 hover:border-[#7AA2E3]/80 hover:bg-[#324D7C]/30 hover:text-white'
            }`}
          >
            <UniverseOriginIcon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
            <span
              role="tooltip"
              className="pointer-events-none hidden sm:block absolute top-full right-0 mt-2 px-2.5 py-1 rounded-[2px] border border-white/15 bg-[#080C16]/96 font-display text-[10px] uppercase tracking-[0.14em] font-medium text-white whitespace-nowrap opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all shadow-lg"
            >
              Origin of the Universe
            </span>
          </a>

          <button
            type="button"
            onClick={() => {
              dismissMenus();
              onOpenSchedule();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 sm:px-4 py-2 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white bg-[#324D7C] hover:bg-[#3E5F96] border border-[#6E92CC]/45 rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7AA2E3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070A12]"
          >
            <span className="sm:hidden">Launches</span>
            <span className="hidden sm:inline">Launch Schedule</span>
            <span aria-hidden="true" className="text-[10px] leading-none opacity-85">
              ▸
            </span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-[2px] border border-white/15 text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {missionsMenuOpen && (
        <Suspense fallback={null}>
          <MissionsDropdownMenu
            hoveredGroupId={hoveredMissionGroupId}
            onHoverGroup={setHoveredMissionGroupId}
            onClearPendingClose={clearPendingClose}
            onOpenSchedule={() => {
              setOpenMenu(null);
              onOpenSchedule();
            }}
          />
        </Suspense>
      )}

      {topicsMenuOpen && (
        <Suspense fallback={null}>
          <TopicsDropdownMenu
            activePage={activePage}
            hoveredCatId={hoveredCatId}
            onHoverCategory={setHoveredCatId}
            onClearPendingClose={clearPendingClose}
          />
        </Suspense>
      )}

      {discoverMenuOpen && (
        <Suspense fallback={null}>
          <DiscoverDropdownMenu
            activePage={activePage}
            onClearPendingClose={clearPendingClose}
          />
        </Suspense>
      )}

      {spaceWeatherMenuOpen && (
        <Suspense fallback={null}>
          <SpaceWeatherDropdownMenu
            activePage={activePage}
            onClearPendingClose={clearPendingClose}
          />
        </Suspense>
      )}

      {mobileMenuOpen && (
        <Suspense fallback={null}>
          <HeaderMobileDrawer
            activePage={activePage}
            hasUnseenFact={hasUnseenFact}
            onOpenFact={() => {
              dismissMenus();
              onOpenFact();
            }}
          />
        </Suspense>
      )}
    </header>
  );
}
