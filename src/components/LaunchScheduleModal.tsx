import { useState } from 'react';
import { X } from 'lucide-react';
import { UPCOMING_EVENTS, type SpaceEvent } from '../data/spaceData';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';

interface LaunchScheduleModalProps {
  open: boolean;
  onClose: () => void;
}

type FilterCategory = 'All' | SpaceEvent['category'];

export function LaunchScheduleModal({ open, onClose }: LaunchScheduleModalProps) {
  const [filter, setFilter] = useState<FilterCategory>('All');

  useDismissibleLayer({ enabled: open, onDismiss: onClose });

  if (!open) return null;

  const filteredEvents =
    filter === 'All'
      ? UPCOMING_EVENTS
      : UPCOMING_EVENTS.filter((event) => event.category === filter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040712]/82 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card-glow w-full max-w-4xl max-h-[90dvh] overflow-y-auto overscroll-contain text-white"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-white/20 bg-[#1B3146]/95 backdrop-blur-md">
          <div className="min-w-0">
            <h2
              id="schedule-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-white"
            >
              Launch &amp; Celestial Schedule
            </h2>
            <p className="text-xs text-[#DBE6F0] mt-0.5">
              Orbital launch windows, deep-space milestones, and global night-sky events
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close launch schedule"
            className="inline-flex items-center justify-center w-10 h-10 rounded-none border border-white/40 text-white/80 hover:text-white hover:border-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div
            role="tablist"
            aria-label="Filter launch and celestial events"
            className="nav-tab-bar w-full overflow-x-auto no-scrollbar mb-5"
          >
            {(['All', 'Launch', 'Celestial', 'Milestone'] as FilterCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className="nav-tab-item"
              >
                {cat === 'All' ? 'All Events' : `${cat}s`}
              </button>
            ))}
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {filteredEvents.map((evt) => (
              <div
                key={evt.id}
                className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-6 items-start"
              >
                <div className="md:col-span-3 font-mono tabular-nums">
                  <div className="text-sm font-semibold text-white">{evt.date}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{evt.windowUtc}</div>
                </div>
                <div className="md:col-span-6">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-sky-300 font-semibold">{evt.category}</span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-300 font-medium">{evt.agency}</span>
                  </div>
                  <div className="font-display text-lg font-bold text-white mt-1">
                    {evt.title}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{evt.summary}</p>
                </div>
                <div className="md:col-span-3 md:text-right text-xs text-slate-400">
                  {evt.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
