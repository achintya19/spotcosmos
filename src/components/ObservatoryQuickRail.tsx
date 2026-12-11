import { Activity, Compass, Globe, Moon, Orbit, Sparkles, Telescope, type LucideIcon } from 'lucide-react';
import { ROUTES } from '../lib/routes';

export type ObservatoryRouteKind =
  | 'explore'
  | 'sky-tonight'
  | 'star-map'
  | 'iss-live'
  | 'moon-phase';

export type InteractiveLabTab = 'planets' | 'kids';

interface ObservatoryRailLink {
  id: ObservatoryRouteKind;
  shortLabel: string;
  mobileLabel: string;
  fullLabel: string;
  hint: string;
  href: string;
  icon: LucideIcon;
}

const OBSERVATORY_PAGE_LINKS: ObservatoryRailLink[] = [
  {
    id: 'sky-tonight',
    shortLabel: 'Sky Tonight',
    mobileLabel: 'Sky',
    fullLabel: 'Stargazing & Sky Tonight',
    hint: 'Dynamic location & date/time scrubber',
    href: ROUTES.skyTonight,
    icon: Telescope,
  },
  {
    id: 'star-map',
    shortLabel: 'Star Map',
    mobileLabel: 'Stars',
    fullLabel: 'Interactive Star Map',
    hint: 'Open full-page sky dome',
    href: ROUTES.starMap,
    icon: Compass,
  },
  {
    id: 'iss-live',
    shortLabel: 'ISS Live',
    mobileLabel: 'ISS',
    fullLabel: 'ISS Live Tracking',
    hint: 'Open live orbital tracker page',
    href: ROUTES.issLive,
    icon: Globe,
  },
  {
    id: 'moon-phase',
    shortLabel: 'Moon Live',
    mobileLabel: 'Moon',
    fullLabel: 'Moon Phase Live',
    hint: 'Open live lunar phase page',
    href: ROUTES.moonPhase,
    icon: Moon,
  },
];

interface ObservatoryQuickRailProps {
  currentRouteKind: ObservatoryRouteKind;
  activeLabTab: InteractiveLabTab;
  onSelectLabTab: (tab: InteractiveLabTab) => void;
}

/**
 * Responsive observatory navigation styled after Image 2:
 * Matte charcoal vertical rail with crisp hairline dividers and electric volt-lime (#CCFF00) active indicator.
 */
