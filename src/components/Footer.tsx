import { ROUTES } from '../lib/routes';
import { BrandLogo } from './BrandLogo';

const FOOTER_COLUMNS: {
  title: string;
  links: { label: string; href: string }[];
}[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Explore Atlas', href: ROUTES.explore },
      { label: 'Scale of Space', href: ROUTES.scaleOfSpace },
      { label: '3D Solar System', href: ROUTES.solarSystem3D },
      { label: 'Celestial Bodies', href: ROUTES.celestialBodies },
      { label: 'Origin of the Universe', href: ROUTES.universeOrigin },
    ],
  },
  {
    title: 'Live Sky & Weather',
    links: [
      { label: 'Sky Tonight', href: ROUTES.skyTonight },
      { label: 'Interactive Star Map', href: ROUTES.starMap },
      { label: 'ISS Live Tracking', href: ROUTES.issLive },
      { label: 'Moon Phase Live', href: ROUTES.moonPhase },
      { label: 'Space Weather & Aurora', href: ROUTES.spaceWeather },
    ],
  },
  {
    title: 'Missions & Fun',
    links: [
      { label: 'Space Missions Archive', href: ROUTES.missions },
      { label: 'Human Spaceflight Timeline', href: ROUTES.timeline },
      { label: 'Space Myth Buster', href: ROUTES.spaceMyths },
      { label: 'Space Knowledge Quiz', href: ROUTES.spaceQuiz },
      { label: 'Junior Space Club', href: ROUTES.spaceClub },
    ],
  },
  {
    title: 'SpotCosmos',
    links: [
      { label: 'About SpotCosmos', href: ROUTES.about },
      { label: 'Contact & Feedback', href: ROUTES.contact },
      { label: 'Privacy Policy', href: ROUTES.privacy },
      { label: 'Terms & Conditions', href: ROUTES.terms },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060913]/95 backdrop-blur-md text-slate-300 pt-12 pb-[calc(2.25rem+env(safe-area-inset-bottom))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-4 space-y-3">
            <a href={ROUTES.home} className="inline-flex group">
              <BrandLogo size="md" />
            </a>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Interactive astronomy tools, real-time sky trackers, 3D planetary simulations, and
              verified ISRO &amp; global spaceflight archives.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-white mb-3">
                  {col.title}
                </h2>
                <ul className="space-y-1.5 text-xs">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="inline-flex items-center min-h-[30px] text-slate-400 hover:text-sky-300 transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SpotCosmos. All rights reserved.</p>
          <p>Astronomy, planetary science &amp; spaceflight atlas.</p>
        </div>
      </div>
    </footer>
  );
}
