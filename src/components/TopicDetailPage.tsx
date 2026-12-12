import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Expand, GraduationCap, Layers } from 'lucide-react';
import {
  DUPLICATE_TOPIC_IDS,
  NAV_CATEGORIES,
  SPACE_TOPICS,
  type GalleryPlate,
  type SpaceTopic,
} from '../data/spaceData';
import { getTopicEnrichment } from '../data/topicEnrichments';
import { ROUTES } from '../lib/routes';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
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

  const currentSubTopicMeta = parentCategory.subTopics.find((sub) => sub.id === topic.id);

  const siblingTopics = parentCategory.subTopics
    .map((sub) => {
      const matchedTopic = SPACE_TOPICS.find((item) => item.id === sub.id);
      if (!matchedTopic) return null;
      return { topic: matchedTopic, summary: sub.summary };
    })
    .filter((entry): entry is { topic: SpaceTopic; summary: string } => Boolean(entry));

  const excludedRelatedIds = new Set<string>([
    topic.id,
    ...siblingTopics.map((s) => s.topic.id),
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
      <OuterSpacePageBanner
        title={topic.title}
        subtitle={topic.subtitle}
        headingId="topic-detail-heading"
      >
        <div className="inline-flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
          <a
            href={ROUTES.category(topic.categoryId)}
            className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{topic.categoryLabel}</span>
          </a>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="font-mono tabular-nums">{topic.readTime}</span>
        </div>
      </OuterSpacePageBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* 4 Key Figures Strip */}
        <div className="cosmic-card-glow overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/20 mb-8">
          {topic.specs.map((spec) => (
            <div key={spec.label} className="px-5 py-4">
              <div className="text-xs font-medium text-slate-400">{spec.label}</div>
              <div className="font-mono tabular-nums mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-bold text-white">{spec.value}</span>
                {spec.unit && (
                  <span className="text-xs text-[#38BDF8] font-semibold">{spec.unit}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Framed Lead Photograph */}
        {topic.image && (
          <figure className="mb-8 max-w-4xl cosmic-card overflow-hidden">
            <div className="relative h-[220px] sm:h-[300px] w-full overflow-hidden bg-[#070B16]/90">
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
                <span>Inspect</span>
              </button>
            </div>
            {topic.imageCaption && (
              <figcaption className="px-5 py-3 text-xs text-slate-300 border-t border-white/15">
                {topic.imageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div
              role="tablist"
              aria-label="Article sections"
              className="nav-tab-bar w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar"
            >
              {(
                [
                  { id: 'overview', label: 'Overview', icon: BookOpen },
                  { id: 'deep-dive', label: 'Deep Dive', icon: GraduationCap },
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
                    className="nav-tab-item"
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#CCFF00]' : 'text-white/60'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="cosmic-card p-6 sm:p-8 space-y-5">
                  <div className="border-l-2 border-[#CCFF00] bg-[#070B16]/55 px-4 py-3">
                    <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#CCFF00] mb-1">
                      Quick Summary
                    </span>
                    <p className="text-sm sm:text-[15px] text-white leading-relaxed">
                      {currentSubTopicMeta?.summary ?? topic.subtitle}
                    </p>
                  </div>

                  <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
                    {topic.leadParagraph}
                  </p>
                  {topic.bodyParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-sm sm:text-base text-[#E6EFF7] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="cosmic-card p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold uppercase tracking-[0.05em] text-[#38BDF8] mb-4">
                    Key Takeaways
                  </h2>
                  <ol className="space-y-3">
                    {topic.keyFindings.map((finding, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3.5 py-2.5 border-b border-white/15 last:border-b-0"
                      >
                        <span className="font-mono tabular-nums text-sm font-bold text-[#38BDF8] shrink-0 mt-0.5">
                          {idx + 1}.
                        </span>
                        <span className="text-sm text-slate-300 leading-relaxed">{finding}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {activeTab === 'deep-dive' && (
              <div className="space-y-6">
                <div className="cosmic-card p-6 sm:p-8 space-y-6">
                  <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] text-[#38BDF8]">
                    In-Depth Science
                  </h2>

                  {enrichment.deepDiveSections.map((section, idx) => (
                    <div
                      key={section.heading}
                      className={idx > 0 ? 'pt-5 border-t border-white/15' : ''}
                    >
                      <h3 className="font-display text-lg font-semibold text-white">
                        {section.heading}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-2">
                        {section.content}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="cosmic-card p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold uppercase tracking-[0.05em] text-[#38BDF8] mb-4">
                    Key Concepts
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {enrichment.studyConcepts.map((concept) => (
                      <div
                        key={concept.term}
                        className="p-4 border border-white/20 bg-[#070B16]/60"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-white">
                            {concept.term}
                          </h3>
                          {concept.formulaOrTag && (
                            <span className="cosmic-tag-rose font-mono tabular-nums">
                              {concept.formulaOrTag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed mt-2">
                          {concept.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="cosmic-card overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/15 text-xs font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                    Reference Diagram
                  </div>
                  <TopicDiagram
                    type={topic.diagramType ?? 'orbit'}
                    coordinates={topic.coordinates}
                  />
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="cosmic-card p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold uppercase tracking-[0.05em] text-[#38BDF8] mb-5">
                  Curated Photography
                </h2>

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
                      className="group text-left overflow-hidden border border-white/20 hover:border-[#38BDF8] bg-[#070B16]/90 transition-colors flex flex-col cursor-pointer"
                    >
                      <div className="relative h-28 w-full overflow-hidden bg-[#070B16]/90">
                        <ResilientImage
                          src={plate.image}
                          alt={plate.title}
                          fallbackTitle={plate.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-3.5">
                        <h3 className="font-display text-sm font-semibold text-white group-hover:text-[#38BDF8] transition-colors leading-snug">
                          {plate.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{plate.caption}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="cosmic-card p-5 sm:p-6">
              <h3 className="font-display text-base font-bold uppercase tracking-[0.06em] text-[#CCFF00]">
                More in {parentCategory.label}
              </h3>
              <p className="text-xs text-[#E6EFF7] leading-relaxed mt-1.5">
                {parentCategory.shortDescription}
              </p>
              <ul className="mt-4 divide-y divide-white/15">
                {siblingTopics.map(({ topic: sibling, summary }) => {
                  const isCurrent = sibling.id === topic.id;
                  return (
                    <li key={sibling.id}>
                      <a
                        href={ROUTES.topic(sibling.id)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`group block py-3 transition-colors ${
                          isCurrent ? 'text-[#CCFF00]' : 'text-white hover:text-[#CCFF00]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span>{sibling.subTopicLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#CCFF00] transition-transform duration-200 group-hover:translate-x-0.5" />
                        </div>
                        <p className="text-[11.5px] font-normal text-[#DBE6F0] leading-relaxed mt-1">
                          {summary}
                        </p>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>

        {relatedTopics.length > 0 && (
          <div className="mt-14 pt-8 border-t border-white/20">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.06em] text-[#38BDF8]">
                Continue Reading
              </h2>
              <a
                href={ROUTES.category(topic.categoryId)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#CCFF00] transition-colors"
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
                      <div className="relative h-32 overflow-hidden bg-[#070B16]/90">
                        <ResilientImage
                          src={rel.image}
                          alt={rel.title}
                          fallbackTitle={rel.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                        {rel.subTopicLabel}
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-[#CCFF00] transition-colors leading-snug">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-[#E6EFF7] leading-relaxed mt-2">
                        {rel.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t border-white/15 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">{rel.categoryLabel}</span>
                    <span className="text-[11px] font-mono tabular-nums text-[#CCFF00]">
                      {rel.readTime}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
