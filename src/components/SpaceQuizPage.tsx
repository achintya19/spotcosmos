import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Copy,
  Orbit,
  Play,
  Rocket,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  CORRECT_QUIPS,
  evaluateQuizPerformance,
  INCORRECT_QUIPS,
  pickQuizQuestions,
  QUIZ_CATEGORIES,
  SPACE_QUIZ_QUESTIONS,
  type QuizCategoryId,
  type QuizDifficulty,
  type QuizQuestion,
} from '../data/spaceQuizData';
import { ROUTES } from '../lib/routes';
import { trackEvent } from '../lib/analytics';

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

const EXPLORE_CARDS = [
  {
    kicker: 'Quick Reads · 18 Myths',
    title: 'Space Myth Buster',
    desc: 'Bust 18 famous cosmic myths in 40 seconds each with real orbital mechanics and spacecraft evidence.',
    href: ROUTES.spaceMyths,
    image: '/src/assets/images/topic_astronaut_spacewalk_1796462245801.jpg',
    imageAlt: 'Astronaut performing an orbital spacewalk above Earth',
  },
  {
    kicker: 'Interactive 3D · WebGL',
    title: '3D Solar System Explorer',
    desc: 'Orbit the Sun and inspect all eight planets, planetary rings, and moons in real time.',
    href: ROUTES.solarSystem3D,
    image: '/src/assets/images/cinema_jupiter_storms_1796458274286.jpg',
    imageAlt: 'Swirling cloud bands and storms across Jupiter',
  },
  {
    kicker: 'ISRO · NASA · ESA · JAXA',
    title: 'Space Missions Archive',
    desc: 'Dive into verified dossiers for Chandrayaan, Aditya-L1, Gaganyaan, Artemis, Voyager, and JWST.',
    href: ROUTES.missions,
    image: '/src/assets/images/subtopic_lunar_base_southpole_1796464253855.jpg',
    imageAlt: 'Lunar south pole exploration mission landscape',
  },
] as const;

const RANK_TIERS = [
  { stars: '9–10 ★', title: 'Commander / Astrophysicist', note: 'Stellar mastery & cosmic intuition' },
  { stars: '7–8 ★', title: 'Mission Specialist', note: 'Strong space knowledge & sharp instincts' },
  { stars: '4–6 ★', title: 'Orbital Cadet', note: 'Growing curiosity across the cosmos' },
  { stars: '0–3 ★', title: 'Starlight Explorer', note: 'Every astronomer starts by looking up' },
] as const;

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

