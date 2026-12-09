import { NAV_CATEGORIES } from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { BrandLogo } from './BrandLogo';

const FOOTER_PRIMARY_LINKS: { label: string; href: string; className?: string }[] = [
  { label: 'Missions', href: ROUTES.missions },
  { label: 'Sky Tonight', href: ROUTES.skyTonight, className: 'text-emerald-300 hover:text-emerald-200' },
  { label: 'Star Map', href: ROUTES.starMap, className: 'text-sky-300 hover:text-sky-200' },
  { label: 'ISS Live', href: ROUTES.issLive, className: 'text-teal-300 hover:text-teal-200' },
  { label: 'Moon Phase', href: ROUTES.moonPhase, className: 'text-amber-300 hover:text-amber-200' },
  { label: 'Space Weather', href: ROUTES.spaceWeather, className: 'text-emerald-300 hover:text-emerald-200' },
  { label: 'Origin of the Universe', href: ROUTES.universeOrigin },
  { label: 'Celestial Bodies', href: ROUTES.celestialBodies },
  { label: 'Space Myth Buster', href: ROUTES.spaceMyths, className: 'text-pink-300 hover:text-pink-200' },
  { label: 'Space Quiz', href: ROUTES.spaceQuiz, className: 'text-amber-300 hover:text-amber-200' },
  { label: '3D Solar System', href: ROUTES.solarSystem3D },
  { label: 'Junior Space Club', href: ROUTES.spaceClub },
  { label: 'Timeline', href: ROUTES.timeline },
];

const FOOTER_LEGAL_LINKS: { label: string; href: string }[] = [
  { label: 'About Us', href: ROUTES.about },
  { label: 'Contact', href: ROUTES.contact },
  { label: 'Privacy Policy', href: ROUTES.privacy },
  { label: 'Terms & Conditions', href: ROUTES.terms },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.12] bg-[#070A12]/96 pt-8 sm:pt-10 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <a
            href={ROUTES.home}
            aria-label="SpotCosmos Home"
            className="group inline-flex items-center min-h-[42px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-[3px]"
          >
            <BrandLogo size="sm" />
          </a>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[11px] font-medium uppercase tracking-[0.13em] text-slate-300"
          >
            {FOOTER_PRIMARY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center min-h-[42px] text-slate-300 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 text-[11px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display uppercase tracking-[0.12em]">
            {NAV_CATEGORIES.filter((c) => c.id !== 'missions').map((category) => (
              <a
                key={category.id}
                href={ROUTES.category(category.id)}
                className="inline-flex items-center min-h-[42px] text-slate-300 hover:text-white transition-colors"
              >
                {category.label}
              </a>
            ))}
          </div>
          <p className="text-xs text-slate-400">
            Interactive astronomy, planetary atlas &amp; spaceflight guide.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
          <nav
            aria-label="Site information and legal"
            className="flex flex-wrap items-center gap-2 sm:gap-0 sm:inline-flex sm:border sm:border-white/10 sm:divide-x sm:divide-white/10 sm:rounded-[2px] w-full sm:w-fit font-display uppercase tracking-[0.13em]"
          >
            {FOOTER_LEGAL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center min-h-[42px] sm:min-h-0 px-3 py-2 sm:py-1.5 border border-white/10 sm:border-0 rounded-[2px] sm:rounded-none text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <p className="text-xs text-[#8FA8D0]">
            © {new Date().getFullYear()} SpotCosmos. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
