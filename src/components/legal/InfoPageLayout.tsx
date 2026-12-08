import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '../../lib/routes';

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
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  sections = [],
  children,
}: InfoPageLayoutProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Top breadcrumb & sibling trust navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.16em] text-slate-400">
          <a href={ROUTES.home} className="hover:text-white transition-colors">
            SpotCosmos
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-white">{eyebrow}</span>
        </div>

        <nav
          aria-label="Site information pages"
          className="inline-flex flex-wrap items-stretch border border-white/[0.12] divide-x divide-white/[0.1] rounded-[2px] bg-[#070A12]/85"
        >
          {INFO_NAV_LINKS.map((item) => {
            const active = item.id === currentPage;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3.5 py-2 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#324D7C]/50 text-white'
                    : 'text-white/75 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                  />
                )}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Page Header */}
      <header className="pt-8 pb-8 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[11px] uppercase tracking-[0.18em] text-[#7AA2E3] font-medium">
          <span>{eyebrow}</span>
          {lastUpdated && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400 font-mono normal-case tracking-normal tabular-nums text-xs">
                Last updated {lastUpdated}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-light uppercase tracking-[0.12em] text-white">
          {title}
        </h1>
        <p className="mt-3.5 max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
          {subtitle}
        </p>
      </header>

      {/* Main Content + Optional Sticky Section Outline */}
      <div
        className={`pt-8 ${
          sections.length > 0 ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10' : ''
        }`}
      >
        {sections.length > 0 && (
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24 cosmic-card p-4 sm:p-5">
              <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#141A3B] pb-2.5 border-b border-slate-200">
                On this page
              </p>
              <nav aria-label="Page sections" className="mt-2.5 space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block py-1.5 px-2 rounded-[3px] text-xs font-medium text-[#4B556B] hover:text-[#D91B8C] hover:bg-slate-50 transition-colors"
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}

        <div className={sections.length > 0 ? 'lg:col-span-9 space-y-8' : 'space-y-8'}>
          {children}

          {/* Bottom Cross-Link Strip */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              Have a question, correction, or suggestion for SpotCosmos?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {currentPage !== 'contact' && (
                <a
                  href={ROUTES.contact}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors"
                >
                  <span>Contact Editorial Team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={ROUTES.explore}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <span>Back to Space Atlas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
