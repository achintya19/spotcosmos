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
  return <Sparkles className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />;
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
          isHighlighted ? 'ring-2 ring-[#38BDF8]' : ''
        }`}
      >
        <div>
          <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-[#070B16]/90">
            <ResilientImage
              src={mission.image}
              alt={mission.name}
              fallbackTitle={mission.name}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />

            <div className="absolute top-3 right-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10.5px] font-semibold tracking-wide backdrop-blur-sm ${badge.classes}`}
              >
                <span aria-hidden="true" className="text-[9px] leading-none">
                  {badge.symbol}
                </span>
                <span>{mission.status}</span>
              </span>
            </div>

            <div className="absolute bottom-2.5 left-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-white drop-shadow">
              <DestinationIcon destination={mission.destination} />
              <span>{mission.destination}</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-3.5">
            <div>
              <h3 className="font-display text-base sm:text-lg font-semibold text-white group-hover:text-[#38BDF8] transition-colors leading-snug">
                {mission.name}
              </h3>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-medium text-slate-200">{mission.agency}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#38BDF8]">
                  <Calendar className="w-3 h-3 text-[#38BDF8] shrink-0" />
                  <span>{mission.launchDate}</span>
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-[#E6EFF7] leading-relaxed">
              {mission.summary}
            </p>

            <div className="border-l-2 border-[#CCFF00] bg-[#070B16]/55 px-3 py-2">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00] mb-0.5">
                Why It Matters
              </span>
              <p className="text-xs text-white leading-relaxed">{mission.keyHighlight}</p>
            </div>

            <div className="border border-white/20 bg-[#070B16]/60 px-3 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-slate-300">
                  <Rocket className="w-3 h-3 text-[#38BDF8] shrink-0" />
                  <span>Launch Vehicle</span>
                </div>
                <div
                  className="mt-0.5 font-mono text-white font-medium leading-snug truncate"
                  title={mission.launchVehicle}
                >
                  {mission.launchVehicle}
                </div>
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-slate-300">
                  <MapPin className="w-3 h-3 text-[#38BDF8] shrink-0" />
                  <span>Launch Site</span>
                </div>
                <div
                  className="mt-0.5 text-slate-100 leading-snug truncate"
                  title={mission.launchSite}
                >
                  {mission.launchSite}
                </div>
              </div>
            </div>

            <div className="pt-0.5">
              <button
                type="button"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((prev) => !prev)}
                className="w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 border border-white/25 hover:border-[#CCFF00]/70 bg-[#070B16]/60 hover:bg-white/[0.04] text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <span>{detailsOpen ? 'Hide Technical Specs' : 'Technical Specs'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#CCFF00] transition-transform duration-200 ${
                    detailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {detailsOpen && (
                <div className="mt-2.5 border border-white/20 bg-[#070B16]/80 p-3">
                  <dl className="divide-y divide-white/15 text-xs">
                    {mission.keySpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="py-1.5 first:pt-0.5 last:pb-0 flex items-baseline justify-between gap-3"
                      >
                        <dt className="text-slate-300 shrink-0">{spec.label}</dt>
                        <dd className="text-white font-mono text-[11px] text-right">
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

        <div className="px-4 sm:px-5 py-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="cosmic-tag-rose">{isIndian ? 'ISRO · India' : 'International'}</span>
          {mission.relatedTopicId ? (
            <a
              href={ROUTES.topic(mission.relatedTopicId)}
              className="inline-flex items-center gap-1 font-display font-medium text-xs text-[#38BDF8] hover:text-white whitespace-nowrap shrink-0"
            >
              <span>Read Dossier</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <span className="text-slate-500 text-[11px] whitespace-nowrap shrink-0">
              {mission.orbitOrVehicle}
            </span>
          )}
        </div>
      </article>
    </RevealOnScroll>
  );
}
