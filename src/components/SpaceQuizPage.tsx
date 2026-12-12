import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Play,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  CORRECT_QUIPS,
  evaluateQuizPerformance,
  INCORRECT_QUIPS,
  pickQuizQuestions,
  QUIZ_CATEGORIES,
  QUIZ_VISUAL_FACTS,
  SPACE_QUIZ_QUESTIONS,
  type QuizCategoryId,
  type QuizDifficulty,
  type QuizQuestion,
} from '../data/spaceQuizData';
import { trackEvent } from '../lib/analytics';
import { OuterSpacePageBanner } from './OuterSpacePageBanner';
import { ResilientImage } from './ResilientImage';

type QuizPhase = 'setup' | 'playing' | 'summary';

interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

interface SavedBestRecord {
  bestStars: number;
  bestPercent: number;
  rankTitle: string;
  gamesPlayed: number;
}

const BEST_SCORE_STORAGE_KEY = 'spotcosmos_quiz_best_v1';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CATEGORY_ARTWORK: Record<QuizCategoryId, { src: string; alt: string }> = {
  mixed: {
    src: '/src/assets/images/cinema_pillars_nebula_1796458271773.jpg',
    alt: 'Towering cosmic pillars of gas and starlight in a deep-space nebula',
  },
  'solar-system': {
    src: '/src/assets/images/solar_saturn_rings_1796457245926.jpg',
    alt: 'Saturn and its glowing icy ring system in deep space',
  },
  spaceflight: {
    src: '/src/assets/images/cinema_rocket_launch_1796458273095.jpg',
    alt: 'Orbital rocket liftoff climbing into the night sky',
  },
  cosmology: {
    src: '/src/assets/images/universe_black_hole_1796457243957.jpg',
    alt: 'Supermassive black hole surrounded by a luminous relativistic accretion disk',
  },
};

const STAR_DELAY_CLASSES = [
  '[animation-delay:0ms]',
  '[animation-delay:45ms]',
  '[animation-delay:90ms]',
  '[animation-delay:135ms]',
  '[animation-delay:180ms]',
  '[animation-delay:225ms]',
  '[animation-delay:270ms]',
  '[animation-delay:315ms]',
  '[animation-delay:360ms]',
  '[animation-delay:405ms]',
] as const;