export function ObservatoryQuickRail({
  currentRouteKind,
  activeLabTab,
  onSelectLabTab,
}: ObservatoryQuickRailProps) {
  const isExplore = currentRouteKind === 'explore';

  const scrollToLab = (tab: InteractiveLabTab) => {
    onSelectLabTab(tab);
    document.getElementById('interactive-lab')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <>
      {/* Desktop: Slim Matte Charcoal Vertical Left Rail with Volt-Lime Active Bar */}
      <aside
        aria-label="Live Sky & Interactive Space Lab quick rail"
        className="hidden md:block fixed left-2.5 lg:left-3 top-1/2 -translate-y-1/2 z-30 w-[68px] lg:w-[72px] max-h-[calc(100vh-5.5rem)]"
      >
        <nav
          aria-label="Live observatory pages and space tools"
          className="flex flex-col divide-y divide-white/10 border border-white/15 bg-[#141414]/96 backdrop-blur-md shadow-2xl"
        >
          {OBSERVATORY_PAGE_LINKS.map((item) => {
            const Icon = item.icon;
            const active = currentRouteKind === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                aria-label={item.fullLabel}
                title={item.fullLabel}
                className={`group relative w-full py-2.5 px-1 transition-colors duration-150 flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                  active
                    ? 'text-white bg-white/[0.06]'
                    : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-[#CCFF00]"
                  />
                )}
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#CCFF00]' : ''}`} />
                <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
                  {item.shortLabel}
                </span>

                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
                >
                  <span className="block text-xs font-semibold text-white">{item.fullLabel}</span>
                  <span className="block text-[10px] text-neutral-400">{item.hint}</span>
                </span>
              </a>
            );
          })}

          <a
            href={ROUTES.spaceWeather}
            aria-label="Space Weather & Aurora Tracker"
            title="Space Weather & Aurora Tracker"
            className="group relative w-full py-2.5 px-1 text-neutral-300 hover:text-[#CCFF00] hover:bg-white/[0.04] transition-colors duration-150 flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
              Aurora
            </span>
            <span
              role="tooltip"
              className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
            >
              <span className="block text-xs font-semibold text-white">Space Weather &amp; Aurora</span>
              <span className="block text-[10px] text-neutral-400">Live flares, Kp storms &amp; oval</span>
            </span>
          </a>

          {isExplore ? (
            <button
              type="button"
              aria-pressed={activeLabTab === 'planets'}
              aria-label="Planet Guide"
              title="Planet Guide"
              onClick={() => scrollToLab('planets')}
              className={`group relative w-full py-2.5 px-1 transition-colors duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                activeLabTab === 'planets'
                  ? 'text-white bg-white/[0.06]'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {activeLabTab === 'planets' && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-[#CCFF00]"
                />
              )}
              <Orbit
                className={`w-4 h-4 shrink-0 ${activeLabTab === 'planets' ? 'text-[#CCFF00]' : ''}`}
              />
              <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
                Planets
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
              >
                <span className="block text-xs font-semibold text-white">Planet Guide</span>
                <span className="block text-[10px] text-neutral-400">Compare all 8 planets</span>
              </span>
            </button>
          ) : (
            <a
              href={`${ROUTES.explore}#interactive-lab`}
              aria-label="Planet Guide"
              title="Planet Guide"
              className="group relative w-full py-2.5 px-1 text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors duration-150 flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
            >
              <Orbit className="w-4 h-4 shrink-0" />
              <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
                Planets
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
              >
                <span className="block text-xs font-semibold text-white">Planet Guide</span>
                <span className="block text-[10px] text-neutral-400">Compare all 8 planets</span>
              </span>
            </a>
          )}

          {isExplore ? (
            <button
              type="button"
              aria-pressed={activeLabTab === 'kids'}
              aria-label="Kids Space Club"
              title="Kids Space Club"
              onClick={() => scrollToLab('kids')}
              className={`group relative w-full py-2.5 px-1 transition-colors duration-150 flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                activeLabTab === 'kids'
                  ? 'text-white bg-white/[0.06]'
                  : 'text-neutral-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {activeLabTab === 'kids' && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] bg-[#CCFF00]"
                />
              )}
              <Sparkles
                className={`w-4 h-4 shrink-0 ${activeLabTab === 'kids' ? 'text-[#CCFF00]' : ''}`}
              />
              <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
                Space Club
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
              >
                <span className="block text-xs font-semibold text-white">Kids Space Club</span>
                <span className="block text-[10px] text-neutral-400">Cartoon comics &amp; quiz</span>
              </span>
            </button>
          ) : (
            <a
              href={ROUTES.spaceClub}
              aria-label="Kids Space Club"
              title="Kids Space Club"
              className="group relative w-full py-2.5 px-1 text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors duration-150 flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-[9.5px] font-semibold leading-tight text-center tracking-tight">
                Space Club
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 border border-white/20 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200 shadow-xl"
              >
                <span className="block text-xs font-semibold text-white">Kids Space Club</span>
                <span className="block text-[10px] text-neutral-400">Cartoon comics &amp; quiz</span>
              </span>
            </a>
          )}
        </nav>
      </aside>

      {/* Mobile (< md): Clean Matte Charcoal Tab Bar with Electric Volt-Lime Active Underline */}
      <nav
        aria-label="Mobile live observatory quick bar"
        className="md:hidden border-b border-white/12 bg-[#141414]/96 px-2"
      >
        <div className="grid grid-cols-5">
          {OBSERVATORY_PAGE_LINKS.map((item) => {
            const Icon = item.icon;
            const active = currentRouteKind === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[46px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-white font-semibold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#CCFF00]' : ''}`} />
                <span className="text-[10.5px] font-medium leading-tight tracking-tight truncate">
                  {item.mobileLabel}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-[2.5px] bg-[#CCFF00]"
                  />
                )}
              </a>
            );
          })}

          {isExplore ? (
            <button
              type="button"
              onClick={() => scrollToLab('planets')}
              className="relative min-h-[46px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <Orbit className="w-4 h-4 shrink-0" />
              <span className="text-[10.5px] font-medium leading-tight tracking-tight truncate">
                Planets
              </span>
            </button>
          ) : (
            <a
              href={`${ROUTES.explore}#interactive-lab`}
              className="relative min-h-[46px] py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 text-neutral-400 hover:text-white transition-colors"
            >
              <Orbit className="w-4 h-4 shrink-0" />
              <span className="text-[10.5px] font-medium leading-tight tracking-tight truncate">
                Planets
              </span>
            </a>
          )}
        </div>
      </nav>
    </>
  );
}
