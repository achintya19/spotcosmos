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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card-glow w-full max-w-4xl max-h-[90dvh] overflow-y-auto overscroll-contain text-[#141A3B]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="min-w-0">
            <h2
              id="schedule-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#141A3B]"
            >
              Launch &amp; Celestial Schedule
            </h2>
            <p className="text-xs text-[#4B556B] mt-0.5">
              Orbital launch windows, deep-space milestones, and global night-sky events
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close launch schedule"
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-[3px] border border-slate-200 text-slate-500 hover:text-[#141A3B] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 bg-white">
          <div className="flex items-center gap-2 mb-5 overflow-x-auto no-scrollbar pb-1">
            {(['All', 'Launch', 'Celestial', 'Milestone'] as FilterCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === cat
                    ? 'bg-[#D91B8C] text-white'
                    : 'bg-slate-100 text-[#4B556B] hover:text-[#141A3B] hover:bg-slate-200'
                }`}
              >
                {cat === 'All' ? 'All Events' : `${cat}s`}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {filteredEvents.map((evt) => (
              <div
                key={evt.id}
                className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-6 items-start"
              >
                <div className="md:col-span-3 font-mono tabular-nums">
                  <div className="text-sm font-bold text-[#141A3B]">{evt.date}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{evt.windowUtc}</div>
                </div>
                <div className="md:col-span-6">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="cosmic-tag-rose">{evt.category}</span>
                    <span className="text-xs font-semibold text-[#141A3B]">{evt.agency}</span>
                  </div>
                  <div className="font-display text-base font-bold text-[#141A3B] mt-1">
                    {evt.title}
                    <span aria-hidden="true" className="text-[#D91B8C] ml-1">
                      ▸
                    </span>
                  </div>
                  <p className="text-xs text-[#4B556B] mt-1 leading-relaxed">{evt.summary}</p>
                </div>
                <div className="md:col-span-3 md:text-right text-xs font-medium text-slate-500">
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
