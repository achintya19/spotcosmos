import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  CHRONICLE_ERAS,
  HUMAN_SPACE_MILESTONES,
  type ChronicleEraId,
} from '../data/humanChronicleData';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { ResilientImage } from './ResilientImage';
import { ROUTES } from '../lib/routes';

interface HumanSpaceChroniclePageProps {
  onOpenSchedule: () => void;
}

export function HumanSpaceChroniclePage({
  onOpenSchedule,
}: HumanSpaceChroniclePageProps) {
  const [activeEra, setActiveEra] = useState<ChronicleEraId>(() => {
    if (typeof window === 'undefined') return 'all';
    const eraParam = new URLSearchParams(window.location.search).get('era');
    if (eraParam === 'dawn' || eraParam === 'lunar' || eraParam === 'orbital' || eraParam === 'modern') {
      return eraParam;
    }
    return 'all';
  });

  const visibleMilestones = useMemo(() => {
    if (activeEra === 'all') return HUMAN_SPACE_MILESTONES;
    return HUMAN_SPACE_MILESTONES.filter((m) => m.eraId === activeEra);
  }, [activeEra]);

  return (
    <div className="pb-20">
      <OuterSpacePageBanner
        title="Human Spaceflight"
        subtitle="A chronological exhibition of humanity's journey beyond Earth, from Sputnik in 1957 to the Artemis lunar era."
        headingId="human-chronicle-heading"
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-4">
        {/* Clean Era Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter space chronicle by historical era"
          className="nav-tab-bar w-full overflow-x-auto no-scrollbar mb-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeEra === 'all'}
            onClick={() => setActiveEra('all')}
            className="nav-tab-item"
          >
            All Eras
          </button>

          {CHRONICLE_ERAS.map((era) => {
            const isSelected = activeEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveEra(era.id)}
                className="nav-tab-item"
              >
                {era.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Sequential Editorial Chapters */}
        <div className="space-y-8">
          {visibleMilestones.map((ms) => (
            <article
              key={ms.id}
              id={ms.id}
              className="scroll-mt-24 cosmic-card overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Left Chronology Column */}
                <div className="lg:col-span-3 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-white/15 bg-[#070B16]/50 flex flex-col justify-between">
                  <div>
                    <span className="cosmic-tag-rose">
                      Chapter {ms.chapter}
                    </span>
                    <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-[#38BDF8] mt-2.5 tracking-tight">
                      {ms.year}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{ms.eraLabel}</div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/15 space-y-3">
                    {ms.metrics.map((metric) => (
                      <div key={metric.label}>
                        <div className="text-[11px] text-slate-400">{metric.label}</div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-white mt-0.5">
                          {metric.value}
                          {metric.unit && (
                            <span className="text-[11px] text-[#38BDF8] ml-1.5">
                              {metric.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Center Narrative Column */}
                <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                      {ms.title}
                    </h2>
                    <p className="text-sm font-medium text-[#38BDF8] mt-1.5 leading-snug">
                      {ms.subtitle}
                    </p>
                    <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                      {ms.narrative}
                    </p>

                    <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                          Breakthrough
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {ms.breakthrough}
                        </p>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                          Legacy
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {ms.legacy}
                        </p>
                      </div>
                    </div>
                  </div>

                  {ms.relatedTopicId && (
                    <div className="mt-6 pt-4 border-t border-white/15">
                      <a
                        href={ROUTES.topic(ms.relatedTopicId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-white transition-colors"
                      >
                        <span>Read Related Mission</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Right Archival Plate Column */}
                <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-white/15 bg-[#070B16]/40 p-4 sm:p-5 flex flex-col justify-center gap-3">
                  <div className="relative h-40 lg:h-[145px] overflow-hidden border border-white/20 bg-[#070B16]/90">
                    <ResilientImage
                      src={ms.image}
                      alt={ms.title}
                      fallbackTitle={ms.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] italic text-slate-400 leading-snug">
                    {ms.imageCaption}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Single Clean Closing Action */}
        <div className="mt-12 cosmic-card-glow p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.05em] text-[#38BDF8]">
              Upcoming Launch Manifest
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Inspect scheduled orbital and deep-space missions for the next flight window.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSchedule}
            className="cosmic-cta-magenta whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Launch Schedule</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
