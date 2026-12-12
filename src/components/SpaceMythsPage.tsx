import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  HelpCircle,
  RotateCcw,
  Scale,
  Search,
  Shuffle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  MYTH_CATEGORIES,
  SPACE_MYTHS,
  type MythCategoryId,
  type MythVerdict,
  type SpaceMyth,
} from '../data/spaceMythsData';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { ResilientImage } from './ResilientImage';

type ViewMode = 'reads' | 'quiz';
type QuizGuess = 'busted' | 'partial';

interface StoredProgress {
  guesses: Record<string, QuizGuess>;
  readIds: string[];
}

const STORAGE_KEY = 'spotcosmos_myth_buster_v1';

function readStoredProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { guesses: {}, readIds: [] };
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      guesses: parsed.guesses && typeof parsed.guesses === 'object' ? parsed.guesses : {},
      readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
    };
  } catch {
    return { guesses: {}, readIds: [] };
  }
}

function verdictMeta(verdict: MythVerdict) {
  if (verdict === 'busted') {
    return {
      label: 'Busted',
      textClass: 'text-rose-300',
      Icon: XCircle,
    };
  }
  if (verdict === 'partial') {
    return {
      label: 'Partially True',
      textClass: 'text-amber-300',
      Icon: Scale,
    };
  }
  return {
    label: 'Nuanced',
    textClass: 'text-[#38BDF8]',
    Icon: HelpCircle,
  };
}

function isGuessCorrect(myth: SpaceMyth, guess: QuizGuess): boolean {
  if (myth.verdict === 'busted') return guess === 'busted';
  return guess === 'partial';
}

