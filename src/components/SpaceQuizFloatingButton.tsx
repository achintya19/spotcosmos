import { ArrowRight, Star } from 'lucide-react';
import { ROUTES } from '../lib/routes';

interface SpaceQuizFloatingButtonProps {
  variant?: 'floating' | 'inline';
}

export function SpaceQuizFloatingButton({
  variant = 'floating',
}: SpaceQuizFloatingButtonProps) {
  const isInline = variant === 'inline';

  if (isInline) {
    return (
      <a
        href={ROUTES.spaceQuiz}
        aria-label="Open Space Knowledge Quiz"
        className="cosmic-card card-interactive w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left"
      >
        <span className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-none border border-white/60 bg-[#141414] text-[#CCFF00] flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 fill-current" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-white">Space Quiz</span>
            <span className="block text-xs text-[#DBE6F0] truncate">
              Test your space knowledge &amp; earn a 10-star rating
            </span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CCFF00] shrink-0">
          <span>Play</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </a>
    );
  }

  return (
    <aside
      id="space-quiz-launcher"
      aria-label="Space Quiz quick link"
      className="cosmic-card card-interactive pointer-events-auto w-[68px] md:w-[72px] overflow-visible"
    >
      <a
        href={ROUTES.spaceQuiz}
        aria-label="Open Space Knowledge Quiz"
        title="Space Quiz"
        className="group relative w-full py-2.5 px-1.5 flex flex-col items-center justify-center gap-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
      >
        <span className="w-8 h-8 rounded-none border border-white/60 bg-[#141414] text-[#CCFF00] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Star className="w-4 h-4 fill-current" />
        </span>

        <span className="text-[9.5px] font-semibold leading-[1.15] text-white tracking-tight">
          Space Quiz
        </span>

        {/* Left-Side Hover Tooltip */}
        <span
          role="tooltip"
          className="pointer-events-none hidden md:block absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-none border border-white/40 bg-[#141414]/98 text-left whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all shadow-xl"
        >
          <span className="block text-xs font-semibold text-white">Space Knowledge Quiz</span>
          <span className="block text-[10px] font-mono text-[#CCFF00] mt-0.5">
            5 or 10 Questions · 10-Star Rating
          </span>
        </span>
      </a>
    </aside>
  );
}
