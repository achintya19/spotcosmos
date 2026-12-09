import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  GALLERY_PLATES,
  NAV_CATEGORIES,
  SPACE_TOPICS,
  type CategoryId,
  type GalleryPlate,
} from '../data/spaceData';
import { ROUTES } from '../lib/routes';
import { ResilientImage } from './ResilientImage';
import { TopicDiagram } from './TopicDiagram';
import { SolarSystemExplorer } from './SolarSystemExplorer';
import { LiveOrbitalMonitor } from './LiveOrbitalMonitor';
import { ParallaxLayer, RevealOnScroll } from './MotionPrimitives';

interface CategoryPageProps {
  categoryId: CategoryId;
  onInspectPlate: (plate: GalleryPlate) => void;
}

export function CategoryPage({ categoryId, onInspectPlate }: CategoryPageProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCompanionTool, setShowCompanionTool] = useState<boolean>(false);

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

  const companionLabel =
    categoryId === 'solar-system'
      ? 'Interactive Planet Guide'
      : categoryId === 'human-spaceflight'
        ? 'Live ISS & Moon Tracker'
        : 'Related Deep-Space Photos';

  return (
    <div className="pb-16">
      {/* Simple Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#070B14]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <a
              href={ROUTES.home}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-emerald-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </a>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
            <span className="text-emerald-400 font-medium">{category.label}</span>
          </div>

          <span className="text-slate-400">{category.subTopics.length} articles</span>
        </div>
      </div>

      {/* Crisp Glowing White Category Header Card */}
      <header className="pt-8 sm:pt-10 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ParallaxLayer speed={-0.03} maxOffsetPx={12}>
            <div className="cosmic-card-glow overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8 p-5 sm:p-8 flex flex-col justify-center">
                <h1
                  className="font-display text-2xl sm:text-4xl font-bold text-[#141A3B] leading-[1.15]"
                  style={{ textWrap: 'balance' }}
                >
                  {category.label}
                </h1>
                <p className="text-sm sm:text-base text-[#4B556B] mt-3 leading-relaxed max-w-2xl">
                  {category.shortDescription}
                </p>

                {categoryId === 'solar-system' && (
                  <div className="mt-5">
                    <a href={ROUTES.solarSystem3D} className="cosmic-cta-magenta">
                      <span>Open 3D Solar System</span>
                      <span aria-hidden="true">▸</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 p-4 sm:p-5 lg:pl-0 flex items-center">
                <div className="relative w-full h-40 lg:h-44 rounded-[3px] overflow-hidden bg-slate-950 border border-slate-200">
                  <ResilientImage
                    src={category.featuredImage}
                    alt={category.label}
                    fallbackTitle={category.label}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </ParallaxLayer>
        </div>
      </header>

      {/* Clean Articles Grid with Simple Filter */}
      <section aria-labelledby="discipline-posts-heading" className="pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2
              id="discipline-posts-heading"
              className="font-display text-xl sm:text-2xl font-semibold text-white"
            >
              Articles in {category.label}
            </h2>

            <div className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${category.label.toLowerCase()}...`}
                aria-label={`Filter ${category.label} articles`}
                className="w-full pl-10 pr-9 py-2 text-sm text-slate-100 placeholder:text-slate-500 bg-[#0B101D] border border-white/15 rounded-[2px] focus:outline-none focus:ring-2 focus:ring-[#7AA2E3] focus:border-[#7AA2E3]"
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
              <p className="font-display text-lg font-bold text-[#141A3B]">
                No matching articles found
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 cosmic-cta-magenta cursor-pointer"
              >
                <span>Show all {category.label}</span>
                <span aria-hidden="true">▸</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categoryTopics.map((topic, idx) => (
                <RevealOnScroll key={topic.id} delayMs={Math.min(idx, 5) * 45} distancePx={16}>
                  <a
                    href={ROUTES.topic(topic.id)}
                    className="cosmic-card card-interactive group h-full overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
                  >
                    <div>
                      {topic.image ? (
                        <div className="relative h-36 sm:h-40 overflow-hidden bg-slate-950">
                          <ResilientImage
                            src={topic.image}
                            alt={topic.title}
                            fallbackTitle={topic.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                          />
                        </div>
                      ) : (
                        <TopicDiagram
                          type={topic.diagramType ?? 'orbit'}
                          coordinates={topic.coordinates}
                        />
                      )}

                      <div className="p-4 sm:p-5">
                        <h3 className="font-display text-base sm:text-[17px] font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                          <span>{topic.title}</span>
                          <span aria-hidden="true" className="ml-1.5 text-[#D91B8C] text-xs">
                            ▸
                          </span>
                        </h3>

                        <p className="text-xs sm:text-[13px] text-[#4B556B] mt-2 leading-relaxed line-clamp-2">
                          {topic.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="cosmic-tag-rose">{topic.subTopicLabel}</span>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500">
                          {topic.readTime}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-display font-bold text-[11px] text-[#D91B8C]">
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </a>
                </RevealOnScroll>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Optional Expandable Companion Module (Keeps Page Clean Until Requested) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-white/10">
        <button
          type="button"
          onClick={() => setShowCompanionTool((prev) => !prev)}
          aria-expanded={showCompanionTool}
          className="cosmic-card w-full px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer hover:bg-slate-50"
        >
          <div>
            <div className="font-display text-base font-bold text-[#141A3B]">{companionLabel}</div>
            <p className="text-xs text-[#4B556B] mt-0.5">
              {showCompanionTool ? 'Click to hide extra tools' : 'Click to open extra interactive view'}
            </p>
          </div>
          {showCompanionTool ? (
            <ChevronUp className="w-4 h-4 text-[#D91B8C] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#D91B8C] shrink-0" />
          )}
        </button>

        {showCompanionTool && (
          <div className="mt-6">
            {categoryId === 'solar-system' && <SolarSystemExplorer />}
            {categoryId === 'human-spaceflight' && <LiveOrbitalMonitor />}
            {(categoryId === 'deep-universe' ||
              categoryId === 'observatories' ||
              categoryId === 'missions') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {GALLERY_PLATES.slice(
                  categoryId === 'missions' ? 1 : categoryId === 'observatories' ? 4 : 0,
                  categoryId === 'missions' ? 5 : categoryId === 'observatories' ? 8 : 4
                ).map((plate) => (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => onInspectPlate(plate)}
                    className="cosmic-card card-interactive group text-left overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div className="w-full">
                      <div className="relative h-36 overflow-hidden bg-slate-950">
                        <ResilientImage
                          src={plate.image}
                          alt={plate.title}
                          fallbackTitle={plate.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors">
                          <span>{plate.title}</span>
                          <span aria-hidden="true" className="ml-1 text-[#D91B8C] text-[11px]">
                            ▸
                          </span>
                        </h3>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-200 w-full">
                      <span className="cosmic-tag-rose truncate max-w-full">{plate.subject}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
