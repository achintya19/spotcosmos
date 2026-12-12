import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  NAV_CATEGORIES,
  SPACE_TOPICS,
  type CategoryId,
  type GalleryPlate,
} from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { ResilientImage } from './ResilientImage';
import { TopicDiagram } from './TopicDiagram';
import { RevealOnScroll } from './MotionPrimitives';

interface CategoryPageProps {
  categoryId: CategoryId;
  onInspectPlate: (plate: GalleryPlate) => void;
}

export function CategoryPage({ categoryId }: CategoryPageProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const category = useMemo(
    () => NAV_CATEGORIES.find((c) => c.id === categoryId) ?? NAV_CATEGORIES[0],
    [categoryId]
  );

  const categoryTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SPACE_TOPICS.filter((topic) => {
      if (topic.categoryId !== categoryId) return false;
      if (DUPLICATE_TOPIC_IDS.has(topic.id)) return false;
      if (!query) return true;
      return (
        topic.title.toLowerCase().includes(query) ||
        topic.subtitle.toLowerCase().includes(query) ||
        topic.subTopicLabel.toLowerCase().includes(query)
      );
    });
  }, [categoryId, searchQuery]);

  return (
    <div className="pb-20">
      <OuterSpacePageBanner
        title={category.label}
        subtitle={category.shortDescription}
        headingId="category-page-heading"
      >
        {categoryId === 'solar-system' && (
          <a href={ROUTES.solarSystem3D} className="cosmic-cta-magenta">
            <span>Open 3D Solar System</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </OuterSpacePageBanner>

      <section aria-labelledby="discipline-posts-heading" className="pt-4 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 pb-4 border-b border-white/20">
            <h2
              id="discipline-posts-heading"
              className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.06em] text-[#38BDF8]"
            >
              Articles ({categoryTopics.length})
            </h2>

            <div className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-sky-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${category.label.toLowerCase()}...`}
                aria-label={`Filter ${category.label} articles`}
                className="w-full min-h-[40px] pl-10 pr-9 py-2 text-sm text-white placeholder:text-slate-500 bg-[#080C17] border border-white/30 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {categoryTopics.length === 0 ? (
            <div className="cosmic-card p-8 sm:p-10 text-center">
              <p className="font-display text-lg font-bold text-white">
                No matching articles found
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 cosmic-cta-magenta cursor-pointer"
              >
                <span>Show all {category.label}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categoryTopics.map((topic, idx) => {
                const subTopicMeta = category.subTopics.find((sub) => sub.id === topic.id);
                const briefExplanation = subTopicMeta?.summary ?? topic.subtitle;
                const keyTakeaway = topic.keyFindings[0];

                return (
                  <RevealOnScroll key={topic.id} delayMs={Math.min(idx, 5) * 45} distancePx={16}>
                    <a
                      href={ROUTES.topic(topic.id)}
                      className="cosmic-card card-interactive group h-full overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
                    >
                      <div>
                        {topic.image ? (
                          <div className="relative h-40 overflow-hidden bg-[#070B16]/90">
                            <ResilientImage
                              src={topic.image}
                              alt={topic.title}
                              fallbackTitle={topic.title}
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          </div>
                        ) : (
                          <TopicDiagram
                            type={topic.diagramType ?? 'orbit'}
                            coordinates={topic.coordinates}
                          />
                        )}

                        <div className="p-5 space-y-3">
                          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                            {topic.subTopicLabel}
                          </div>

                          <h3 className="font-display text-base sm:text-[17px] font-semibold text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                            {topic.title}
                          </h3>

                          <p className="text-xs sm:text-[13px] text-[#E6EFF7] leading-relaxed">
                            {briefExplanation}
                          </p>

                          {keyTakeaway && (
                            <div className="border-l-2 border-white/40 bg-[#070B16]/50 px-3 py-2">
                              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8] mb-0.5">
                                Key Highlight
                              </span>
                              <p className="text-xs text-slate-200 leading-relaxed">
                                {keyTakeaway}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-3 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[11px] font-mono tabular-nums text-slate-300">
                          {topic.readTime}
                        </span>
                        <span className="inline-flex items-center gap-1 font-display font-medium text-xs text-[#CCFF00]">
                          <span>Read Guide</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </a>
                  </RevealOnScroll>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
