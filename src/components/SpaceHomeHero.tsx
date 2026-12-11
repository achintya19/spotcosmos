import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../lib/routes';
import { BrandLogo } from './BrandLogo';

export function SpaceHomeHero() {
  return (
    <div className="relative flex flex-col min-h-[calc(100dvh-4rem)] text-slate-100">
      <section
        aria-labelledby="home-hero-space-title"
        className="relative flex-1 flex items-center justify-center px-5 sm:px-8 py-14 sm:py-20"
      >
        <div className="w-full max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center mb-6">
            <BrandLogo size="md" />
          </div>

          <h1
            id="home-hero-space-title"
            className="font-display font-bold uppercase tracking-[0.06em] text-white leading-[1.06] drop-shadow-[0_6px_28px_rgba(2,6,23,0.75)]"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 4.75rem)' }}
          >
            Explore the Cosmos
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-200/95 max-w-2xl mx-auto leading-relaxed">
            Interactive star maps, live ISS orbital telemetry, a 3D Solar System, logarithmic Scale
            of Space, space weather alerts, and verified ISRO &amp; global mission archives.
          </p>

          <div className="mt-8 flex items-center justify-center">
            <a
              href={`${ROUTES.explore}?fact=1`}
              onClick={() => {
                try {
                  window.sessionStorage.setItem('spotcosmos-show-fact-on-explore', '1');
                } catch {
                  // Ignore storage errors in sandboxed contexts
                }
              }}
              className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-8 rounded-none bg-white hover:bg-[#CCFF00] text-[#111A26] border-2 border-white hover:border-[#CCFF00] font-display text-sm font-bold uppercase tracking-[0.12em] shadow-[0_14px_34px_rgba(3,10,20,0.55)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06080F]"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 bg-[#06080F]/80 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-display text-xs font-semibold tracking-[0.18em] uppercase text-slate-300">
            spotcosmos.com
          </span>

          <nav
            aria-label="Site information and legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs font-medium text-slate-400"
          >
            <a href={ROUTES.about} className="py-1 hover:text-sky-300 transition-colors">
              About
            </a>
            <a href={ROUTES.contact} className="py-1 hover:text-sky-300 transition-colors">
              Contact
            </a>
            <a href={ROUTES.privacy} className="py-1 hover:text-sky-300 transition-colors">
              Privacy
            </a>
            <a href={ROUTES.terms} className="py-1 hover:text-sky-300 transition-colors">
              Terms
            </a>
          </nav>

          <span className="text-xs text-slate-500">© {new Date().getFullYear()} SpotCosmos</span>
        </div>
      </footer>
    </div>
  );
}
