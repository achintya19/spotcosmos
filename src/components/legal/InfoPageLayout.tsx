import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../lib/routes';
import { OuterSpacePageBanner } from '../OuterSpacePageBanner';

export type InfoPageId = 'about' | 'contact' | 'privacy' | 'terms';

interface SectionLink {
  id: string;
  label: string;
}

interface InfoPageLayoutProps {
  currentPage: InfoPageId;
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated?: string;
  sections?: SectionLink[];
  children: ReactNode;
}

const INFO_NAV_LINKS: { id: InfoPageId; label: string; href: string }[] = [
  { id: 'about', label: 'About Us', href: ROUTES.about },
  { id: 'contact', label: 'Contact', href: ROUTES.contact },
  { id: 'privacy', label: 'Privacy Policy', href: ROUTES.privacy },
  { id: 'terms', label: 'Terms & Conditions', href: ROUTES.terms },
];

export function InfoPageLayout({
  currentPage,
  title,
  subtitle,
  lastUpdated,
  sections = [],
  children,
}: InfoPageLayoutProps) {
  return (
    <div className="bg-[#070B16]/90 text-white min-h-screen">
      <OuterSpacePageBanner title={title} subtitle={subtitle}>
        {lastUpdated && (
          <p className="text-xs font-mono text-slate-400 tracking-wide">
            Last updated {lastUpdated}
          </p>
        )}
      </OuterSpacePageBanner>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Sibling info navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/20">
          <nav
            aria-label="Site information pages"
            className="flex flex-wrap items-center gap-2"
          >
            {INFO_NAV_LINKS.map((item) => {
              const active = item.id === currentPage;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#38BDF8] text-black border-[#38BDF8]'
                      : 'bg-[#080C17] text-slate-300 border-white/25 hover:text-white hover:border-[#38BDF8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Main Content + Optional Sticky Section Outline */}
        <div
          className={`pt-8 ${
            sections.length > 0 ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10' : ''
          }`}
        >
          {sections.length > 0 && (
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-24 cosmic-card p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#38BDF8] pb-2.5 border-b border-white/20">
                  On this page
                </p>
                <nav aria-label="Page sections" className="mt-2.5 space-y-1">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="block py-1.5 px-2 text-xs font-medium text-slate-300 hover:text-[#38BDF8] hover:bg-white/[0.04] transition-colors"
                    >
                      {section.label}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}

          <div className={sections.length > 0 ? 'lg:col-span-9 space-y-6' : 'space-y-6'}>
            {children}

            {/* Bottom Cross-Link Strip */}
            <div className="pt-6 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-400">
                Have a question, correction, or suggestion for SpotCosmos?
              </p>
              <div className="flex flex-wrap items-center gap-5">
                {currentPage !== 'contact' && (
                  <a
                    href={ROUTES.contact}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors"
                  >
                    <span>Contact Team</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <a
                  href={ROUTES.explore}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Explore Atlas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