export function SpaceMythsPage() {
  const [mode, setMode] = useState<ViewMode>('reads');
  const [category, setCategory] = useState<MythCategoryId>('all');
  const [verdictFilter, setVerdictFilter] = useState<'all' | MythVerdict>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const [spotlightRevealed, setSpotlightRevealed] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [progress, setProgress] = useState<StoredProgress>(() => readStoredProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const spotlightMyth = SPACE_MYTHS[spotlightIndex] ?? SPACE_MYTHS[0];

  const filteredMyths = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPACE_MYTHS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (verdictFilter !== 'all' && item.verdict !== verdictFilter) return false;
      if (!q) return true;
      return (
        item.myth.toLowerCase().includes(q) ||
        item.verdictHeadline.toLowerCase().includes(q) ||
        item.quickTruth.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, verdictFilter, query]);

  const quizStats = useMemo(() => {
    const entries = Object.entries(progress.guesses);
    let correct = 0;
    for (const [id, guess] of entries) {
      const myth = SPACE_MYTHS.find((m) => m.id === id);
      if (myth && isGuessCorrect(myth, guess)) {
        correct += 1;
      }
    }
    return {
      answered: entries.length,
      correct,
    };
  }, [progress.guesses]);

  const markRead = (id: string) => {
    setProgress((prev) =>
      prev.readIds.includes(id) ? prev : { ...prev, readIds: [...prev.readIds, id] }
    );
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = !prev[id];
      if (next) markRead(id);
      return { ...prev, [id]: next };
    });
  };

  const handleQuizGuess = (myth: SpaceMyth, guess: QuizGuess) => {
    setProgress((prev) => ({
      guesses: { ...prev.guesses, [myth.id]: guess },
      readIds: prev.readIds.includes(myth.id) ? prev.readIds : [...prev.readIds, myth.id],
    }));
    setExpandedIds((prev) => ({ ...prev, [myth.id]: true }));
  };

  const handleShuffleSpotlight = () => {
    setSpotlightIndex((prev) => {
      let next = (prev + 1) % SPACE_MYTHS.length;
      if (SPACE_MYTHS.length > 2) {
        const candidate = Math.floor(Math.random() * SPACE_MYTHS.length);
        next = candidate === prev ? (prev + 1) % SPACE_MYTHS.length : candidate;
      }
      return next;
    });
    setSpotlightRevealed(false);
  };

  const handleCopyMyth = async (myth: SpaceMyth) => {
    const label = verdictMeta(myth.verdict).label.toUpperCase();
    const text = `Space Myth (${label}): "${myth.myth}" — Reality: ${myth.verdictHeadline}. ${myth.takeaway} (via spotcosmos.com/space-myths/)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(myth.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === myth.id ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleResetProgress = () => {
    setProgress({ guesses: {}, readIds: [] });
    setExpandedIds({});
  };

  return (
    <div className="bg-[#070B16]/90 text-white min-h-screen pb-20">
      <OuterSpacePageBanner
        title="Space Myths"
        subtitle="Twenty-four classic space myths tested against real physics, verified facts, and copyright-free space imagery."
        headingId="space-myths-heading"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Quick Spotlight Check */}
        <section
          aria-label="Featured space myth quick check"
          className="cosmic-card-glow overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-[#38BDF8]">Spotlight</span>
                  <span aria-hidden="true">·</span>
                  <span>Myth {spotlightMyth.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlightMyth.categoryLabel}</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  “{spotlightMyth.myth}”
                </h2>

                {spotlightRevealed ? (
                  <div className="space-y-3 pt-1">
                    {(() => {
                      const vm = verdictMeta(spotlightMyth.verdict);
                      const VerdictIcon = vm.Icon;
                      return (
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <VerdictIcon className={`w-4 h-4 shrink-0 ${vm.textClass}`} />
                          <span className={vm.textClass}>{vm.label}:</span>
                          <span className="text-white">{spotlightMyth.verdictHeadline}</span>
                        </div>
                      );
                    })()}
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {spotlightMyth.quickTruth}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Reveal the 40-second scientific verdict or shuffle for another space claim.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSpotlightRevealed((prev) => !prev);
                    markRead(spotlightMyth.id);
                  }}
                  className="cosmic-cta-magenta cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{spotlightRevealed ? 'Hide Verdict' : 'Reveal Verdict'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffleSpotlight}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 border border-white/35 hover:border-[#38BDF8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                  <span>Random Myth</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#070B16]/75 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/20">
              <div className="relative h-44 w-full overflow-hidden bg-[#070B16]/90 border-b border-white/15">
                <ResilientImage
                  src={spotlightMyth.image}
                  alt={spotlightMyth.imageAlt}
                  fallbackTitle={spotlightMyth.categoryLabel}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                />
                <span className="absolute bottom-2 left-3.5 text-[10.5px] font-mono text-slate-200">
                  Royalty-Free Science Visual
                </span>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono tracking-wider text-[#CCFF00]">KEY PROOF</p>
                  {spotlightRevealed ? (
                    <>
                      <div className="flex items-baseline gap-2 pt-1">
                        <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-white">
                          {spotlightMyth.keyMetricValue}
                        </span>
                        <span className="text-xs font-mono text-[#38BDF8]">
                          {spotlightMyth.keyMetricUnit}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#E6EFF7] leading-relaxed pt-1">
                        {spotlightMyth.keyMetricContext}
                      </p>
                    </>
                  ) : (
                    <div className="pt-2 space-y-2">
                      <p className="font-mono text-2xl font-bold text-slate-500">? ? ?</p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Reveal the verdict to inspect the measurement and bonus fact behind this myth.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/15">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {spotlightRevealed
                      ? spotlightMyth.bonusFact
                      : 'Every myth card includes a verified measurement, bonus space fact, and visual.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Controls Bar */}
        <section aria-label="Filter and reading mode controls" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Reading mode"
              className="nav-tab-bar w-fit max-w-full overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'reads'}
                onClick={() => setMode('reads')}
                className="nav-tab-item"
              >
                <BookOpen className={`w-3.5 h-3.5 shrink-0 ${mode === 'reads' ? 'text-[#CCFF00]' : 'text-white/60'}`} />
                <span>Quick Reads</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'quiz'}
                onClick={() => setMode('quiz')}
                className="nav-tab-item"
              >
                <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${mode === 'quiz' ? 'text-[#CCFF00]' : 'text-white/60'}`} />
                <span>Test Yourself</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 flex-1 md:max-w-md justify-end">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-300/70"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search myths..."
                  aria-label="Search space myths"
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-[#080C17] text-white placeholder:text-slate-500 text-sm border border-white/30 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                />
              </div>

              {(progress.readIds.length > 0 || quizStats.answered > 0) && (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  title="Reset progress"
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 border border-white/30 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter myths by topic"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {MYTH_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#38BDF8] text-black border-[#38BDF8]'
                        : 'bg-[#080C17] text-slate-300 border-white/25 hover:border-[#38BDF8] hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {mode === 'reads' && (
              <div
                role="group"
                aria-label="Filter by verdict"
                className="flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar shrink-0"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'busted', label: 'Busted' },
                    { id: 'partial', label: 'Partly true' },
                    { id: 'nuanced', label: 'Nuanced' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVerdictFilter(opt.id)}
                    aria-pressed={verdictFilter === opt.id}
                    className={`min-h-[38px] px-3 py-1.5 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      verdictFilter === opt.id
                        ? 'text-[#38BDF8] border-b-2 border-[#38BDF8]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Myth Cards Grid */}
        {filteredMyths.length === 0 ? (
          <div className="cosmic-card p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-white">No matching space myths</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setVerdictFilter('all');
                setQuery('');
              }}
              className="cosmic-cta-magenta cursor-pointer"
            >
              Show All Myths
            </button>
          </div>
        ) : (
          <section
            aria-label="Space myths cards"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start"
          >
            {filteredMyths.map((myth) => {
              const vm = verdictMeta(myth.verdict);
              const VerdictIcon = vm.Icon;
              const userGuess = progress.guesses[myth.id];
              const isQuizLocked = mode === 'quiz' && !userGuess;
              const isExpanded = Boolean(expandedIds[myth.id]);
              const guessWasCorrect = userGuess ? isGuessCorrect(myth, userGuess) : null;
              const isCopied = copiedId === myth.id;

              return (
                <article
                  key={myth.id}
                  className="cosmic-card flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-[#070B16]/90 border-b border-white/15">
                      <ResilientImage
                        src={myth.image}
                        alt={myth.imageAlt}
                        fallbackTitle={myth.categoryLabel}
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                      />
                      <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0 truncate text-slate-200">
                          <span className="font-mono font-semibold text-[#CCFF00]">
                            {myth.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{myth.categoryLabel}</span>
                        </div>

                        {!isQuizLocked && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${vm.textClass}`}
                          >
                            <VerdictIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{vm.label}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-4">
                      <h2 className="font-display text-lg font-semibold text-white leading-snug">
                        “{myth.myth}”
                      </h2>

                    {isQuizLocked ? (
                      <div className="space-y-3 pt-1">
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Pick your verdict to unlock the scientific proof.
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleQuizGuess(myth, 'busted')}
                            className="min-h-[42px] px-3 py-2 border border-white/35 bg-[#070B16]/90 hover:bg-[#38BDF8] hover:text-black text-xs font-semibold text-white transition-colors cursor-pointer"
                          >
                            Total Myth
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuizGuess(myth, 'partial')}
                            className="min-h-[42px] px-3 py-2 border border-white/35 bg-[#070B16]/90 hover:bg-[#38BDF8] hover:text-black text-xs font-semibold text-white transition-colors cursor-pointer"
                          >
                            Partly True
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {mode === 'quiz' && userGuess && (
                          <div
                            className={`flex items-center gap-2 px-3 py-2 border text-xs font-semibold ${
                              guessWasCorrect
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                            }`}
                          >
                            {guessWasCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>
                              {guessWasCorrect ? 'Spot on!' : `Verdict: ${vm.label}.`}
                            </span>
                          </div>
                        )}

                        <p className="text-sm font-medium text-[#CCFF00] leading-snug">
                          {myth.verdictHeadline}
                        </p>

                        <p className="text-xs sm:text-sm text-[#E6EFF7] leading-relaxed">
                          {myth.quickTruth}
                        </p>

                        {isExpanded && (
                          <div className="pt-2 space-y-3">
                            <div className="bg-[#070B16]/90 border border-white/25 p-4 space-y-1">
                              <p className="text-[11px] font-mono tracking-wider text-[#CCFF00]">
                                KEY PROOF
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono tabular-nums text-2xl font-bold text-white">
                                  {myth.keyMetricValue}
                                </span>
                                <span className="text-xs font-mono text-slate-300">
                                  {myth.keyMetricUnit}
                                </span>
                              </div>
                              <p className="text-xs text-[#E6EFF7] leading-relaxed pt-0.5">
                                {myth.keyMetricContext}
                              </p>
                            </div>

                            <div className="bg-[#070B16]/75 border border-white/20 p-3.5 space-y-1">
                              <p className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#38BDF8]">
                                Bonus Verified Fact
                              </p>
                              <p className="text-xs text-white leading-relaxed">
                                {myth.bonusFact}
                              </p>
                            </div>

                            <div className="space-y-2 text-xs text-[#E6EFF7] leading-relaxed">
                              <p>
                                <strong className="text-white">Why people believe it:</strong>{' '}
                                {myth.whyBelieved}
                              </p>
                              <p>
                                <strong className="text-white">Takeaway:</strong> {myth.takeaway}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/15">
                              <a
                                href={myth.relatedHref}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CCFF00] hover:text-white transition-colors"
                              >
                                <span>{myth.relatedLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    </div>
                  </div>

                  {!isQuizLocked && (
                    <div className="px-5 py-2.5 bg-[#070B16]/50 border-t border-white/15 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(myth.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-[#38BDF8] hover:text-white transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Proof' : 'Full Proof'}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyMyth(myth)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
