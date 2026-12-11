import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  GLOBAL_SEARCH_INDEX,
  SEARCH_GROUP_FILTERS,
  searchAllSiteObjects,
  type GlobalSearchItem,
  type SearchObjectGroup,
} from '../../lib/globalSearch';
import { ResilientImage } from '../ResilientImage';

const SAMPLE_SEARCH_TERMS = ['Saturn', 'Mars', 'Apollo', 'Orion', 'Pluto', 'Moon'] as const;

interface ExploreGlobalSearchProps {
  onAction: (item: GlobalSearchItem) => void;
}

export function ExploreGlobalSearch({ onAction }: ExploreGlobalSearchProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchGroupFilter, setSearchGroupFilter] = useState<'all' | SearchObjectGroup>('all');
  const [showAllResults, setShowAllResults] = useState<boolean>(false);

  const searchResult = useMemo(
    () => searchAllSiteObjects(searchQuery, searchGroupFilter),
    [searchQuery, searchGroupFilter]
  );

  const visibleItems = showAllResults ? searchResult.items : searchResult.items.slice(0, 9);

  const clearSearch = () => {
    setSearchQuery('');
    setSearchGroupFilter('all');
    setShowAllResults(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="w-4 h-4 text-sky-400/85 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setSearchGroupFilter('all');
            setShowAllResults(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') clearSearch();
          }}
          placeholder={`Search ${GLOBAL_SEARCH_INDEX.length} planets, missions, stars, and guides...`}
          aria-label="Search all objects across all pages"
          className="w-full h-12 pl-11 pr-10 text-sm text-white placeholder:text-slate-400 bg-[#141414]/95 border border-white/35 rounded-none focus:outline-none focus:border-[#CCFF00] transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {searchQuery.trim().length > 0 && (
        <div aria-live="polite" className="mt-5 text-left cosmic-card-glow p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
            <p className="text-xs font-semibold text-white">
              {searchResult.totalMatches > 0
                ? `${searchResult.totalMatches} results for “${searchQuery.trim()}”`
                : `No matches found for “${searchQuery.trim()}”`}
            </p>
            <button
              type="button"
              onClick={clearSearch}
              className="text-xs font-medium text-sky-300 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>

          {searchResult.totalMatches > 1 && (
            <div
              role="tablist"
              aria-label="Filter search results by section"
              className="nav-tab-bar w-full overflow-x-auto no-scrollbar mb-4"
            >
              {SEARCH_GROUP_FILTERS.map((filterTab) => {
                const count =
                  filterTab.id === 'all'
                    ? searchResult.totalMatches
                    : searchResult.countsByGroup[filterTab.id] ?? 0;
                if (filterTab.id !== 'all' && count === 0) return null;
                const active = searchGroupFilter === filterTab.id;
                return (
                  <button
                    key={filterTab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSearchGroupFilter(filterTab.id);
                      setShowAllResults(false);
                    }}
                    className="nav-tab-item text-xs"
                  >
                    {filterTab.label} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {visibleItems.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleItems.map((item) => {
                  const cardInner = (
                    <>
                      {item.image && (
                        <div className="w-11 h-11 rounded-none overflow-hidden border border-white/40 bg-[#122436] shrink-0">
                          <ResilientImage
                            src={item.image}
                            alt={item.title}
                            fallbackTitle={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-[#C7DCEB] truncate">
                          {item.pageLabel}
                        </div>
                        <div className="text-sm font-semibold text-white group-hover:text-[#CCFF00] truncate mt-0.5 transition-colors">
                          {item.title}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/60 group-hover:text-[#CCFF00] shrink-0" />
                    </>
                  );

                  const cardClasses =
                    'group p-3 rounded-none border border-white/45 hover:border-white bg-[#182E43]/85 flex items-center gap-3 text-left cursor-pointer transition-colors';

                  if (item.action.type === 'navigate') {
                    return (
                      <a key={item.id} href={item.action.href} className={cardClasses}>
                        {cardInner}
                      </a>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onAction(item)}
                      className={cardClasses}
                    >
                      {cardInner}
                    </button>
                  );
                })}
              </div>

              {searchResult.items.length > 9 && (
                <div className="mt-4 pt-3 border-t border-white/10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllResults((prev) => !prev)}
                    className="cosmic-cta-magenta cursor-pointer"
                  >
                    {showAllResults
                      ? 'Show fewer results'
                      : `Show all ${searchResult.items.length} results`}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Try:</span>
              {SAMPLE_SEARCH_TERMS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setSearchQuery(sample);
                    setSearchGroupFilter('all');
                  }}
                  className="px-2.5 py-1 rounded-none border border-white/35 text-white hover:bg-[#CCFF00] hover:border-[#CCFF00] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
