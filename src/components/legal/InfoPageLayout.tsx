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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <a href={ROUTES.home} className="hover:text-sky-300 transition-colors">
            SpotCosmos
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-slate-200">{eyebrow}</span>
        </div>

        <nav aria-label="Site information pages" className="flex flex-wrap items-center gap-1.5">
          {INFO_NAV_LINKS.map((item) => {
            const active = item.id === currentPage;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-400/15 text-sky-200 border border-sky-300/35'
                    : 'text-slate-300 hover:text-sky-200 hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Page Header */}
      <header className="pt-8 pb-8 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-300 font-medium">
          <span>{eyebrow}</span>
          {lastUpdated && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400 font-mono tabular-nums">
                Last updated {lastUpdated}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight">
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
            <div className="lg:sticky lg:top-24 rounded-xl border border-white/10 bg-[#090D18]/85 p-4">
              <p className="text-xs font-semibold text-slate-300 pb-2.5 border-b border-white/10">
                On this page
              </p>
              <nav aria-label="Page sections" className="mt-2.5 space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block py-1.5 px-2 rounded-md text-xs text-slate-400 hover:text-sky-200 hover:bg-white/[0.04] transition-colors"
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
