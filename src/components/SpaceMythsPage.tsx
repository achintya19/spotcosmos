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
import { ROUTES } from '../lib/routes';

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
      shortLabel: 'Myth Busted',
      textClass: 'text-[#B91C1C]',
      surfaceClass: 'bg-rose-50 border-rose-200 text-[#991B1B]',
      Icon: XCircle,
    };
  }
  if (verdict === 'partial') {
    return {
      label: 'Partially True',
      shortLabel: 'Partly True',
      textClass: 'text-[#B45309]',
      surfaceClass: 'bg-amber-50 border-amber-200 text-[#92400E]',
      Icon: Scale,
    };
  }
  return {
    label: 'Nuanced',
    shortLabel: 'It Depends',
    textClass: 'text-[#3730A3]',
    surfaceClass: 'bg-indigo-50 border-indigo-200 text-[#312E81]',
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
      accuracy: entries.length > 0 ? Math.round((correct / entries.length) * 100) : 0,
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
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleResetProgress = () => {
    setProgress({ guesses: {}, readIds: [] });
    setExpandedIds({});
  };

  const bustedCount = useMemo(
    () => SPACE_MYTHS.filter((m) => m.verdict === 'busted').length,
    []
  );
  const partialOrNuancedCount = SPACE_MYTHS.length - bustedCount;

  return (
    <div className="relative overflow-x-clip bg-[#141347] text-white min-h-screen">
      {/* Subtle royal-indigo ambient light accents matching SpotCosmos live tracker theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_6%,rgba(56,189,248,0.16),transparent_42%),radial-gradient(ellipse_at_85%_12%,rgba(217,26,140,0.16),transparent_44%),radial-gradient(ellipse_at_50%_75%,rgba(49,46,129,0.35),transparent_60%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24 space-y-10">
        {/* Page Header */}
        <header className="max-w-3xl space-y-3">
          <p className="text-xs font-medium tracking-wide text-[#9BD7FF]">
            SpotCosmos Quick Reads · Verified Astronomy Fact-Checks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#C8ECFF] leading-[1.12] [text-wrap:balance]">
            Space Myth Buster: Quick Reads Separating Cosmic Fact from Fiction
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl">
            Eighteen famous space myths checked against real physics, orbital mechanics, and mission
            data. Scan any myth in under a minute—or switch to Test Yourself mode to score your
            instincts first.
          </p>
        </header>

        {/* Luminous 4-Column Summary Strip */}
        <section
          aria-label="Space Myth Buster overview statistics"
          className="bg-white text-[#1B1954] rounded-[4px] border border-cyan-300/75 shadow-[0_0_24px_rgba(34,211,238,0.22),0_12px_32px_rgba(192,38,211,0.18)]"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-5 sm:p-6 space-y-1">
              <p className="text-xs font-medium text-slate-500">Verified Quick Reads</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1B1954]">
                {SPACE_MYTHS.length}
                <span className="text-xs font-normal text-slate-500 ml-1.5">myths</span>
              </p>
              <p className="text-xs text-slate-600">
                {bustedCount} busted · {partialOrNuancedCount} nuanced or partial
              </p>
            </div>

            <div className="p-5 sm:p-6 space-y-1 border-l border-slate-200 lg:border-l-0">
              <p className="text-xs font-medium text-slate-500">Average Read Length</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1B1954]">
                40
                <span className="text-xs font-normal text-slate-500 ml-1.5">sec / card</span>
              </p>
              <p className="text-xs text-slate-600">Built for fast, scannable proof</p>
            </div>

            <div className="p-5 sm:p-6 space-y-1">
              <p className="text-xs font-medium text-slate-500">
                {mode === 'quiz' ? 'Your Quiz Score' : 'Myths Explored'}
              </p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#D91A8C]">
                {mode === 'quiz'
                  ? `${quizStats.correct} / ${quizStats.answered}`
                  : `${progress.readIds.length} / ${SPACE_MYTHS.length}`}
                {mode === 'quiz' && quizStats.answered > 0 && (
                  <span className="text-xs font-semibold text-slate-600 ml-1.5">
                    ({quizStats.accuracy}%)
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-600">
                {mode === 'quiz'
                  ? 'Saved automatically in your browser'
                  : 'Expand cards or vote to track progress'}
              </p>
            </div>

            <div className="p-5 sm:p-6 space-y-1 border-l border-slate-200 lg:border-l-0">
              <p className="text-xs font-medium text-slate-500">Scientific Grounding</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#1B1954]">
                100%
                <span className="text-xs font-normal text-slate-500 ml-1.5">evidence</span>
              </p>
              <p className="text-xs text-slate-600">Key numbers &amp; physics on every entry</p>
            </div>
          </div>
        </section>

        {/* Spotlight Quick Pick: 30-Second Interactive Warmup */}
        <section
          aria-label="Featured space myth quick check"
          className="bg-white text-[#1B1954] rounded-[4px] border border-slate-200 shadow-xl overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#D91A8C]">Quick Pick Spotlight</span>
                  <span aria-hidden="true">·</span>
                  <span>Myth {spotlightMyth.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlightMyth.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlightMyth.readTimeSec} sec read</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1954] leading-snug [text-wrap:balance]">
                  “{spotlightMyth.myth}”
                </h2>

                {spotlightRevealed ? (
                  <div className="space-y-3 pt-1">
                    {(() => {
                      const vm = verdictMeta(spotlightMyth.verdict);
                      const VerdictIcon = vm.Icon;
                      return (
                        <div className="flex items-center gap-2 text-sm font-bold">
                          <VerdictIcon className={`w-4 h-4 shrink-0 ${vm.textClass}`} />
                          <span className={vm.textClass}>{vm.label}:</span>
                          <span className="text-[#1B1954]">{spotlightMyth.verdictHeadline}</span>
                        </div>
                      );
                    })()}
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {spotlightMyth.quickTruth}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-[#1B1954]">Why people believe it:</strong>{' '}
                      {spotlightMyth.whyBelieved}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Think you know whether this classic space claim holds up? Reveal the 40-second
                    scientific reality check or shuffle for another quick read.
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
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{spotlightRevealed ? 'Hide Answer' : 'Reveal Verdict'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShuffleSpotlight}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-[#1B1954] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B1954]"
                >
                  <Shuffle className="w-4 h-4 shrink-0" />
                  <span>Random Myth</span>
                </button>

                {spotlightRevealed && (
                  <a
                    href={spotlightMyth.relatedHref}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold text-[#D91A8C] hover:text-[#9E1265] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{spotlightMyth.relatedLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>
                )}
              </div>
            </div>

            {/* Dark Precision Proof Metric Panel */}
            <div className="lg:col-span-4 bg-[#0B0F29] text-white p-6 sm:p-8 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-200">
              <div className="space-y-1.5">
                <p className="text-xs font-mono tracking-wider text-cyan-300">
                  KEY PROOF NUMBER
                </p>
                {spotlightRevealed ? (
                  <>
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-white">
                        {spotlightMyth.keyMetricValue}
                      </span>
                      <span className="text-xs font-mono text-slate-300">
                        {spotlightMyth.keyMetricUnit}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
                      {spotlightMyth.keyMetricContext}
                    </p>
                  </>
                ) : (
                  <div className="pt-2 space-y-2">
                    <p className="font-mono text-2xl font-bold text-slate-400">? ? ?</p>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      Tap “Reveal Verdict” to inspect the exact physical measurement behind this
                      myth.
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-slate-400">
                  {spotlightRevealed
                    ? spotlightMyth.takeaway
                    : 'Every myth card includes a hard physical constant you can remember in seconds.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Controls Bar: Mode Switch, Search, Category Filters & Verdict Filter */}
        <section aria-label="Filter and reading mode controls" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Segmented Mode Switch */}
            <div
              role="tablist"
              aria-label="Reading mode"
              className="inline-flex items-center p-1 rounded-full bg-[#0D0C33] border border-white/15 w-fit"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'reads'}
                onClick={() => setMode('reads')}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'reads'
                    ? 'bg-[#D91A8C] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Quick Reads</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'quiz'}
                onClick={() => setMode('quiz')}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'quiz'
                    ? 'bg-[#D91A8C] text-white'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Test Yourself</span>
              </button>
            </div>

            {/* Search & Reset */}
            <div className="flex items-center gap-2.5 flex-1 md:max-w-md justify-end">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search myths (Venus, ISS, black hole...)"
                  aria-label="Search space myths"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-full bg-white text-[#1B1954] placeholder:text-slate-400 text-sm border border-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-300"
                />
              </div>

              {(progress.readIds.length > 0 || quizStats.answered > 0) && (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  title="Reset reading progress and quiz score"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Category Tabs + Verdict Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter myths by topic"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            >
              {MYTH_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#D91A8C] text-white'
                        : 'bg-white/[0.08] text-slate-200 hover:bg-white/[0.15] hover:text-white'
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
                className="flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 shrink-0"
              >
                {(
                  [
                    { id: 'all', label: 'All verdicts' },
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
                    className={`min-h-[40px] px-3 py-1.5 rounded-[4px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      verdictFilter === opt.id
                        ? 'bg-cyan-300/20 text-[#C8ECFF] border border-cyan-300/50'
                        : 'text-slate-300 hover:text-white border border-transparent'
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
          <div className="bg-white text-[#1B1954] rounded-[4px] p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold">No matching space myths found</p>
            <p className="text-sm text-slate-600">
              Try clearing your search term or selecting “All Myths” to browse all 18 quick reads.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setVerdictFilter('all');
                setQuery('');
              }}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#D91A8C] hover:bg-[#BE1479] text-white text-sm font-semibold cursor-pointer"
            >
              Show All Myths
            </button>
          </div>
        ) : (
          <section
            aria-label="Space myths quick-read cards"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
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
                  className="bg-white text-[#1B1954] rounded-[4px] border border-slate-200/90 shadow-lg flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-6 space-y-4">
                    {/* Clean unboxed metadata header (zero-pill discipline) */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="font-mono font-semibold text-[#1B1954]">
                          {myth.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{myth.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">{myth.readTimeSec}s read</span>
                      </div>

                      {!isQuizLocked && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ${vm.textClass}`}
                        >
                          <VerdictIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{vm.label}</span>
                        </span>
                      )}
                    </div>

                    {/* Myth statement */}
                    <h2 className="font-display text-lg font-bold text-[#1B1954] leading-snug">
                      “{myth.myth}”
                    </h2>

                    {/* Quiz voting prompt when in Test Yourself mode and unanswered */}
                    {isQuizLocked ? (
                      <div className="space-y-3 pt-1">
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          What’s your verdict? Pick an answer to unlock the scientific proof.
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleQuizGuess(myth, 'busted')}
                            className="min-h-[44px] px-3 py-2 rounded-[4px] border border-slate-300 bg-slate-50 hover:border-[#D91A8C] hover:bg-[#D91A8C] hover:text-white text-xs sm:text-sm font-semibold text-[#1B1954] transition-colors cursor-pointer"
                          >
                            Total Myth
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuizGuess(myth, 'partial')}
                            className="min-h-[44px] px-3 py-2 rounded-[4px] border border-slate-300 bg-slate-50 hover:border-[#1B1954] hover:bg-[#1B1954] hover:text-white text-xs sm:text-sm font-semibold text-[#1B1954] transition-colors cursor-pointer"
                          >
                            Partly True
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Quiz result banner if answered in quiz mode */}
                        {mode === 'quiz' && userGuess && (
                          <div
                            className={`flex items-center gap-2 px-3 py-2 rounded-[4px] border text-xs font-semibold ${
                              guessWasCorrect
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50 border-rose-200 text-rose-800'
                            }`}
                          >
                            {guessWasCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>
                              {guessWasCorrect
                                ? 'Spot on — you called it right.'
                                : `Not quite — verdict is ${vm.label}.`}
                            </span>
                          </div>
                        )}

                        {/* Punchy Verdict Headline */}
                        <p className="text-sm font-semibold text-[#1B1954] leading-snug">
                          {myth.verdictHeadline}
                        </p>

                        {/* 40-Second Reality Check */}
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {myth.quickTruth}
                        </p>

                        {/* Expandable Quantitative Proof & Origin */}
                        {isExpanded && (
                          <div className="pt-2 space-y-3">
                            <div className="bg-[#0B0F29] text-white rounded-[4px] p-4 space-y-1">
                              <p className="text-[11px] font-mono tracking-wider text-cyan-300">
                                HARD PROOF
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono tabular-nums text-2xl font-bold text-white">
                                  {myth.keyMetricValue}
                                </span>
                                <span className="text-xs font-mono text-slate-300">
                                  {myth.keyMetricUnit}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
                                {myth.keyMetricContext}
                              </p>
                            </div>

                            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                              <p>
                                <strong className="text-[#1B1954]">Why people believe it:</strong>{' '}
                                {myth.whyBelieved}
                              </p>
                              <p>
                                <strong className="text-[#1B1954]">Quick takeaway:</strong>{' '}
                                {myth.takeaway}
                              </p>
                            </div>

                            <a
                              href={myth.relatedHref}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D91A8C] hover:text-[#9E1265] transition-colors pt-0.5"
                            >
                              <span>{myth.relatedLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Action Row */}
                  {!isQuizLocked && (
                    <div className="px-5 sm:px-6 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(myth.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold text-[#D91A8C] hover:text-[#9E1265] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Proof' : 'Read Full Proof'}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyMyth(myth)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 text-xs font-medium text-slate-600 hover:text-[#1B1954] transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="text-emerald-700 font-semibold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Copy Fact</span>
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

        {/* Bottom Cross-Navigation Section */}
        <section
          aria-label="Explore related interactive SpotCosmos guides"
          className="pt-4 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#C8ECFF]">
                Verify the Science Yourself
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Jump straight into our interactive tools to watch orbital mechanics, planets, and
                solar weather live.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                kicker: 'Interactive 3D Atlas',
                title: '3D Solar System Explorer',
                summary:
                  'Compare Venus’s thick sulfuric atmosphere, Saturn and Uranus’s rings, and Earth’s 23.4° tilt up close.',
                cta: 'Open 3D Solar System',
                href: ROUTES.solarSystem3D,
              },
              {
                kicker: 'Live Orbital Data',
                title: 'ISS & Moon Phase Trackers',
                summary:
                  'Watch the ISS race at 27,600 km/h in perpetual free fall and check tonight’s exact lunar illumination.',
                cta: 'Track ISS Live',
                href: ROUTES.issLive,
              },
              {
                kicker: 'NOAA SWPC Feeds',
                title: 'Space Weather & Solar Flares',
                summary:
                  'Inspect real-time GOES X-ray flare readings, planetary Kp storms, and live auroral oval maps.',
                cta: 'View Space Weather',
                href: ROUTES.spaceWeather,
              },
            ].map((card) => (
              <a
                key={card.href}
                href={card.href}
                className="group bg-white text-[#1B1954] rounded-[4px] border border-slate-200 p-6 flex flex-col justify-between gap-4 hover:shadow-xl transition-shadow"
              >
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">{card.kicker}</p>
                  <h3 className="font-display text-lg font-bold text-[#1B1954] group-hover:text-[#D91A8C] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D91A8C]">
                  <span>{card.cta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