function getLightCardRankTone(stars: number): string {
  if (stars >= 9) return 'text-[#B81474]';
  if (stars >= 7) return 'text-cyan-700';
  if (stars >= 4) return 'text-indigo-700';
  return 'text-emerald-700';
}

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

  // Keyboard shortcuts: 1-4 to pick answer, Enter to advance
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
    <div className="relative min-h-screen bg-[#141347] text-slate-100 overflow-x-clip">
      {/* Luminous Cyan & Magenta Deep-Indigo Ambient Glow + Dotted Wave Mesh */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-28 left-1/4 w-[44rem] h-[24rem] rounded-full bg-cyan-400/18 blur-3xl" />
        <div className="absolute top-1/3 -right-16 w-[36rem] h-[28rem] rounded-full bg-[#D91A8C]/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[30rem] h-[22rem] rounded-full bg-indigo-500/18 blur-3xl" />

        {/* Signature Luminous Dotted Orbital Wave Graphic */}
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-full opacity-55"
        >
          <defs>
            <linearGradient id="quizWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#818CF8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#D91A8C" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="quizWaveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D91A8C" stopOpacity="0.4" />
              <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path
            d="M-60 220 C 260 110, 560 330, 920 210 C 1180 125, 1340 240, 1500 180"
            fill="none"
            stroke="url(#quizWaveGrad1)"
            strokeWidth="1.5"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
          <path
            d="M-40 265 C 290 160, 580 375, 950 250 C 1210 165, 1360 285, 1520 225"
            fill="none"
            stroke="url(#quizWaveGrad1)"
            strokeWidth="1.4"
            strokeDasharray="2 12"
            strokeLinecap="round"
          />
          <path
            d="M-20 315 C 320 215, 620 420, 980 295 C 1230 210, 1370 330, 1520 275"
            fill="none"
            stroke="url(#quizWaveGrad2)"
            strokeWidth="1.2"
            strokeDasharray="2 14"
            strokeLinecap="round"
          />
          <path
            d="M-60 520 C 280 430, 660 610, 1020 490 C 1240 420, 1380 510, 1520 465"
            fill="none"
            stroke="url(#quizWaveGrad2)"
            strokeWidth="1.3"
            strokeDasharray="2 11"
            strokeLinecap="round"
          />
          <path
            d="M-40 565 C 310 475, 690 645, 1050 530 C 1260 465, 1390 555, 1520 510"
            fill="none"
            stroke="url(#quizWaveGrad1)"
            strokeWidth="1.1"
            strokeDasharray="2 13"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 pb-16 sm:pb-24 space-y-10 sm:space-y-12">
        {/* TOP LUMINOUS WHITE 4-COLUMN HIGHLIGHT BANNER (matching reference hero card) */}
        <section
          aria-label="Space Quiz highlights"
          className="rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/80 shadow-[0_-6px_28px_rgba(34,211,238,0.34),0_12px_36px_rgba(217,26,140,0.24),0_20px_44px_rgba(7,6,36,0.52)] overflow-hidden"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200">
            <div className="bg-white p-4 sm:p-6 text-center flex flex-col items-center">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-3">
                <Orbit className="w-5 h-5" />
              </span>
              <h2 className="font-display text-sm sm:text-[15px] font-bold text-[#1B1954] leading-snug">
                4 Cosmic Categories
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-[200px]">
                Solar System, ISRO &amp; global spaceflight, black holes, or mixed cosmos.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 text-center flex flex-col items-center">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-3">
                <Rocket className="w-5 h-5" />
              </span>
              <h2 className="font-display text-sm sm:text-[15px] font-bold text-[#1B1954] leading-snug">
                {SPACE_QUIZ_QUESTIONS.length} Verified Questions
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-[200px]">
                Instant reaction feedback and concise astrophysics explanations on every turn.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 text-center flex flex-col items-center">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-3">
                <Star className="w-5 h-5" />
              </span>
              <h2 className="font-display text-sm sm:text-[15px] font-bold text-[#1B1954] leading-snug">
                10-Star Cosmic Rating
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-[200px]">
                Earn proportional star ratings and climb from Starlight Explorer to Commander.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 text-center flex flex-col items-center">
              <span className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-[#D91A8C] text-white inline-flex items-center justify-center shadow-sm mb-3">
                <Trophy className="w-5 h-5" />
              </span>
              <h2 className="font-display text-sm sm:text-[15px] font-bold text-[#1B1954] leading-snug">
                {savedBest ? `Best: ${savedBest.bestStars} / 10 ★` : 'Ready for Launch'}
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-[200px]">
                {savedBest
                  ? `${savedBest.rankTitle} · ${savedBest.gamesPlayed} ${savedBest.gamesPlayed === 1 ? 'flight' : 'flights'} logged`
                  : 'Complete a 5- or 10-question mission to record your personal best.'}
              </p>
            </div>
          </div>
        </section>

        {/* CENTERED BOLD ICE-CYAN HEADLINE OVER DEEP-INDIGO DOT FIELD */}
        <header className="text-center space-y-3 max-w-3xl mx-auto px-2">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#C8ECFF] leading-[1.15] [text-wrap:balance]">
            Space Knowledge Quiz.
            <br className="hidden sm:inline" /> Test Your Cosmic Instincts.
          </h1>
          <p className="text-sm sm:text-base text-indigo-100/85 leading-relaxed max-w-2xl mx-auto">
            Choose your mission focus, answer real astronomy and spaceflight questions with instant
            science explanations, and unlock your 10-star rating.
          </p>
        </header>

        {/* INTERACTIVE QUIZ STAGE ANCHOR */}
        <div ref={quizStageRef} className="scroll-mt-20">
          {/* PHASE 1: SETUP — TWO LUMINOUS WHITE CARDS SIDE-BY-SIDE */}
          {phase === 'setup' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* LEFT LUMINOUS WHITE CARD: TOPIC SELECTION WITH SPACE ARTWORK */}
              <section
                aria-label="Choose a quiz topic"
                className="lg:col-span-7 rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/65 shadow-[0_-4px_22px_rgba(34,211,238,0.24),0_12px_32px_rgba(217,26,140,0.2),0_18px_40px_rgba(7,6,36,0.5)] p-6 sm:p-8 flex flex-col justify-between gap-5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1954]">
                      1. Choose Your Topic
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {SPACE_QUIZ_QUESTIONS.length} curated questions
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Select one space discipline or fly a mixed mission across all three.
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
                        className={`group text-left rounded-[4px] border overflow-hidden transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] flex flex-col ${
                          active
                            ? 'border-[#D91A8C] ring-2 ring-[#D91A8C]/25 bg-[#FFF6FB]'
                            : 'border-slate-200 bg-white hover:border-cyan-400 hover:shadow-md'
                        }`}
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#141347]">
                          <img
                            src={art.src}
                            alt={art.alt}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#141347]/70 via-transparent to-transparent"
                          />
                          <span className="absolute bottom-2 left-3 font-mono text-[11px] font-semibold tabular-nums text-white drop-shadow">
                            {countForCategory(cat.id)} Questions
                          </span>
                          {active && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#D91A8C] text-white inline-flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        <div className="p-3.5 space-y-1 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm sm:text-[15px] font-bold text-[#1B1954]">
                              {cat.label}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`text-sm font-bold transition-transform ${
                                active
                                  ? 'text-[#D91A8C]'
                                  : 'text-slate-400 group-hover:text-[#D91A8C] group-hover:translate-x-0.5'
                              }`}
                            >
                              ›
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* RIGHT LUMINOUS WHITE CARD: DIFFICULTY, LENGTH, RANKS & MAGENTA LAUNCH CTA */}
              <section
                aria-label="Mission parameters and start quiz"
                className="lg:col-span-5 rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/65 shadow-[0_-4px_22px_rgba(34,211,238,0.24),0_12px_32px_rgba(217,26,140,0.2),0_18px_40px_rgba(7,6,36,0.5)] p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1954]">
                      2. Flight Parameters
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Pick your challenge tier and run length before liftoff.
                    </p>
                  </div>

                  {/* Difficulty Selector */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#1B1954] tracking-wide">
                      Difficulty Level
                    </p>
                    <div
                      role="group"
                      aria-label="Quiz difficulty"
                      className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-100 border border-slate-200"
                    >
                      {(
                        [
                          { id: 'all', label: 'All Levels' },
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
                            className={`min-h-[42px] px-2 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#1B1954] text-white shadow-sm'
                                : 'text-slate-600 hover:text-[#1B1954]'
                            }`}
                          >
                            {lvl.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quiz Length Selector */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#1B1954] tracking-wide">
                      Mission Length
                    </p>
                    <div
                      role="group"
                      aria-label="Number of questions"
                      className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 border border-slate-200"
                    >
                      {([5, 10] as const).map((len) => {
                        const active = quizLength === len;
                        return (
                          <button
                            key={len}
                            type="button"
                            onClick={() => setQuizLength(len)}
                            aria-pressed={active}
                            className={`min-h-[42px] px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#1B1954] text-white shadow-sm'
                                : 'text-slate-600 hover:text-[#1B1954]'
                            }`}
                          >
                            {len} Questions
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 10-Star Rank Scale Breakdown (mirrors reference card bullet list) */}
                  <div className="pt-4 border-t border-slate-200 space-y-2.5">
                    <p className="text-xs font-bold text-[#1B1954] tracking-wide">
                      10-Star Cosmic Ranks
                    </p>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {RANK_TIERS.map((tier) => (
                        <li key={tier.stars} className="flex items-start gap-2.5">
                          <span className="font-mono tabular-nums font-bold text-[#9E1265] shrink-0 w-[52px]">
                            {tier.stars}
                          </span>
                          <span>
                            <strong className="text-[#1B1954]">{tier.title}</strong> — {tier.note}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Launch Footer with Signature Magenta CTA */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <p className="text-xs text-slate-500">
                    Selected:{' '}
                    <strong className="text-[#1B1954]">{selectedCategoryMeta.label}</strong> ·{' '}
                    {quizLength} questions
                  </p>
                  <button
                    type="button"
                    onClick={() => startQuiz()}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-full bg-[#D91A8C] hover:bg-[#B81474] text-white font-display text-sm font-bold tracking-wide shadow-[0_8px_22px_rgba(217,26,140,0.36)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] focus-visible:ring-offset-2"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>Start Space Quiz</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {/* PHASE 2: INTERACTIVE QUESTION STAGE (LUMINOUS WHITE CARD) */}
          {phase === 'playing' && currentQuestion && (
            <section
              aria-label="Active quiz question"
              className="max-w-4xl mx-auto rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/80 shadow-[0_-6px_28px_rgba(34,211,238,0.3),0_14px_36px_rgba(217,26,140,0.22),0_20px_44px_rgba(7,6,36,0.54)] overflow-hidden"
            >
              {/* Progress Header */}
              <div className="px-5 sm:px-8 pt-5 pb-4 bg-slate-50/90 border-b border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-600 font-mono tabular-nums">
                    <span className="font-bold text-[#1B1954]">
                      Question {currentIdx + 1} / {questions.length}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-sans font-medium text-[#9E1265]">
                      {currentQuestion.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-sans capitalize text-slate-500">
                      {currentQuestion.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-emerald-700 font-bold">Score {score}</span>
                    {streak >= 2 && (
                      <span className="text-[#B81474] font-bold">Streak {streak}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setPhase('setup')}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2 rounded-md font-sans font-medium text-slate-500 hover:text-[#1B1954] hover:bg-slate-200/60 transition-colors cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Setup</span>
                    </button>
                  </div>
                </div>

                {/* Cyan-to-Magenta Progress Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={currentIdx + (hasAnswered ? 1 : 0)}
                  aria-valuemin={0}
                  aria-valuemax={questions.length}
                  className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
                >
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-[#D91A8C] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Question & Multiple Choice Options */}
              <div className="p-5 sm:p-8 space-y-6">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1954] leading-snug [text-wrap:balance]">
                  {currentQuestion.question}
                </h2>

                <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrectOption = idx === currentQuestion.correctIndex;

                    let stateClass =
                      'border-slate-200 bg-slate-50/75 text-[#1B1954] hover:border-[#D91A8C] hover:bg-[#FFF5FA] cursor-pointer';

                    if (hasAnswered) {
                      if (isCorrectOption) {
                        stateClass =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 cursor-default';
                      } else if (isSelected) {
                        stateClass = 'border-rose-500 bg-rose-50 text-rose-950 cursor-default';
                      } else {
                        stateClass =
                          'border-slate-200 bg-slate-50/50 text-slate-400 opacity-75 cursor-default';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full min-h-[54px] px-4 py-3.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] ${stateClass}`}
                      >
                        <span className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                              hasAnswered && isCorrectOption
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : hasAnswered && isSelected
                                  ? 'border-rose-500 bg-rose-500 text-white'
                                  : 'border-slate-300 bg-white text-[#1B1954]'
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="text-sm sm:text-[15px] font-medium leading-snug">
                            {opt}
                          </span>
                        </span>

                        {hasAnswered && isCorrectOption && (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-600 shrink-0"
                            aria-label="Correct answer"
                          />
                        )}
                        {hasAnswered && isSelected && !isCorrectOption && (
                          <XCircle
                            className="w-5 h-5 text-rose-600 shrink-0"
                            aria-label="Incorrect answer"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Visual Reaction Popup (Funny Thumbs Up / Sad Emoji) + Explanation */}
                {hasAnswered && (
                  <div
                    key={`${currentQuestion.id}-feedback`}
                    className={`quiz-panel-enter rounded-xl border-2 p-4 sm:p-5 space-y-3 ${
                      isCurrentCorrect
                        ? 'border-emerald-400 bg-emerald-50/90'
                        : 'border-rose-400 bg-rose-50/90'
                    }`}
                    role="status"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        aria-hidden="true"
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl sm:text-3xl shrink-0 border ${
                          isCurrentCorrect
                            ? 'quiz-emoji-thumbs bg-white border-emerald-300 shadow-sm'
                            : 'quiz-emoji-sad bg-white border-rose-300 shadow-sm'
                        }`}
                      >
                        {isCurrentCorrect ? '👍' : '😢'}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`font-display text-sm sm:text-base font-bold ${
                            isCurrentCorrect ? 'text-emerald-800' : 'text-rose-800'
                          }`}
                        >
                          {isCurrentCorrect ? 'Correct! ' : 'Not quite! '}
                          <span className="font-semibold text-[#1B1954]">{popupQuip}</span>
                        </p>
                        {!isCurrentCorrect && (
                          <p className="text-xs text-slate-700 mt-0.5">
                            Right answer:{' '}
                            <strong className="text-emerald-800">
                              {currentQuestion.options[currentQuestion.correctIndex]}
                            </strong>
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-200/80">
                      {currentQuestion.explanation}
                    </p>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#D91A8C] hover:bg-[#B81474] text-white font-display text-sm font-bold shadow-[0_6px_18px_rgba(217,26,140,0.32)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] focus-visible:ring-offset-2"
                      >
                        <span>
                          {currentIdx + 1 < questions.length
                            ? 'Next Question'
                            : 'View 10-Star Scorecard'}
                        </span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                )}

                {!hasAnswered && (
                  <p className="hidden sm:block text-xs text-slate-500">
                    Tip: Press keys <span className="font-mono text-[#1B1954]">1–4</span> to pick
                    an answer and <span className="font-mono text-[#1B1954]">Enter</span> to
                    continue.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* PHASE 3: FINAL SCORECARD & 10-STAR RATING (LUMINOUS WHITE CARD) */}
          {phase === 'summary' && (
            <section
              aria-label="Quiz final scorecard"
              className="quiz-panel-enter max-w-4xl mx-auto rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/80 shadow-[0_-6px_28px_rgba(34,211,238,0.32),0_14px_36px_rgba(217,26,140,0.24),0_20px_44px_rgba(7,6,36,0.54)] overflow-hidden"
            >
              <div className="p-6 sm:p-9 space-y-7">
                {/* Top Rank & 10-Star Rating */}
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Award className="w-4 h-4 text-[#D91A8C]" />
                    <span>
                      Mission Debrief · {selectedCategoryMeta.label} · {questions.length} Questions
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <p
                      className={`font-display text-xs sm:text-sm font-bold tracking-wide ${getLightCardRankTone(
                        evaluation.stars
                      )}`}
                    >
                      {evaluation.rankTitle}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1954] [text-wrap:balance]">
                      {evaluation.headline}
                    </h2>
                  </div>

                  {/* 10-Star Rating Row */}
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
                              filled
                                ? 'text-amber-500 drop-shadow-[0_2px_6px_rgba(245,158,11,0.35)]'
                                : 'text-slate-300'
                            }`}
                          >
                            {filled ? '★' : '☆'}
                          </span>
                        );
                      })}
                    </div>
                    <p className="font-mono tabular-nums text-xs sm:text-sm text-[#9E1265] font-bold">
                      {evaluation.stars} / 10 Stars
                    </p>
                  </div>
                </div>

                {/* Exact Score Metrics Strip */}
                <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50">
                  <div className="p-4 text-center space-y-0.5">
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500">Exact Score</p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#1B1954]">
                      {score} / {questions.length}
                    </p>
                  </div>
                  <div className="p-4 text-center space-y-0.5">
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500">Accuracy</p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-cyan-700">
                      {percentage}%
                    </p>
                  </div>
                  <div className="p-4 text-center space-y-0.5">
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500">Best Streak</p>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-700">
                      {bestStreak}
                    </p>
                  </div>
                </div>

                {/* Personalized Encouraging Performance Message */}
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5 text-center space-y-3">
                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-2xl mx-auto">
                    {evaluation.message}
                  </p>
                  {evaluation.stars <= 6 && (
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-5 text-xs sm:text-sm">
                      <a
                        href={ROUTES.explore}
                        className="inline-flex items-center gap-1.5 font-bold text-[#1B1954] hover:text-[#D91A8C] transition-colors"
                      >
                        <Compass className="w-4 h-4 shrink-0 text-cyan-600" />
                        <span>Explore the Space Atlas</span>
                      </a>
                      <a
                        href={ROUTES.spaceMyths}
                        className="inline-flex items-center gap-1.5 font-bold text-[#9E1265] hover:text-[#D91A8C] transition-colors"
                      >
                        <span>Read Space Myth Buster</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Replay & Share Actions */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startQuiz()}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-2.5 rounded-full bg-[#D91A8C] hover:bg-[#B81474] text-white font-display text-sm font-bold shadow-[0_8px_20px_rgba(217,26,140,0.34)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91A8C] focus-visible:ring-offset-2"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Play Again</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyScore}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full border-2 border-[#1B1954] bg-white hover:bg-[#1B1954] hover:text-white text-[#1B1954] font-display text-sm font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B1954]"
                  >
                    {copiedScore ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Score Copied!</span>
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
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 hover:text-[#1B1954] hover:border-slate-400 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0" />
                    <span>Change Topic</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Answer Breakdown */}
              <div className="border-t border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setShowReview((prev) => !prev)}
                  aria-expanded={showReview}
                  className="w-full min-h-[52px] px-6 sm:px-9 py-3.5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#1B1954] hover:text-[#D91A8C] transition-colors cursor-pointer"
                >
                  <span>Review Your Answers ({answers.length})</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-150 ${
                      showReview ? 'rotate-180 text-[#D91A8C]' : ''
                    }`}
                  />
                </button>

                {showReview && (
                  <div className="px-6 sm:px-9 pb-7 space-y-3 border-t border-slate-200 pt-4">
                    {answers.map((rec, i) => (
                      <article
                        key={rec.question.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-bold text-[#1B1954] leading-snug">
                            <span className="font-mono text-slate-400 mr-2">
                              {String(i + 1).padStart(2, '0')}.
                            </span>
                            {rec.question.question}
                          </p>
                          {rec.isCorrect ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Correct</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 whitespace-nowrap shrink-0">
                              <XCircle className="w-4 h-4" />
                              <span>Missed</span>
                            </span>
                          )}
                        </div>

                        <div className="text-xs space-y-1">
                          {!rec.isCorrect && (
                            <p className="text-rose-700 font-medium">
                              Your answer: {rec.question.options[rec.selectedIndex]}
                            </p>
                          )}
                          <p className="text-emerald-700 font-semibold">
                            Correct answer: {rec.question.options[rec.question.correctIndex]}
                          </p>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {rec.question.explanation}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* BOTTOM 3-COLUMN MEDIA-TOPPED WHITE CARDS (matching right-hand showcase grid of reference image) */}
        <section
          aria-label="Explore more SpotCosmos sections"
          className="pt-4 space-y-6"
        >
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#C8ECFF] tracking-tight">
              Continue Your Cosmic Exploration
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/80">
              Brush up on space facts, inspect planets in 3D, or read mission dossiers before your
              next quiz run.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EXPLORE_CARDS.map((card) => (
              <a
                key={card.href}
                href={card.href}
                className="group rounded-[4px] bg-white text-[#1B1954] border border-cyan-300/50 shadow-[0_12px_30px_rgba(7,6,36,0.48)] hover:shadow-[0_-4px_22px_rgba(34,211,238,0.28),0_14px_34px_rgba(217,26,140,0.24)] overflow-hidden flex flex-col transition-all"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141347]">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#1B1954] group-hover:text-[#D91A8C] transition-colors leading-snug">
                      {card.title}{' '}
                      <span aria-hidden="true" className="text-[#D91A8C]">
                        ›
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#9E1265]">{card.kicker}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#1B1954] group-hover:text-[#D91A8C] transition-colors">
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
