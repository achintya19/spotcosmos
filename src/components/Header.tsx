import { useCallback, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import type { CategoryId } from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { BrandLogo } from './BrandLogo';
import { SpaceFactIcon } from './SpaceFactIcon';
import {
  DiscoverDropdownMenu,
  MissionsDropdownMenu,
  SpaceWeatherDropdownMenu,
  TopicsDropdownMenu,
} from './header/HeaderDesktopMenus';
import { HeaderMobileDrawer } from './header/HeaderMobileDrawer';
import type { MissionDropdownGroupId } from './header/missionDropdownData';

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
  | 'scale-of-space'
  | 'missions'
  | 'category'
  | 'chronicle'
  | 'topic'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

type DesktopMenuId = 'missions' | 'topics' | 'weather' | 'discover' | null;

interface HeaderProps {
  activePage: ActivePage;
  activeCategory: CategoryId | 'all';
  onOpenSchedule: () => void;
  onOpenFact: () => void;
  hasUnseenFact: boolean;
}

export function Header({
  activePage,
  activeCategory,
  onOpenSchedule,
  onOpenFact,
  hasUnseenFact,
}: HeaderProps) {
  const [openMenu, setOpenMenu] = useState<DesktopMenuId>(null);
  const [hoveredMissionGroup, setHoveredMissionGroup] =
    useState<MissionDropdownGroupId>('indian-isro');
  const [hoveredCatId, setHoveredCatId] = useState<CategoryId>(
    activeCategory !== 'all' && activeCategory !== 'missions' ? activeCategory : 'solar-system'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearPendingClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearPendingClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
      closeTimerRef.current = null;
    }, 140);
  }, [clearPendingClose]);

  const dismissMenus = useCallback(() => {
    clearPendingClose();
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [clearPendingClose]);

  useDismissibleLayer({
    enabled: mobileMenuOpen || openMenu !== null,
    onDismiss: dismissMenus,
    containerRef: headerRef,
  });

  const handleOpenMenu = (menu: Exclude<DesktopMenuId, null>) => {
    clearPendingClose();
    setOpenMenu(menu);
  };

  const isMissionsActive = activePage === 'missions' || activePage === 'chronicle';
  const isTopicsActive =
    activePage === 'category' ||
    activePage === 'topic' ||
    activePage === 'sky-tonight' ||
    activePage === 'star-map' ||
    activePage === 'iss-live' ||
    activePage === 'moon-phase';
  const isWeatherActive =
    activePage === 'space-weather' ||
    activePage === 'solar-flares' ||
    activePage === 'geomagnetic-storms' ||
    activePage === 'aurora-map';
  const isDiscoverActive =
    activePage === 'scale-of-space' ||
    activePage === 'space-quiz' ||
    activePage === 'space-myths' ||
    activePage === 'universe-origin' ||
    activePage === 'celestial-bodies';

  return (
    <header
      ref={headerRef}
      onMouseLeave={scheduleClose}
      className="sticky top-0 z-40 border-b border-white/12 bg-[#141414]/96 backdrop-blur-md text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Brand */}
        <a
          href={ROUTES.home}
          aria-label="SpotCosmos Home"
          className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
        >
          <BrandLogo size="md" />
        </a>

        {/* Image 2 Style Navigation Tabs: Unboxed White Labels + Electric Volt-Lime (#CCFF00) Active Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 h-full"
        >
          <button
            type="button"
            aria-expanded={openMenu === 'missions'}
            onMouseEnter={() => handleOpenMenu('missions')}
            onClick={() => setOpenMenu((prev) => (prev === 'missions' ? null : 'missions'))}
            className={`nav-tab-item h-full ${isMissionsActive ? 'is-active' : ''}`}
          >
            <span>Missions</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'missions'
                  ? 'rotate-180 text-[#CCFF00]'
                  : isMissionsActive
                    ? 'text-[#CCFF00]'
                    : 'text-neutral-400'
              }`}
            />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'topics'}
            onMouseEnter={() => handleOpenMenu('topics')}
            onClick={() => setOpenMenu((prev) => (prev === 'topics' ? null : 'topics'))}
            className={`nav-tab-item h-full ${isTopicsActive ? 'is-active' : ''}`}
          >
            <span>Topics</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'topics'
                  ? 'rotate-180 text-[#CCFF00]'
                  : isTopicsActive
                    ? 'text-[#CCFF00]'
                    : 'text-neutral-400'
              }`}
            />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'weather'}
            onMouseEnter={() => handleOpenMenu('weather')}
            onClick={() => setOpenMenu((prev) => (prev === 'weather' ? null : 'weather'))}
            className={`nav-tab-item h-full ${isWeatherActive ? 'is-active' : ''}`}
          >
            <span>Space Weather</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'weather'
                  ? 'rotate-180 text-[#CCFF00]'
                  : isWeatherActive
                    ? 'text-[#CCFF00]'
                    : 'text-neutral-400'
              }`}
            />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'discover'}
            onMouseEnter={() => handleOpenMenu('discover')}
            onClick={() => setOpenMenu((prev) => (prev === 'discover' ? null : 'discover'))}
            className={`nav-tab-item h-full ${isDiscoverActive ? 'is-active' : ''}`}
          >
            <span>Discover</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                openMenu === 'discover'
                  ? 'rotate-180 text-[#CCFF00]'
                  : isDiscoverActive
                    ? 'text-[#CCFF00]'
                    : 'text-neutral-400'
              }`}
            />
          </button>

          <a
            href={ROUTES.solarSystem3D}
            aria-current={activePage === 'solar-system-3d' ? 'page' : undefined}
            className="nav-tab-item h-full"
          >
            3D Solar
          </a>

          <a
            href={ROUTES.spaceClub}
            aria-current={activePage === 'space-club' ? 'page' : undefined}
            className="nav-tab-item h-full"
          >
            Space Club
          </a>
        </nav>

        {/* Right Utilities: Space Fact Trigger + Image 2 Asymmetric White/Volt-Lime Hamburger Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              dismissMenus();
              onOpenFact();
            }}
            aria-label="Open Space Fact of the Day"
            className={`group relative inline-flex items-center gap-2 min-h-[40px] px-3.5 border text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
              hasUnseenFact
                ? 'border-[#CCFF00] bg-[#CCFF00]/10 text-white hover:bg-[#CCFF00] hover:text-[#111111]'
                : 'border-white/25 bg-transparent text-white hover:border-[#CCFF00] hover:text-[#CCFF00]'
            }`}
          >
            <SpaceFactIcon className="w-4 h-4 text-[#CCFF00] group-hover:text-current fact-icon-float shrink-0" />
            <span className="hidden sm:inline">Space Fact</span>
          </button>

          {/* Signature Image 2 Asymmetric 3-Bar White & Volt-Lime Menu Icon */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-white hover:text-[#CCFF00] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#CCFF00]" />
            ) : (
              <span aria-hidden="true" className="w-6 flex flex-col gap-[5px]">
                <span className="block w-full h-[2.5px] bg-white" />
                <span className="block w-3.5 ml-auto h-[2.5px] bg-[#CCFF00]" />
                <span className="block w-full h-[2.5px] bg-white" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Dropdown Panels */}
      {openMenu === 'missions' && (
        <MissionsDropdownMenu
          hoveredGroupId={hoveredMissionGroup}
          onHoverGroup={setHoveredMissionGroup}
          onClearPendingClose={clearPendingClose}
          onOpenSchedule={() => {
            dismissMenus();
            onOpenSchedule();
          }}
        />
      )}

      {openMenu === 'topics' && (
        <TopicsDropdownMenu
          activePage={activePage}
          hoveredCatId={hoveredCatId}
          onHoverCategory={setHoveredCatId}
          onClearPendingClose={clearPendingClose}
        />
      )}

      {openMenu === 'weather' && (
        <SpaceWeatherDropdownMenu
          activePage={activePage}
          onClearPendingClose={clearPendingClose}
        />
      )}

      {openMenu === 'discover' && (
        <DiscoverDropdownMenu
          activePage={activePage}
          onClearPendingClose={clearPendingClose}
        />
      )}

      {mobileMenuOpen && (
        <HeaderMobileDrawer
          activePage={activePage}
          onClose={dismissMenus}
          onOpenFact={() => {
            dismissMenus();
            onOpenFact();
          }}
          onOpenSchedule={() => {
            dismissMenus();
            onOpenSchedule();
          }}
        />
      )}
    </header>
  );
}
