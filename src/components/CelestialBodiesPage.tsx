import { useMemo, useState } from 'react';
import { ArrowRight, Expand, Search, X } from 'lucide-react';
import {
  CELESTIAL_BODY_TYPES,
  CELESTIAL_GROUPS,
  type CelestialGroupId,
} from '../data/celestialBodiesData';
import type { GalleryPlate } from '../data/spaceData';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { ResilientImage } from './ResilientImage';
import { RevealOnScroll } from './MotionPrimitives';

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
      <OuterSpacePageBanner
        title="Celestial Bodies"
        subtitle="A concise visual field guide to natural objects in space—from moons and comets to stars, pulsars, black holes, and galaxies."
        headingId="celestial-bodies-heading"
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-4">
        {/* Clean Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-7 border-b border-white/20">
          <div
            role="tablist"
            aria-label="Filter celestial bodies by family"
            className="nav-tab-bar max-w-full overflow-x-auto no-scrollbar"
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
                  className="nav-tab-item"
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-68 shrink-0">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-sky-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stars, comets, quasars..."
              aria-label="Filter celestial body types"
              className="w-full min-h-[40px] pl-10 pr-9 py-2 text-sm text-white placeholder:text-slate-500 bg-[#080C17] border border-white/30 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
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

        {filteredBodies.length === 0 ? (
          <div className="cosmic-card p-8 sm:p-12 text-center">
            <p className="font-display text-lg font-bold text-white">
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
              Show all types
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBodies.map((body, idx) => (
              <RevealOnScroll key={body.id} delayMs={Math.min(idx, 5) * 45} distancePx={16}>
                <article className="cosmic-card card-interactive h-full overflow-hidden flex flex-col justify-between">
                  <div>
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
                      className="group relative block w-full h-40 overflow-hidden bg-[#070B16]/90 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8]"
                      aria-label={`Inspect full resolution image of ${body.name}`}
                    >
                      <ResilientImage
                        src={body.image}
                        alt={body.name}
                        fallbackTitle={body.name}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-3 right-10 text-[11px] font-mono tabular-nums text-white truncate">
                        {body.typicalScale}
                      </span>
                      <span className="absolute bottom-2 right-2.5 w-7 h-7 bg-[#070B16]/75 border border-white/40 inline-flex items-center justify-center text-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-black transition-colors">
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </button>

                    <div className="p-5 space-y-3">
                      <h2 className="font-display text-lg font-semibold text-white leading-snug">
                        {body.name}
                      </h2>

                      <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                        {body.brief}
                      </p>

                      <div className="pt-2.5 border-t border-white/15 space-y-1.5 text-xs">
                        <div>
                          <span className="font-medium text-[#38BDF8]">Examples: </span>
                          <span className="text-slate-300">{body.examples}</span>
                        </div>
                        <p className="text-slate-400 leading-relaxed">{body.standoutFact}</p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
                    <span className="cosmic-tag-rose">{body.groupLabel}</span>
                    <a
                      href={body.learnMoreHref}
                      className="inline-flex items-center gap-1 font-display font-medium text-xs text-[#38BDF8] hover:text-white transition-colors whitespace-nowrap"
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
      </section>
    </div>
  );
}
