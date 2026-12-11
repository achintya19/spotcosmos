import { Filter, Rocket, RotateCcw, Search, X } from 'lucide-react';
import {
  MISSION_DESTINATION_OPTIONS,
  MISSION_PROGRAM_OPTIONS,
  MISSION_STATUS_OPTIONS,
  type MissionDestination,
  type MissionProgram,
  type MissionStatus,
} from '../../data/missionsData';
import type {
  DestinationFilter,
  MissionSort,
  ProgramFilter,
  StatusFilter,
} from './missionHelpers';

interface MissionsFilterBarProps {
  variant: 'page' | 'section';
  programFilter: ProgramFilter;
  statusFilter: StatusFilter;
  destinationFilter: DestinationFilter;
  searchQuery: string;
  sortOrder: MissionSort;
  isFiltered: boolean;
  displayedCount: number;
  matchingCount: number;
  countsByProgram: Record<MissionProgram, number>;
  countsByStatus: Record<MissionStatus, number>;
  countsByDestination: Record<MissionDestination, number>;
  onProgramChange: (program: ProgramFilter) => void;
  onStatusChange: (status: StatusFilter) => void;
  onDestinationChange: (destination: DestinationFilter) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: MissionSort) => void;
  onReset: () => void;
}

export function MissionsFilterBar({
  variant,
  programFilter,
  statusFilter,
  destinationFilter,
  searchQuery,
  sortOrder,
  isFiltered,
  displayedCount,
  matchingCount,
  countsByProgram,
  countsByStatus,
  countsByDestination,
  onProgramChange,
  onStatusChange,
  onDestinationChange,
  onSearchChange,
  onSortChange,
  onReset,
}: MissionsFilterBarProps) {
  return (
    <div className="cosmic-card p-4 sm:p-5 space-y-4">
      {/* Top Row: Indian (ISRO) vs International Tabs + Mission Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/20">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-1.5 font-display text-[10px] font-medium uppercase tracking-[0.18em] text-[#DBE6F0]">
            <Rocket className="w-3 h-3 text-[#CCFF00]" />
            <span>Space Program</span>
          </div>
          <div
            role="group"
            aria-label="Filter missions by space program"
            className="nav-tab-bar max-w-full overflow-x-auto no-scrollbar"
          >
            {(['All', ...MISSION_PROGRAM_OPTIONS] as ProgramFilter[]).map((program) => {
              const active = programFilter === program;
              const count =
                program === 'All'
                  ? countsByProgram['Indian (ISRO)'] + countsByProgram.International
                  : countsByProgram[program];
              return (
                <button
                  key={program}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onProgramChange(program)}
                  className="nav-tab-item"
                >
                  <span>{program === 'All' ? 'All Programs' : program}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      active ? 'text-[#CCFF00]' : 'text-white/55'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Mission / Vehicle / Agency Search */}
        <div className="w-full lg:w-80">
          <label htmlFor={`missions-search-${variant}`} className="sr-only">
            Search Indian and international missions
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`missions-search-${variant}`}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Chandrayaan, Gaganyaan, LVM3, Artemis…"
              className="w-full pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/50 bg-[#141414]/95 border border-white/35 rounded-none focus:outline-none focus:border-[#CCFF00]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear mission search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Middle Row: Status & Destination Filter Groups */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-1.5 font-display text-[10px] font-medium uppercase tracking-[0.18em] text-[#DBE6F0]">
            <Filter className="w-3 h-3 text-[#CCFF00]" />
            <span>Mission Status</span>
          </div>
          <div
            role="group"
            aria-label="Filter missions by status"
            className="nav-tab-bar max-w-full overflow-x-auto no-scrollbar"
          >
            {(['All', ...MISSION_STATUS_OPTIONS] as StatusFilter[]).map((status) => {
              const active = statusFilter === status;
              const count =
                status === 'All'
                  ? countsByStatus.Active + countsByStatus.Upcoming + countsByStatus.Completed
                  : countsByStatus[status];
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStatusChange(status)}
                  className="nav-tab-item"
                >
                  <span>{status}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      active ? 'text-[#CCFF00]' : 'text-white/55'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 min-w-0">
          <div className="font-display text-[10px] font-medium uppercase tracking-[0.18em] text-[#DBE6F0]">
            Destination
          </div>
          <div
            role="group"
            aria-label="Filter missions by destination"
            className="nav-tab-bar max-w-full overflow-x-auto no-scrollbar"
          >
            {(['All', ...MISSION_DESTINATION_OPTIONS] as DestinationFilter[]).map((dest) => {
              const active = destinationFilter === dest;
              const count =
                dest === 'All'
                  ? countsByDestination.Moon +
                    countsByDestination.Mars +
                    countsByDestination['Deep Space'] +
                    countsByDestination['Earth Orbit']
                  : countsByDestination[dest];
              return (
                <button
                  key={dest}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onDestinationChange(dest)}
                  className="nav-tab-item"
                >
                  <span>{dest}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      active ? 'text-[#CCFF00]' : 'text-white/55'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Utility Strip: Result Count, Sort & Reset */}
      <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-[#DBE6F0] font-mono tabular-nums">
          Showing <span className="text-white font-semibold">{displayedCount}</span> of{' '}
          <span className="text-white font-semibold">{matchingCount}</span> matching{' '}
          {matchingCount === 1 ? 'mission' : 'missions'}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-[#DBE6F0]">
            <span className="font-display text-[10px] uppercase tracking-[0.14em]">Sort:</span>
            <select
              value={sortOrder}
              onChange={(e) => onSortChange(e.target.value as MissionSort)}
              aria-label="Sort missions"
              className="px-2.5 py-1.5 text-xs font-medium text-white bg-[#141414] border border-white/35 rounded-none focus:outline-none focus:border-[#CCFF00] cursor-pointer"
            >
              <option value="newest">Newest Launch First</option>
              <option value="oldest">Oldest Launch First</option>
              <option value="alpha">Mission Name (A–Z)</option>
            </select>
          </label>

          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#111111] bg-white hover:bg-[#CCFF00] border border-white hover:border-[#CCFF00] rounded-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
