import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Compass,
  Globe,
  MapPin,
  Orbit,
  Rocket,
  Sparkles,
} from 'lucide-react';
import type { MissionDestination, SpaceMission } from '../../data/missionsData';
import { ROUTES } from '../../lib/routes';
import { RevealOnScroll } from '../MotionPrimitives';
import { ResilientImage } from '../ResilientImage';
import { getStatusBadgeStyle } from './missionHelpers';

function DestinationIcon({ destination }: { destination: MissionDestination }) {
  if (destination === 'Moon') return <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
  if (destination === 'Mars') return <Orbit className="w-3.5 h-3.5 text-orange-300 shrink-0" />;
  if (destination === 'Earth Orbit') return <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />;
  return <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />;
}

interface MissionCardProps {
  mission: SpaceMission;
  index: number;
  defaultExpanded?: boolean;
  isHighlighted?: boolean;
}

export function MissionCard({
  mission,
  index,
  defaultExpanded = false,
  isHighlighted = false,
}: MissionCardProps) {
  const [detailsOpen, setDetailsOpen] = useState<boolean>(defaultExpanded);
  const badge = getStatusBadgeStyle(mission.status);
  const isIndian = mission.program === 'Indian (ISRO)';

  useEffect(() => {
    if (defaultExpanded) {
      setDetailsOpen(true);
    }
  }, [defaultExpanded]);

  return (
    <RevealOnScroll delayMs={Math.min(index, 5) * 45} distancePx={16}>
      <article
        id={`mission-${mission.id}`}
        className={`cosmic-card card-interactive group h-full overflow-hidden flex flex-col justify-between scroll-mt-24 ${
          isHighlighted ? 'ring-2 ring-[#D91B8C]' : ''
        }`}
      >
        <div>
          {/* High-Contrast Full-Bleed Mission Media Strip */}
          <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-slate-950">
            <ResilientImage
              src={mission.image}
              alt={mission.name}
              fallbackTitle={mission.name}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/35" />

            {/* Explicit High-Contrast Status Badge Top-Right */}
            <div className="absolute top-3 right-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border text-[10.5px] font-semibold tracking-wide backdrop-blur-sm ${badge.classes}`}
              >
                <span aria-hidden="true" className="text-[9px] leading-none">
                  {badge.symbol}
                </span>
                <span>{mission.status}</span>
              </span>
            </div>

            {/* Destination Label Bottom-Left */}
            <div className="absolute bottom-2.5 left-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-white drop-shadow">
              <DestinationIcon destination={mission.destination} />
              <span>{mission.destination}</span>
            </div>
          </div>

          {/* Core High-Contrast White Card Body */}
          <div className="p-4 sm:p-5 space-y-3.5">
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                <span>{mission.name}</span>
                <span aria-hidden="true" className="ml-1.5 text-[#D91B8C] text-xs">
                  ▸
                </span>
              </h3>

              {/* Agency & Launch Date Metadata */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-semibold text-[#141A3B]">{mission.agency}</span>
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#8C115B] font-medium">
                  <Calendar className="w-3 h-3 text-[#D91B8C] shrink-0" />
                  <span>{mission.launchDate}</span>
                </span>
              </div>
            </div>

            {/* Concise 2-Sentence Summary */}
            <p className="text-xs sm:text-[13px] text-[#4B556B] leading-relaxed">{mission.summary}</p>

            {/* Launch Vehicle & Launch Site Telemetry Strip */}
            <div className="rounded-[3px] border border-slate-200 bg-slate-50 px-3 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <Rocket className="w-3 h-3 text-[#D91B8C] shrink-0" />
                  <span>Launch Vehicle</span>
                </div>
                <div
                  className="mt-0.5 font-mono text-[#141A3B] font-semibold leading-snug truncate"
                  title={mission.launchVehicle}
                >
                  {mission.launchVehicle}
                </div>
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-slate-500 font-medium">
                  <MapPin className="w-3 h-3 text-[#0284C7] shrink-0" />
                  <span>Launch Site</span>
                </div>
                <div
                  className="mt-0.5 text-[#141A3B] font-medium leading-snug truncate"
                  title={mission.launchSite}
                >
                  {mission.launchSite}
                </div>
              </div>
            </div>

            {/* Expandable Important Details & Technical Specs */}
            <div className="pt-0.5">
              <button
                type="button"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[3px] border border-slate-200 hover:border-[#D91B8C]/45 bg-slate-50 hover:bg-slate-100/80 text-xs font-semibold text-[#141A3B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
              >
                <span>
                  {detailsOpen ? 'Hide Key Details & Specs' : 'Key Details & Mission Specs'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#D91B8C] transition-transform duration-200 ${
                    detailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {detailsOpen && (
                <div className="mt-2.5 space-y-2.5 rounded-[3px] border border-slate-200 bg-slate-50/90 p-3">
                  <div className="text-xs text-[#141A3B] leading-relaxed">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C115B] mb-0.5">
                      Key Milestone / Objective
                    </span>
                    {mission.keyHighlight}
                  </div>

                  <dl className="divide-y divide-slate-200 text-xs">
                    {mission.keySpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="py-1.5 first:pt-1 last:pb-0 flex items-baseline justify-between gap-3"
                      >
                        <dt className="text-slate-500 shrink-0">{spec.label}</dt>
                        <dd className="text-[#141A3B] font-mono font-semibold text-[11px] text-right">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Hairline Footer with Rose Program Tags & Magenta Dossier CTA */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="cosmic-tag-rose">{isIndian ? 'ISRO · India' : 'International'}</span>
            <span className="cosmic-tag-rose truncate max-w-[140px]" title={mission.orbitOrVehicle}>
              {mission.orbitOrVehicle}
            </span>
          </div>
          {mission.relatedTopicId ? (
            <a
              href={ROUTES.topic(mission.relatedTopicId)}
              className="inline-flex items-center gap-1 font-display font-bold text-[11px] text-[#D91B8C] hover:text-[#B81475] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C] rounded-sm"
            >
              <span>Mission Dossier</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <span className="text-slate-400 text-[11px] whitespace-nowrap shrink-0">
              Flight Manifest
            </span>
          )}
        </div>
      </article>
    </RevealOnScroll>
  );
}
