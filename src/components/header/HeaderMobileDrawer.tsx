import { Calendar, Sparkles } from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import type { ActivePage } from '../Header';

interface HeaderMobileDrawerProps {
  activePage: ActivePage;
  onClose: () => void;
  onOpenFact: () => void;
  onOpenSchedule: () => void;
}

const MOBILE_SECTIONS: {
  title: string;
  links: { label: string; summary?: string; href: string; page?: ActivePage }[];
}[] = [
  {
    title: 'Missions & Topics',
    links: [
      {
        label: 'Space Missions Archive',
        summary: 'ISRO, NASA, ESA, JAXA, and CNSA missions across Moon, Mars, and deep space.',
        href: ROUTES.missions,
        page: 'missions',
      },
      {
        label: 'Solar System',
        summary: 'Rocky planets, ringed giants, ocean moons, Pluto, and asteroids.',
        href: ROUTES.category('solar-system'),
      },
      {
        label: 'Deep Universe',
        summary: 'Black holes, star-forming nebulae, exoplanets, and dark matter.',
        href: ROUTES.category('deep-universe'),
      },
      {
        label: 'Observatories',
        summary: 'Webb, Hubble, Gaia, Chandra X-ray, and global radio arrays.',
        href: ROUTES.category('observatories'),
      },
      {
        label: 'Human Spaceflight',
        summary: 'Space stations, Lunar Gateway, spacesuits, and reusable mega-rockets.',
        href: ROUTES.category('human-spaceflight'),
      },
    ],
  },
  {
    title: 'Live Sky & Space Weather',
    links: [
      {
        label: 'Sky Tonight',
        summary: 'Tonight’s visible planets, darkness hours, and stargazing guide.',
        href: ROUTES.skyTonight,
        page: 'sky-tonight',
      },
      {
        label: 'Interactive Star Map',
        summary: 'Explore constellations, bright stars, and deep-sky targets live.',
        href: ROUTES.starMap,
        page: 'star-map',
      },
      {
        label: 'ISS Live Tracking',
        summary: 'Real-time orbit and location of the International Space Station.',
        href: ROUTES.issLive,
        page: 'iss-live',
      },
      {
        label: 'Moon Phase Live',
        summary: 'Live lunar illumination, age, and Earth–Moon distance.',
        href: ROUTES.moonPhase,
        page: 'moon-phase',
      },
      {
        label: 'Space Weather & Aurora',
        summary: 'Solar flare alerts, geomagnetic storm forecasts, and aurora maps.',
        href: ROUTES.spaceWeather,
        page: 'space-weather',
      },
    ],
  },
  {
    title: 'Interactive & Field Guides',
    links: [
      { label: 'Home', href: ROUTES.home, page: 'home' },
      { label: 'Scale of Space', href: ROUTES.scaleOfSpace, page: 'scale-of-space' },
      { label: '3D Solar System', href: ROUTES.solarSystem3D, page: 'solar-system-3d' },
      { label: 'Space Knowledge Quiz', href: ROUTES.spaceQuiz, page: 'space-quiz' },
      { label: 'Origin of the Universe', href: ROUTES.universeOrigin, page: 'universe-origin' },
      { label: 'Celestial Bodies Guide', href: ROUTES.celestialBodies, page: 'celestial-bodies' },
      { label: 'Space Myth Buster', href: ROUTES.spaceMyths, page: 'space-myths' },
      { label: 'Human Spaceflight Timeline', href: ROUTES.timeline, page: 'chronicle' },
      { label: 'Junior Space Club', href: ROUTES.spaceClub, page: 'space-club' },
    ],
  },
];

export function HeaderMobileDrawer({
  activePage,
  onClose,
  onOpenFact,
  onOpenSchedule,
}: HeaderMobileDrawerProps) {
  const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <div className="md:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-white/12 bg-[#141414]/98 text-white">
      <div className="px-5 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5">
        {MOBILE_SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-400 mb-2">
              {section.title}
            </div>
            <nav aria-label={section.title} className="grid grid-cols-1 divide-y divide-white/10">
              {section.links.map((link) => {
                const active = link.page
                  ? activePage === link.page
                  : currentPathname === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`block min-h-[44px] py-2.5 transition-colors ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-neutral-200 hover:text-white'
                    }`}
                  >
                    <span
                      className={`inline-block text-sm ${
                        active
                          ? 'pb-0.5 border-b-[2.5px] border-[#CCFF00]'
                          : ''
                      }`}
                    >
                      {link.label}
                    </span>
                    {link.summary && (
                      <p className="text-xs font-normal text-neutral-400 leading-relaxed mt-0.5">
                        {link.summary}
                      </p>
                    )}
                  </a>
                );
              })}
            </nav>
          </div>
        ))}

        <div className="pt-3 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenFact}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 bg-[#CCFF00] text-[#111111] text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Space Fact of the Day</span>
          </button>
          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 border border-white/30 text-white hover:border-[#CCFF00] text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#CCFF00]" />
            <span>Launch Schedule</span>
          </button>
        </div>
      </div>
    </div>
  );
}
