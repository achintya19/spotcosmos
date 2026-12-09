import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Expand,
  GraduationCap,
  Layers,
} from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  NAV_CATEGORIES,
  SPACE_TOPICS,
  type GalleryPlate,
  type SpaceTopic,
} from '../data/spaceData';
import { getTopicEnrichment } from '../data/topicEnrichments';
import { ROUTES } from '../lib/routes';
import { ResilientImage } from './ResilientImage';
import { TopicDiagram } from './TopicDiagram';

interface TopicDetailPageProps {
  topic?: SpaceTopic;
  topicId?: string;
  onInspectPlate: (plate: GalleryPlate) => void;
}

type ReadingTab = 'overview' | 'deep-dive' | 'gallery';

export function TopicDetailPage({
  topic: topicProp,
  topicId,
  onInspectPlate,
}: TopicDetailPageProps) {
  const [activeTab, setActiveTab] = useState<ReadingTab>('overview');

  const topic =
    topicProp ??
    (topicId ? SPACE_TOPICS.find((item) => item.id === topicId) : undefined) ??
    SPACE_TOPICS[0];

  const enrichment = getTopicEnrichment(topic.id, topic.categoryId);
  const parentCategory =
    NAV_CATEGORIES.find((cat) => cat.id === topic.categoryId) ?? NAV_CATEGORIES[0];

  const siblingTopics = parentCategory.subTopics
    .map((sub) => SPACE_TOPICS.find((item) => item.id === sub.id))
    .filter((item): item is SpaceTopic => Boolean(item));

  const excludedRelatedIds = new Set<string>([
    topic.id,
    ...siblingTopics.map((s) => s.id),
    ...DUPLICATE_TOPIC_IDS,
  ]);

  const primaryRelated = topic.relatedIds
    .filter((id) => !excludedRelatedIds.has(id))
    .map((id) => SPACE_TOPICS.find((item) => item.id === id))
    .filter((item): item is SpaceTopic => Boolean(item));

  const relatedTopics: SpaceTopic[] = [...primaryRelated];
  if (relatedTopics.length < 3) {
    const usedIds = new Set<string>([...excludedRelatedIds, ...relatedTopics.map((r) => r.id)]);
    for (const candidate of SPACE_TOPICS) {
      if (relatedTopics.length >= 3) break;
      if (candidate.categoryId === topic.categoryId || usedIds.has(candidate.id)) continue;
      relatedTopics.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  const openHeroLightbox = () => {
    if (!topic.image) return;
    onInspectPlate({
      id: `hero-${topic.id}`,
      title: topic.title,
      subject: `${topic.categoryLabel} · ${topic.subTopicLabel}`,
      instrument: enrichment.academicTrack,
      wavelength: topic.date,
      coordinates: topic.coordinates,
      dateCaptured: topic.date,
      image: topic.image,
      description: topic.imageCaption ?? topic.subtitle,
    });
  };

  return (
    <article className="pb-20">
      {/* Simple Top Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#070B14]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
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
            <a
              href={ROUTES.category(topic.categoryId)}
              className="text-slate-300 hover:text-emerald-300 transition-colors"
            >
              {topic.categoryLabel}
            </a>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
            <span className="text-emerald-400 font-medium">{topic.subTopicLabel}</span>
          </div>

          <span className="text-slate-400 font-mono tabular-nums">{topic.readTime}</span>
        </div>
      </div>

      {/* Focused Editorial Masthead */}
      <header className="pt-10 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <a
                href={ROUTES.category(topic.categoryId)}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                {topic.categoryLabel}
              </a>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{topic.date}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{topic.readTime}</span>
            </div>

            <h1
              className="font-display text-3xl sm:text-5xl font-semibold text-white mt-3 leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              {topic.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mt-4 leading-relaxed">
              {topic.subtitle}
            </p>
          </div>

          {/* 4 Key Figures Glowing White Strip */}
          <div className="mt-7 cosmic-card-glow overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 gap-px bg-slate-200 lg:bg-white lg:gap-0 lg:divide-x divide-slate-200">
            {topic.specs.map((spec) => (
              <div key={spec.label} className="bg-white px-4 sm:px-5 py-4">
                <div className="text-xs font-medium text-[#4B556B]">{spec.label}</div>
                <div className="font-mono tabular-nums mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-lg sm:text-xl font-bold text-[#141A3B]">{spec.value}</span>
                  {spec.unit && (
                    <span className="text-xs text-[#D91B8C] font-semibold">{spec.unit}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Framed Lead Photograph */}
          {topic.image && (
            <figure className="mt-7 max-w-3xl cosmic-card overflow-hidden">
              <div className="relative h-[200px] sm:h-[260px] w-full overflow-hidden bg-slate-950">
                <ResilientImage
                  src={topic.image}
                  alt={topic.title}
                  fallbackTitle={topic.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={openHeroLightbox}
                  className="absolute bottom-3.5 right-3.5 cosmic-cta-magenta cursor-pointer shadow-lg"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>Zoom photo</span>
                </button>
              </div>
              {topic.imageCaption && (
                <figcaption className="px-4 sm:px-5 py-3 text-xs text-[#4B556B] border-t border-slate-200 bg-white">
                  {topic.imageCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </header>

      {/* Main Content with Calm Tabbed Reading Modes */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Choose Reading Depth Instead of One Massive Scroll Wall */}
          <div className="lg:col-span-8 space-y-6">
            <div
              role="tablist"
              aria-label="Article sections"
              className="flex sm:inline-flex w-full sm:w-auto items-stretch overflow-x-auto no-scrollbar border border-white/[0.12] divide-x divide-white/[0.1] rounded-[2px] bg-[#070A12]/95"
            >
              {(
                [
                  { id: 'overview', label: 'Overview & Key Facts', icon: BookOpen },
                  { id: 'deep-dive', label: 'Deep Dive & Study Notes', icon: GraduationCap },
                  {
                    id: 'gallery',
                    label: `Photos (${enrichment.galleryImages.length})`,
                    icon: Layers,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 font-display text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#324D7C] text-white font-semibold'
                        : 'text-white/80 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7AA2E3]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Calm Readable Overview + Key Findings */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="cosmic-card p-5 sm:p-8 space-y-5">
                  <p className="text-base sm:text-lg font-medium text-[#141A3B] leading-relaxed">
                    {topic.leadParagraph}
                  </p>
                  {topic.bodyParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-sm sm:text-base text-[#4B556B] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="cosmic-card p-5 sm:p-8">
                  <h2 className="font-display text-xl font-bold text-[#141A3B] mb-4">
                    Key Takeaways
                  </h2>
                  <ol className="space-y-3">
                    {topic.keyFindings.map((finding, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3.5 py-2.5 border-b border-slate-200 last:border-b-0"
                      >
                        <span className="font-mono tabular-nums text-sm font-bold text-[#D91B8C] shrink-0 mt-0.5">
                          {idx + 1}.
                        </span>
                        <span className="text-sm text-[#4B556B] leading-relaxed">{finding}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveTab('deep-dive')}
                      className="cosmic-cta-magenta cursor-pointer"
                    >
                      <span>Open Deep Dive &amp; Study Notes</span>
                      <span aria-hidden="true">▸</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Deep Dive Science + Study Concepts + Schematic */}
            {activeTab === 'deep-dive' && (
              <div className="space-y-6">
                <div className="cosmic-card p-5 sm:p-8 space-y-6">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A3B]">
                    In-Depth Science &amp; Mission Context
                  </h2>

                  {enrichment.deepDiveSections.map((section, idx) => (
                    <div
                      key={section.heading}
                      className={idx > 0 ? 'pt-5 border-t border-slate-200' : ''}
                    >
                      <h3 className="font-display text-lg font-bold text-[#141A3B]">
                        {section.heading}
                      </h3>
                      <p className="text-sm sm:text-base text-[#4B556B] leading-relaxed mt-2">
                        {section.content}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="cosmic-card p-5 sm:p-8">
                  <h2 className="font-display text-xl font-bold text-[#141A3B] mb-4">
                    Key Terms &amp; Study Concepts
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {enrichment.studyConcepts.map((concept) => (
                      <div
                        key={concept.term}
                        className="p-4 rounded-[3px] border border-slate-200 bg-slate-50"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#141A3B]">
                            {concept.term}
                          </h3>
                          {concept.formulaOrTag && (
                            <span className="cosmic-tag-rose font-mono tabular-nums">
                              {concept.formulaOrTag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4B556B] leading-relaxed mt-2">
                          {concept.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cosmic-card overflow-hidden">
                  <div className="px-5 py-3 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#141A3B]">
                    Reference Diagram
                  </div>
                  <TopicDiagram
                    type={topic.diagramType ?? 'orbit'}
                    coordinates={topic.coordinates}
                  />
                </div>
              </div>
            )}

            {/* Tab 3: Photo Plates */}
            {activeTab === 'gallery' && (
              <div className="cosmic-card p-5 sm:p-8">
                <div className="mb-5">
                  <h2 className="font-display text-xl font-bold text-[#141A3B]">
                    Curated Photography
                  </h2>
                  <p className="text-xs text-[#4B556B] mt-1">
                    Click any photo to inspect it in full resolution.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {enrichment.galleryImages.map((plate) => (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() =>
                        onInspectPlate({
                          id: plate.id,
                          title: plate.title,
                          subject: `${topic.categoryLabel} · ${topic.subTopicLabel}`,
                          instrument: enrichment.academicTrack,
                          wavelength: plate.tag,
                          coordinates: topic.coordinates,
                          dateCaptured: topic.date,
                          image: plate.image,
                          description: plate.caption,
                        })
                      }
                      className="group text-left rounded-[3px] overflow-hidden border border-slate-200 hover:border-[#D91B8C] bg-slate-50 transition-colors flex flex-col cursor-pointer"
                    >
                      <div className="relative h-28 w-full overflow-hidden bg-slate-950">
                        <ResilientImage
                          src={plate.image}
                          alt={plate.title}
                          fallbackTitle={plate.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-3.5">
                        <h3 className="font-display text-sm font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                          <span>{plate.title}</span>
                          <span aria-hidden="true" className="ml-1 text-[#D91B8C] text-[11px]">
                            ▸
                          </span>
                        </h3>
                        <p className="text-xs text-[#4B556B] mt-1 line-clamp-2">{plate.caption}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Clean White Navigation Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="cosmic-card p-5 sm:p-6">
              <h3 className="font-display text-base font-bold text-[#141A3B]">
                More in {parentCategory.label}
              </h3>
              <ul className="mt-3 divide-y divide-slate-200">
                {siblingTopics.map((sibling) => {
                  const isCurrent = sibling.id === topic.id;
                  return (
                    <li key={sibling.id}>
                      <a
                        href={ROUTES.topic(sibling.id)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`w-full min-h-[44px] py-2.5 flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                          isCurrent
                            ? 'text-[#D91B8C] font-bold'
                            : 'text-[#4B556B] hover:text-[#141A3B] font-medium'
                        }`}
                      >
                        <span>{sibling.subTopicLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#D91B8C]" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="cosmic-card p-5 space-y-3">
              <a
                href={ROUTES.solarSystem3D}
                className="cosmic-cta-magenta w-full justify-between"
              >
                <span>Explore 3D Solar System</span>
                <span aria-hidden="true">▸</span>
              </a>
              <a
                href={ROUTES.spaceClub}
                className="w-full min-h-[44px] inline-flex items-center justify-between px-4 py-2.5 text-xs font-bold text-[#141A3B] hover:text-[#D91B8C] border border-slate-300 hover:border-[#D91B8C] rounded-full transition-colors"
              >
                <span>Junior Space Club (Kids)</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D91B8C]" />
              </a>
            </div>
          </aside>
        </div>

        {/* Clean Related Articles Row */}
        {relatedTopics.length > 0 && (
          <div className="mt-12 pt-8 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
                Continue Exploring
              </h2>
              <a
                href={ROUTES.category(topic.categoryId)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <span>All {topic.categoryLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedTopics.map((rel) => (
                <a
                  key={rel.id}
                  href={ROUTES.topic(rel.id)}
                  className="cosmic-card card-interactive group overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {rel.image && (
                      <div className="relative h-32 overflow-hidden bg-slate-950">
                        <ResilientImage
                          src={rel.image}
                          alt={rel.title}
                          fallbackTitle={rel.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-base font-bold text-[#141A3B] group-hover:text-[#D91B8C] transition-colors leading-snug">
                        <span>{rel.title}</span>
                        <span aria-hidden="true" className="ml-1.5 text-[#D91B8C] text-xs">
                          ▸
                        </span>
                      </h3>
                    </div>
                  </div>
                  <div className="px-4 sm:px-5 py-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <span className="cosmic-tag-rose">{rel.categoryLabel}</span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      {rel.readTime}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>
    </article>
  );
}
