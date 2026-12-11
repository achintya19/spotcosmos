import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  SCALE_MILESTONES,
  type ScaleMilestone,
  type ScaleSourceCategory,
} from '../../data/scaleOfSpaceData';

type PickerFilter = 'all' | ScaleSourceCategory;

interface ScaleQuickPickerProps {
  activeId: string;
  onSelect: (milestone: ScaleMilestone) => void;
  onClose: () => void;
}

const CATEGORY_TEXT_ACCENT: Record<ScaleSourceCategory, string> = {
  animals: 'text-emerald-300',
  landmarks: 'text-amber-300',
  space: 'text-cyan-300',
};

export function ScaleQuickPicker({
  activeId,
  onSelect,
  onClose,
}: ScaleQuickPickerProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PickerFilter>('all');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const counts = useMemo(() => {
    let animals = 0;
    let landmarks = 0;
    let space = 0;
    for (const m of SCALE_MILESTONES) {
      if (m.sourceCategory === 'animals') animals++;
      else if (m.sourceCategory === 'landmarks') landmarks++;
      else space++;
    }
    return { all: SCALE_MILESTONES.length, animals, landmarks, space };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCALE_MILESTONES.filter((m) => {
      if (filter !== 'all' && m.sourceCategory !== filter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.sourceLabel.toLowerCase().includes(q) ||
        m.realmLabel.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const tabs: { id: PickerFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'animals', label: 'Animals & Nature', count: counts.animals },
    { id: 'landmarks', label: 'Landmarks & Engineering', count: counts.landmarks },
    { id: 'space', label: 'Space & Science', count: counts.space },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scale-picker-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#050814]/76 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#0B1022]/96 backdrop-blur-2xl shadow-2xl overflow-hidden max-h-[84dvh] flex flex-col">
        {/* Vibrant Professional Top Accent Bar */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-amber-400 shrink-0"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-white/10">
          <div>
            <h2
              id="scale-picker-title"
              className="font-display text-lg font-bold text-white leading-tight"
            >
              Jump to Any Real-Life Object
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              50 verified milestones spanning nature, landmarks, planets, stars, and galaxies
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close object directory"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="px-5 py-3.5 border-b border-white/10 space-y-3 bg-[#080C1B]/50">
          <div className="relative">
            <Search className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Blue Whale, Eiffel Tower, Pluto, UY Scuti, Earth..."
              className="w-full h-10 pl-10 pr-3 rounded-xl border border-white/15 bg-[#0B1022] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 transition-colors"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter objects by category"
            className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/10 overflow-x-auto"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`flex-1 min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-white border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Directory List */}
        <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-white/[0.06] px-3 py-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No objects matched &ldquo;{query}&rdquo;. Try &ldquo;Whale&rdquo;, &ldquo;Eiffel&rdquo;, or &ldquo;Pluto&rdquo;.
            </div>
          ) : (
            filtered.map((m) => {
              const isCurrent = m.id === activeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelect(m);
                    onClose();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-cyan-500/15 text-white'
                      : 'hover:bg-white/[0.05] text-slate-200'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: m.accentColor,
                        boxShadow: `0 0 10px ${m.accentColor}`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white truncate">
                          {m.name}
                        </span>
                        <span
                          className={`text-[11px] font-medium whitespace-nowrap ${CATEGORY_TEXT_ACCENT[m.sourceCategory]}`}
                        >
                          {m.sourceLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {m.realmLabel}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0">
                    {m.displayDiameter.split(' (')[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
