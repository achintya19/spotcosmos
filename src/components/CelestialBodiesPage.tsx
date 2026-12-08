import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, Search, X } from 'lucide-react';
import {
  CELESTIAL_BODY_TYPES,
  CELESTIAL_GROUPS,
  type CelestialGroupId,
} from '../data/celestialBodiesData';
import type { GalleryPlate } from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { ResilientImage } from './ResilientImage';
import { ParallaxLayer, RevealOnScroll } from './MotionPrimitives';

interface CelestialBodiesPageProps {
  onInspectPlate: (plate: GalleryPlate) => void;
}

export function CelestialBodiesPage({ onInspectPlate }: CelestialBodiesPageProps) {
  const [activeGroup, setActiveGroup] = useState<'all' | CelestialGroupId>('all');
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') ?? '';
  });

  const filteredBodies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CELESTIAL_BODY_TYPES.filter((item) => {
      if (activeGroup !== 'all' && item.group !== activeGroup) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.brief.toLowerCase().includes(query) ||
        item.examples.toLowerCase().includes(query) ||
        item.groupLabel.toLowerCase().includes(query)
      );
    });
  }, [activeGroup, searchQuery]);

  return (
    <div className="pb-20">
      {/* Simple Top Breadcrumb */}
      <div className="border-b border-white/10 bg-[#070B14]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <a
              href={ROUTES.explore}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Explore</span>
            </a>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
            <span className="text-sky-300 font-medium">Celestial Bodies</span>
          </div>

          <span className="text-slate-400 font-mono tabular-nums">
            {CELESTIAL_BODY_TYPES.length} Cosmic Classes
          </span>
        </div>
      </div>

      {/* Focused, Airy Header + Category Filters */}
      <header className="pt-10 pb-8 border-b border-white/10 bg-[#070A12]/75">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.03} maxOffsetPx={12}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div className="max-w-2xl">
                <h1
                  className="font-display font-semibold text-white leading-[1.12]"
                  style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.75rem)', textWrap: 'balance' }}
                >
                  Types of Celestial Bodies in the Universe
                </h1>
                <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                  A clear, visual field guide to every major kind of natural object in space—from
                  icy moons and comets to stars, pulsars, black holes, and galaxies.
                </p>
              </div>

            <div className="relative w-full md:w-72 shrink-0">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stars, comets, quasars..."
                aria-label="Filter celestial body types"
                className="w-full pl-10 pr-9 py-2 text-sm text-slate-100 placeholder:text-slate-500 bg-[#0B101D] border border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            </div>
          </ParallaxLayer>

          {/* Clean Group Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter celestial bodies by family"
            className="mt-6 inline-flex flex-wrap items-stretch border border-white/[0.12] divide-x divide-white/[0.1] rounded-[2px] bg-[#070A12]/90"
          >
            {CELESTIAL_GROUPS.map((group) => {
              const active = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveGroup(group.id)}
                  className={`relative px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#324D7C] text-white font-semibold'
                      : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{group.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Visual Field Guide Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {filteredBodies.length === 0 ? (
          <div className="cosmic-card p-8 sm:p-12 text-center">
            <p className="font-display text-lg font-bold text-[#141A3B]">
              No celestial body types matched your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveGroup('all');
                setSearchQuery('');
              }}
              className="mt-4 cosmic-cta-magenta cursor-pointer"
            >
              <span>Show all 12 types</span>
              <span aria-hidden="true">▸</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBodies.map((body, idx) => (
              <RevealOnScroll key={body.id} delayMs={Math.min(idx, 5) * 45} distancePx={16}>
                <article className="cosmic-card card-interactive h-full overflow-hidden flex flex-col justify-between">
                  <div>
                    {/* Crisp Visual Portrait with Click-to-Zoom Lightbox */}
                    <button
                      type="button"
                      onClick={() =>
                        onInspectPlate({
                          id: `celestial-${body.id}`,
                          title: body.name,
                          subject: body.groupLabel,
                          instrument: `Examples: ${body.examples}`,
                          wavelength: body.typicalScale,
                          coordinates: body.groupLabel,
                          dateCaptured: 'Cosmic Field Guide',
                          image: body.image,
                          description: `${body.imageCaption} ${body.standoutFact}`,
                        })
                      }
                      className="group relative block w-full h-40 overflow-hidden bg-slate-950 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D91B8C]"
                      aria-label={`Inspect full resolution image of ${body.name}`}
                    >
                      <ResilientImage
                        src={body.image}
                        alt={body.name}
                        fallbackTitle={body.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-3 right-10 text-[11px] font-mono tabular-nums text-white truncate drop-shadow">
                        {body.typicalScale}
                      </span>
                      <span className="absolute bottom-2 right-2.5 w-7 h-7 rounded-[2px] bg-black/70 border border-white/20 inline-flex items-center justify-center text-white group-hover:border-[#D91B8C] group-hover:bg-[#D91B8C] transition-colors">
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </button>

                    {/* Brief, Plain-English Description on Crisp White Surface */}
                    <div className="p-4 sm:p-5 space-y-3">
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[#141A3B] leading-snug">
                        <span>{body.name}</span>
                        <span aria-hidden="true" className="ml-1.5 text-[#D91B8C] text-xs">
                          ▸
                        </span>
                      </h2>

                      <p className="text-xs sm:text-[13px] text-[#4B556B] leading-relaxed">
                        {body.brief}
                      </p>

                      <div className="pt-2.5 border-t border-slate-200 space-y-1.5 text-xs">
                        <div>
                          <span className="font-semibold text-[#141A3B]">Examples: </span>
                          <span className="text-[#4B556B]">{body.examples}</span>
                        </div>
                        <p className="text-[#4B556B] leading-relaxed">{body.standoutFact}</p>
                      </div>
                    </div>
                  </div>

                  {/* Clean Hairline Footer with Rose Family Tag & Magenta Action */}
                  <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="cosmic-tag-rose">{body.groupLabel}</span>
                    <a
                      href={body.learnMoreHref}
                      className="inline-flex items-center gap-1 font-display font-bold text-[11px] text-[#D91B8C] hover:text-[#B81475] transition-colors whitespace-nowrap"
                    >
                      <span>{body.learnMoreLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        )}

        {/* Calm Cross-Links Back to Companion Guides */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
          <a
            href={ROUTES.universeOrigin}
            className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            <span>Explore Origin of the Universe</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={ROUTES.solarSystem3D}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <span>3D Solar System</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={ROUTES.spaceClub}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition-colors"
            >
              <span>Junior Space Club</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
