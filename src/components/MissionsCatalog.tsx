import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  SPACE_MISSIONS,
  type MissionDestination,
  type MissionProgram,
  type MissionStatus,
  type SpaceMission,
} from '../data/missionsData';
import { ROUTES } from '../lib/routes';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { RevealOnScroll } from './MotionPrimitives';
import { MissionCard } from './missions/MissionCard';
import { MissionsFilterBar } from './missions/MissionsFilterBar';
import {
  FEATURED_SECTION_IDS,
  matchesMissionQuery,
  parseMissionUrlFilters,
  type DestinationFilter,
  type MissionSort,
  type ProgramFilter,
  type StatusFilter,
} from './missions/missionHelpers';

interface MissionsCatalogProps {
  variant?: 'page' | 'section';
}

export function MissionsCatalog({ variant = 'page' }: MissionsCatalogProps) {
  const [programFilter, setProgramFilter] = useState<ProgramFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [destinationFilter, setDestinationFilter] = useState<DestinationFilter>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<MissionSort>('newest');
  const [showAllInSection, setShowAllInSection] = useState<boolean>(false);
  const [highlightedMissionId, setHighlightedMissionId] = useState<string | null>(null);

  useEffect(() => {
    if (variant !== 'page' || typeof window === 'undefined') return;
    const parsed = parseMissionUrlFilters(window.location.search);

    if (parsed.program) setProgramFilter(parsed.program);
    if (parsed.status) setStatusFilter(parsed.status);
    if (parsed.destination) setDestinationFilter(parsed.destination);
    if (parsed.query) setSearchQuery(parsed.query);

    if (!parsed.missionId) return;
    setHighlightedMissionId(parsed.missionId);
    const rafId = window.requestAnimationFrame(() => {
      document
        .getElementById(`mission-${parsed.missionId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [variant]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const { countsByProgram, countsByStatus, countsByDestination, filteredMissions } = useMemo(() => {
    const byProgram: Record<MissionProgram, number> = {
      'Indian (ISRO)': 0,
      International: 0,
    };
    const byStatus: Record<MissionStatus, number> = {
      Active: 0,
      Upcoming: 0,
      Completed: 0,
    };
    const byDestination: Record<MissionDestination, number> = {
      Moon: 0,
      Mars: 0,
      'Deep Space': 0,
      'Earth Orbit': 0,
    };
    const matched: SpaceMission[] = [];

    for (const mission of SPACE_MISSIONS) {
      if (!matchesMissionQuery(mission, normalizedQuery)) continue;

      const programOk = programFilter === 'All' || mission.program === programFilter;
      const statusOk = statusFilter === 'All' || mission.status === statusFilter;
      const destOk = destinationFilter === 'All' || mission.destination === destinationFilter;

      if (statusOk && destOk) byProgram[mission.program] += 1;
      if (programOk && destOk) byStatus[mission.status] += 1;
      if (programOk && statusOk) byDestination[mission.destination] += 1;
      if (programOk && statusOk && destOk) matched.push(mission);
    }

    matched.sort((a, b) => {
      if (sortOrder === 'oldest') return a.launchSortKey - b.launchSortKey;
      if (sortOrder === 'alpha') return a.name.localeCompare(b.name);
      return b.launchSortKey - a.launchSortKey;
    });

    return {
      countsByProgram: byProgram,
      countsByStatus: byStatus,
      countsByDestination: byDestination,
      filteredMissions: matched,
    };
  }, [programFilter, statusFilter, destinationFilter, normalizedQuery, sortOrder]);

  const isFiltered =
    programFilter !== 'All' ||
    statusFilter !== 'All' ||
    destinationFilter !== 'All' ||
    normalizedQuery.length > 0;

  const displayedMissions = useMemo(() => {
    if (variant === 'section' && !showAllInSection && !isFiltered) {
      const curated = FEATURED_SECTION_IDS.map((id) =>
        SPACE_MISSIONS.find((m) => m.id === id)
      ).filter((m): m is SpaceMission => Boolean(m));
      return curated.length === 6 ? curated : filteredMissions.slice(0, 6);
    }
    return filteredMissions;
  }, [variant, showAllInSection, isFiltered, filteredMissions]);

  const resetFilters = () => {
    setProgramFilter('All');
    setStatusFilter('All');
    setDestinationFilter('All');
    setSearchQuery('');
    setSortOrder('newest');
    setHighlightedMissionId(null);
  };

  const filterBarElement = (
    <MissionsFilterBar
      variant={variant}
      programFilter={programFilter}
      statusFilter={statusFilter}
      destinationFilter={destinationFilter}
      searchQuery={searchQuery}
      sortOrder={sortOrder}
      isFiltered={isFiltered}
      displayedCount={displayedMissions.length}
      matchingCount={filteredMissions.length}
      countsByProgram={countsByProgram}
      countsByStatus={countsByStatus}
      countsByDestination={countsByDestination}
      onProgramChange={setProgramFilter}
      onStatusChange={setStatusFilter}
      onDestinationChange={setDestinationFilter}
      onSearchChange={setSearchQuery}
      onSortChange={setSortOrder}
      onReset={resetFilters}
    />
  );

  const cardsGridElement =
    displayedMissions.length === 0 ? (
      <div className="cosmic-card p-8 sm:p-10 text-center">
        <p className="font-display text-lg font-bold text-white">
          No missions match this filter
        </p>
        <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
          Try clearing your search or selecting another program, status, or destination.
        </p>
        <button
          type="button"
          onClick={resetFilters}
          className="mt-5 cosmic-cta-magenta cursor-pointer"
        >
          Show all {SPACE_MISSIONS.length} missions
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedMissions.map((mission, idx) => (
          <MissionCard
            key={mission.id}
            mission={mission}
            index={idx}
            defaultExpanded={highlightedMissionId === mission.id}
            isHighlighted={highlightedMissionId === mission.id}
          />
        ))}
      </div>
    );

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (programFilter === 'Indian (ISRO)') {
      parts.push(
        'Indian Space Research Organisation (ISRO) missions—spanning lunar South Pole exploration, Mars orbiters, solar monitoring, and upcoming human spaceflight.'
      );
    } else if (programFilter === 'International') {
      parts.push(
        'Flagship international missions led by NASA, ESA, JAXA, and CNSA across the Moon, Mars, space stations, and deep-space observatories.'
      );
    }

    if (destinationFilter === 'Moon') {
      parts.push('Focused on lunar orbiters, rovers, sample return, and crewed Moon landings.');
    } else if (destinationFilter === 'Mars') {
      parts.push('Focused on Red Planet orbiters, surface rovers, seismic landers, and sample return.');
    } else if (destinationFilter === 'Deep Space') {
      parts.push('Focused on solar observatories, space telescopes, and outer-planet ocean-world probes.');
    } else if (destinationFilter === 'Earth Orbit') {
      parts.push('Focused on crewed space stations, Earth-observing radar, and astronaut flights in low Earth orbit.');
    }

    if (statusFilter === 'Active') {
      parts.push('Showing spacecraft actively sending back science today.');
    } else if (statusFilter === 'Upcoming') {
      parts.push('Showing upcoming missions currently in preparation for launch.');
    } else if (statusFilter === 'Completed') {
      parts.push('Showing completed historic missions that achieved major space milestones.');
    }

    return parts.join(' ');
  }, [programFilter, destinationFilter, statusFilter]);

  const filterContextBanner = activeFilterSummary ? (
    <div className="border-l-2 border-[#CCFF00] bg-[#141414]/90 border border-white/12 px-4 py-3 text-xs sm:text-sm text-[#E6EFF7] leading-relaxed">
      {activeFilterSummary}
    </div>
  ) : null;

  if (variant === 'section') {
    return (
      <section
        id="missions-section"
        aria-labelledby="missions-section-heading"
        className="py-12 sm:py-16 border-b border-white/15 bg-[#070B16]/90 scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <RevealOnScroll distancePx={16}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2
                  id="missions-section-heading"
                  className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[0.06em] text-[#38BDF8]"
                >
                  Space Missions
                </h2>
                <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
                  Plain-English briefs on ISRO and international missions—what each spacecraft does,
                  where it flies, and why it matters.
                </p>
              </div>

              <a
                href={ROUTES.missions}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>All Missions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </RevealOnScroll>

          {filterBarElement}
          {filterContextBanner}
          {cardsGridElement}

          {!isFiltered && filteredMissions.length > 6 && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllInSection((prev) => !prev)}
                className="cosmic-cta-magenta cursor-pointer"
              >
                <span>
                  {showAllInSection
                    ? 'Show featured 6 missions'
                    : `Show all ${filteredMissions.length} missions`}
                </span>
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="pb-20">
      <OuterSpacePageBanner
        title="Space Missions"
        subtitle="Clear, plain-English guides to Indian (ISRO) and international missions across Earth orbit, the Moon, Mars, and deep space."
        headingId="missions-page-heading"
      />

      <section
        aria-label="Filterable space missions"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-4 space-y-6"
      >
        {filterBarElement}
        {filterContextBanner}
        {cardsGridElement}
      </section>
    </div>
  );
}