function readSavedBest(): SavedBestRecord | null {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedBestRecord>;
    if (typeof parsed.bestStars !== 'number') return null;
    return {
      bestStars: parsed.bestStars,
      bestPercent: parsed.bestPercent ?? parsed.bestStars * 10,
      rankTitle: parsed.rankTitle ?? 'Explorer',
      gamesPlayed: parsed.gamesPlayed ?? 1,
    };
  } catch {
    return null;
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function SpaceQuizPage() {
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [category, setCategory] = useState<QuizCategoryId>('mixed');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('all');
  const [quizLength, setQuizLength] = useState<5 | 10>(10);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [popupQuip, setPopupQuip] = useState<string>('');
  const [showReview, setShowReview] = useState<boolean>(false);
  const [copiedScore, setCopiedScore] = useState<boolean>(false);
  const [savedBest, setSavedBest] = useState<SavedBestRecord | null>(() => readSavedBest());

  const copyTimerRef = useRef<number | null>(null);
  const quizStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = questions[currentIdx] ?? null;
  const hasAnswered = selectedOption !== null;
  const isCurrentCorrect =
    hasAnswered && currentQuestion !== null && selectedOption === currentQuestion.correctIndex;

  const score = useMemo(
    () => answers.reduce((acc, rec) => acc + (rec.isCorrect ? 1 : 0), 0),
    [answers]
  );

  const percentage = useMemo(() => {
    if (questions.length === 0) return 0;
    return Math.round((score / questions.length) * 100);
  }, [score, questions.length]);

  const evaluation = useMemo(
    () => evaluateQuizPerformance(score, Math.max(1, questions.length)),
    [score, questions.length]
  );

  const selectedCategoryMeta =
    QUIZ_CATEGORIES.find((c) => c.id === category) ?? QUIZ_CATEGORIES[0];

  const startQuiz = useCallback(
    (
      nextCategory: QuizCategoryId = category,
      nextDifficulty: QuizDifficulty = difficulty,
      nextLength: 5 | 10 = quizLength
    ) => {
      const picked = pickQuizQuestions(nextCategory, nextDifficulty, nextLength);
      setQuestions(picked);
      setCurrentIdx(0);
      setSelectedOption(null);
      setAnswers([]);
      setStreak(0);
      setBestStreak(0);
      setPopupQuip('');
      setShowReview(false);
      setCopiedScore(false);
      setPhase('playing');
      trackEvent('start_space_quiz', {
        category: nextCategory,
        difficulty: nextDifficulty,
        length: nextLength,
      });
      window.requestAnimationFrame(() => {
        quizStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [category, difficulty, quizLength]
  );

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      if (!currentQuestion || selectedOption !== null) return;
      const correct = optionIdx === currentQuestion.correctIndex;
      setSelectedOption(optionIdx);

      const quipPool = correct ? CORRECT_QUIPS : INCORRECT_QUIPS;
      const quip =
        quipPool[
          (currentIdx + optionIdx + Math.floor(Math.random() * quipPool.length)) % quipPool.length
        ];
      setPopupQuip(quip);

      setAnswers((prev) => [
        ...prev,
        { question: currentQuestion, selectedIndex: optionIdx, isCorrect: correct },
      ]);

      if (correct) {
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        setStreak(0);
      }
    },
    [currentQuestion, selectedOption, currentIdx]
  );

  const handleAdvance = useCallback(() => {
    if (selectedOption === null) return;
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setPopupQuip('');
    } else {
      const finalScore = answers.reduce((acc, rec) => acc + (rec.isCorrect ? 1 : 0), 0);
      const finalEval = evaluateQuizPerformance(finalScore, Math.max(1, questions.length));
      const finalPct = Math.round((finalScore / Math.max(1, questions.length)) * 100);
      setSavedBest((prev) => {
        const nextRecord: SavedBestRecord = {
          bestStars: prev ? Math.max(prev.bestStars, finalEval.stars) : finalEval.stars,
          bestPercent: prev ? Math.max(prev.bestPercent, finalPct) : finalPct,
          rankTitle:
            !prev || finalEval.stars >= prev.bestStars ? finalEval.rankTitle : prev.rankTitle,
          gamesPlayed: (prev?.gamesPlayed ?? 0) + 1,
        };
        try {
          window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, JSON.stringify(nextRecord));
        } catch {
          // Ignore storage quota errors
        }
        return nextRecord;
      });
      setPhase('summary');
      trackEvent('complete_space_quiz', {
        category,
        length: questions.length,
        score: finalScore,
        stars: finalEval.stars,
      });
    }
  }, [selectedOption, currentIdx, questions.length, answers, category]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (selectedOption === null && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (currentQuestion && idx >= 0 && idx < currentQuestion.options.length) {
          handleSelectOption(idx);
        }
      } else if (selectedOption !== null && e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, selectedOption, currentQuestion, handleSelectOption, handleAdvance]);

  const handleCopyScore = async () => {
    const filledStars = '★'.repeat(evaluation.stars);
    const emptyStars = '☆'.repeat(10 - evaluation.stars);
    const shareText = `SpotCosmos Space Knowledge Quiz\nScore: ${score}/${questions.length} (${percentage}%)\nRating: ${filledStars}${emptyStars} (${evaluation.stars}/10 Stars)\nRank: ${evaluation.rankTitle}\nTopic: ${selectedCategoryMeta.label}\nTry it: https://spotcosmos.com/space-quiz/`;
    const ok = await copyToClipboard(shareText);
    if (!ok) return;
    setCopiedScore(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedScore(false);
    }, 2200);
    trackEvent('copy_quiz_score', { score, total: questions.length, stars: evaluation.stars });
  };

  const countForCategory = (catId: QuizCategoryId) =>
    catId === 'mixed'
      ? SPACE_QUIZ_QUESTIONS.length
      : SPACE_QUIZ_QUESTIONS.filter((q) => q.category === catId).length;

  const progressPct =
    questions.length > 0
      ? Math.round(((currentIdx + (hasAnswered ? 1 : 0)) / questions.length) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#070B16]/90 text-white pb-20">
      <OuterSpacePageBanner
        title="Space Quiz"
        subtitle="Test your cosmic instincts across 54 illustrated astronomy and spaceflight questions with instant explanations, bonus space facts, and a 10-star rating."
        headingId="space-quiz-heading"
      >
        {savedBest && (
          <p className="font-mono text-xs text-[#CCFF00]">
            Personal Best: {savedBest.bestStars} / 10 ★ · {savedBest.rankTitle}
          </p>
        )}
      </OuterSpacePageBanner>

      <div ref={quizStageRef} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 scroll-mt-20">
        {phase === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <section
              aria-label="Choose a quiz topic"
              className="lg:col-span-7 cosmic-card-glow p-6 sm:p-8 flex flex-col justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] text-[#38BDF8]">
                    1. Choose Topic
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {SPACE_QUIZ_QUESTIONS.length} questions
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Select one space discipline or play a mixed mission.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {QUIZ_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  const art = CATEGORY_ARTWORK[cat.id];
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      aria-pressed={active}
                      className={`group text-left border overflow-hidden transition-all cursor-pointer flex flex-col ${
                        active
                          ? 'border-[#38BDF8] ring-1 ring-[#38BDF8] bg-sky-400/10'
                          : 'border-white/25 bg-[#070B16]/60 hover:border-[#38BDF8]/70'
                      }`}
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#070B16]/90">
                        <img
                          src={art.src}
                          alt={art.alt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
                        />
                        <span className="absolute bottom-2 left-3 font-mono text-[11px] font-semibold tabular-nums text-white">
                          {countForCategory(cat.id)} Questions
                        </span>
                        {active && (
                          <span className="absolute top-2 right-2 w-6 h-6 bg-[#38BDF8] text-black inline-flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1 flex-1">
                        <span className="font-display text-sm font-semibold text-white block">
                          {cat.label}
                        </span>
                        <p className="text-xs text-slate-400 leading-relaxed">{cat.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              aria-label="Mission parameters and start quiz"
              className="lg:col-span-5 cosmic-card p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-6">
                <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] text-[#38BDF8]">
                  2. Flight Setup
                </h2>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Difficulty
                  </p>
                  <div
                    role="group"
                    aria-label="Quiz difficulty"
                    className="grid grid-cols-3 border border-white/30 divide-x divide-white/20 bg-[#070B16]/90"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'cadet', label: 'Cadet' },
                        { id: 'specialist', label: 'Specialist' },
                      ] as const
                    ).map((lvl) => {
                      const active = difficulty === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setDifficulty(lvl.id)}
                          aria-pressed={active}
                          className={`min-h-[42px] px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#38BDF8] text-black'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Length
                  </p>
                  <div
                    role="group"
                    aria-label="Number of questions"
                    className="grid grid-cols-2 border border-white/30 divide-x divide-white/20 bg-[#070B16]/90"
                  >
                    {([5, 10] as const).map((len) => {
                      const active = quizLength === len;
                      return (
                        <button
                          key={len}
                          type="button"
                          onClick={() => setQuizLength(len)}
                          aria-pressed={active}
                          className={`min-h-[42px] px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#38BDF8] text-black'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {len} Questions
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/20 space-y-3">
                <p className="text-xs text-slate-300">
                  Selected: <strong className="text-white">{selectedCategoryMeta.label}</strong> ·{' '}
                  {quizLength} questions
                </p>
                <button
                  type="button"
                  onClick={() => startQuiz()}
                  className="cosmic-cta-magenta w-full min-h-[48px] text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>Start Quiz</span>
                </button>
              </div>
            </section>

            {/* Visual Warm-Up Facts Gallery */}
            <section
              aria-labelledby="quiz-visual-facts-heading"
              className="lg:col-span-12 pt-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/15">
                <div>
                  <h2
                    id="quiz-visual-facts-heading"
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] text-[#CCFF00]"
                  >
                    Cosmic Warm-Up Facts
                  </h2>
                  <p className="text-xs sm:text-sm text-[#E6EFF7] mt-1">
                    Six illustrated real-world space facts to sharpen your instincts before liftoff.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Royalty-free original science visuals
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {QUIZ_VISUAL_FACTS.map((item) => (
                  <article
                    key={item.id}
                    className="cosmic-card overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#070B16]/90">
                        <ResilientImage
                          src={item.image}
                          alt={item.imageAlt}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                        />
                        <span className="absolute bottom-2.5 left-3.5 font-mono text-xs font-semibold text-[#CCFF00]">
                          {item.metric}
                        </span>
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="text-[11px] font-medium text-slate-300">
                          {item.category}
                        </div>
                        <h3 className="font-display text-base font-semibold text-white leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#E6EFF7] leading-relaxed">
                          {item.fact}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-2.5 border-t border-white/15 text-[10.5px] text-slate-400">
                      {item.credit}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {phase === 'playing' && currentQuestion && (
          <section
            aria-label="Active quiz question"
            className="max-w-4xl mx-auto cosmic-card-glow overflow-hidden"
          >
            <div className="px-5 sm:px-8 pt-5 pb-4 bg-[#070B16]/60 border-b border-white/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-400 font-mono tabular-nums">
                  <span className="font-semibold text-white">
                    Question {currentIdx + 1} / {questions.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans text-[#38BDF8]">{currentQuestion.categoryLabel}</span>
                </div>

                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="text-emerald-300 font-semibold">Score {score}</span>
                  {streak >= 2 && (
                    <span className="text-[#38BDF8] font-semibold">Streak {streak}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPhase('setup')}
                    className="inline-flex items-center gap-1 min-h-[36px] px-2 font-sans text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Setup</span>
                  </button>
                </div>
              </div>

              <div
                role="progressbar"
                aria-valuenow={currentIdx + (hasAnswered ? 1 : 0)}
                aria-valuemin={0}
                aria-valuemax={questions.length}
                className="h-1.5 w-full bg-white/10 overflow-hidden"
              >
                <div
                  className="h-full bg-[#38BDF8] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <figure className="overflow-hidden border border-white/20 bg-[#070B16]/90">
                <div className="relative h-44 sm:h-56 w-full overflow-hidden">
                  <ResilientImage
                    src={currentQuestion.image}
                    alt={currentQuestion.imageAlt}
                    fallbackTitle={currentQuestion.categoryLabel}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                  />
                  <figcaption className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] text-slate-200">
                    <span className="truncate">{currentQuestion.imageAlt}</span>
                    <span className="font-mono text-[10px] text-slate-300 shrink-0 hidden sm:inline">
                      Royalty-Free Visual
                    </span>
                  </figcaption>
                </div>
              </figure>

              <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOption = idx === currentQuestion.correctIndex;

                  let stateClass =
                    'border-white/25 bg-[#070B16]/60 text-white hover:border-[#CCFF00] hover:bg-white/[0.05] cursor-pointer';

                  if (hasAnswered) {
                    if (isCorrectOption) {
                      stateClass =
                        'border-emerald-400 bg-emerald-500/15 text-emerald-100 cursor-default';
                    } else if (isSelected) {
                      stateClass = 'border-rose-400 bg-rose-500/15 text-rose-100 cursor-default';
                    } else {
                      stateClass =
                        'border-white/10 bg-[#070B16]/30 text-slate-500 opacity-70 cursor-default';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full min-h-[54px] px-4 py-3.5 border text-left flex items-center justify-between gap-3 transition-colors ${stateClass}`}
                    >
                      <span className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                            hasAnswered && isCorrectOption
                              ? 'border-emerald-400 bg-emerald-400 text-black'
                              : hasAnswered && isSelected
                                ? 'border-rose-400 bg-rose-400 text-black'
                                : 'border-white/40 bg-[#070B16]/90 text-[#CCFF00]'
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm sm:text-[15px] font-medium leading-snug">
                          {opt}
                        </span>
                      </span>

                      {hasAnswered && isCorrectOption && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {hasAnswered && isSelected && !isCorrectOption && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  key={`${currentQuestion.id}-feedback`}
                  className={`quiz-panel-enter border p-5 space-y-3.5 ${
                    isCurrentCorrect
                      ? 'border-emerald-400/50 bg-emerald-500/10'
                      : 'border-rose-400/50 bg-rose-500/10'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-display text-sm sm:text-base font-semibold text-white">
                    <span className={isCurrentCorrect ? 'text-emerald-300' : 'text-rose-300'}>
                      {isCurrentCorrect ? 'Correct! ' : 'Not quite. '}
                    </span>
                    {popupQuip}
                  </p>
                  {!isCurrentCorrect && (
                    <p className="text-xs text-slate-200">
                      Right answer:{' '}
                      <strong className="text-emerald-300">
                        {currentQuestion.options[currentQuestion.correctIndex]}
                      </strong>
                    </p>
                  )}
                  <p className="text-sm text-[#E6EFF7] leading-relaxed pt-2 border-t border-white/15">
                    {currentQuestion.explanation}
                  </p>

                  <div className="border border-white/20 bg-[#070B16]/75 px-4 py-3 space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#CCFF00]">
                      Bonus Space Fact
                    </p>
                    <p className="text-xs sm:text-sm text-white leading-relaxed">
                      {currentQuestion.funFact}
                    </p>
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAdvance}
                      className="cosmic-cta-magenta cursor-pointer"
                    >
                      <span>
                        {currentIdx + 1 < questions.length ? 'Next Question' : 'View Scorecard'}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {phase === 'summary' && (
          <section
            aria-label="Quiz final scorecard"
            className="quiz-panel-enter max-w-4xl mx-auto cosmic-card-glow overflow-hidden"
          >
            <div className="p-6 sm:p-9 space-y-7">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 text-xs text-slate-400">
                  <Award className="w-4 h-4 text-[#38BDF8]" />
                  <span>
                    {selectedCategoryMeta.label} · {questions.length} Questions
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#38BDF8]">
                    {evaluation.rankTitle}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {evaluation.headline}
                  </h2>
                </div>

                <div className="pt-1 space-y-2">
                  <div
                    role="img"
                    aria-label={`${evaluation.stars} out of 10 stars`}
                    className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 text-2xl sm:text-3xl leading-none select-none"
                  >
                    {STAR_DELAY_CLASSES.map((delayClass, idx) => {
                      const filled = idx < evaluation.stars;
                      return (
                        <span
                          key={idx}
                          className={`quiz-star-pop inline-block ${delayClass} ${
                            filled ? 'text-amber-400' : 'text-slate-700'
                          }`}
                        >
                          {filled ? '★' : '☆'}
                        </span>
                      );
                    })}
                  </div>
                  <p className="font-mono tabular-nums text-xs sm:text-sm text-[#38BDF8]">
                    {evaluation.stars} / 10 Stars
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/20 border border-white/20 bg-[#070B16]/60">
                <div className="p-4 text-center space-y-0.5">
                  <p className="text-xs text-slate-400">Score</p>
                  <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
                    {score} / {questions.length}
                  </p>
                </div>
                <div className="p-4 text-center space-y-0.5">
                  <p className="text-xs text-slate-400">Accuracy</p>
                  <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#38BDF8]">
                    {percentage}%
                  </p>
                </div>
                <div className="p-4 text-center space-y-0.5">
                  <p className="text-xs text-slate-400">Best Streak</p>
                  <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-300">
                    {bestStreak}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed text-center max-w-2xl mx-auto">
                {evaluation.message}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startQuiz()}
                  className="cosmic-cta-magenta cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Play Again</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyScore}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 border border-white/40 hover:border-[#38BDF8] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedScore ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" />
                      <span>Copy Score</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 border border-white/15 text-slate-300 hover:text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 shrink-0" />
                  <span>Change Topic</span>
                </button>
              </div>
            </div>

            <div className="border-t border-white/20 bg-[#070B16]/50">
              <button
                type="button"
                onClick={() => setShowReview((prev) => !prev)}
                aria-expanded={showReview}
                className="w-full min-h-[52px] px-6 sm:px-9 py-3.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-white hover:text-[#38BDF8] transition-colors cursor-pointer"
              >
                <span>Review Answers ({answers.length})</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#38BDF8] transition-transform duration-150 ${
                    showReview ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showReview && (
                <div className="px-6 sm:px-9 pb-7 space-y-3 border-t border-white/15 pt-4">
                  {answers.map((rec, i) => (
                    <article
                      key={rec.question.id}
                      className="border border-white/20 bg-[#070B16]/90 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-white leading-snug">
                          <span className="font-mono text-[#38BDF8] mr-2">
                            {String(i + 1).padStart(2, '0')}.
                          </span>
                          {rec.question.question}
                        </p>
                        {rec.isCorrect ? (
                          <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap shrink-0">
                            Correct
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-rose-300 whitespace-nowrap shrink-0">
                            Missed
                          </span>
                        )}
                      </div>

                      <div className="text-xs space-y-1">
                        {!rec.isCorrect && (
                          <p className="text-rose-300">
                            Your answer: {rec.question.options[rec.selectedIndex]}
                          </p>
                        )}
                        <p className="text-emerald-300">
                          Correct answer: {rec.question.options[rec.question.correctIndex]}
                        </p>
                      </div>

                      <p className="text-xs text-[#E6EFF7] leading-relaxed">
                        {rec.question.explanation}
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-white/10">
                        <strong className="text-[#CCFF00]">Bonus Fact:</strong>{' '}
                        {rec.question.funFact}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
