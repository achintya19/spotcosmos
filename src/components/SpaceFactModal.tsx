import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import { getFactOfTheDay, type SpaceFact } from '../data/spaceFacts';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { trackEvent } from '../lib/analytics';
import { SpaceFactIcon } from './SpaceFactIcon';

interface SpaceFactModalProps {
  open: boolean;
  onClose: () => void;
  fact?: SpaceFact;
  formattedDate?: string;
  dayOfYear?: number;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function SpaceFactModal({
  open,
  onClose,
  fact: factProp,
  formattedDate: formattedDateProp,
  dayOfYear: dayOfYearProp,
}: SpaceFactModalProps) {
  const daily = useMemo(() => getFactOfTheDay(), []);
  const fact = factProp ?? daily.fact;
  const formattedDate = formattedDateProp ?? daily.formattedDate;
  const dayOfYear = dayOfYearProp ?? daily.dayOfYear;
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useDismissibleLayer({
    enabled: open,
    onDismiss: onClose,
    containerRef: cardRef,
  });

  useEffect(() => {
    if (!open) {
      setCopied(false);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    }
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  const handleCopyFact = async () => {
    const shareText = `Space Science Fact of the Day (${formattedDate}) — ${fact.title}: ${fact.fact} — SpotCosmos`;
    const success = await copyTextToClipboard(shareText);
    if (!success) return;

    setCopied(true);
    trackEvent('copy_fact_of_the_day', {
      fact_id: fact.id,
      fact_category: fact.category,
    });

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleDiveDeeperClick = (e: MouseEvent<HTMLAnchorElement>) => {
    trackEvent('fact_dive_deeper', {
      fact_id: fact.id,
      fact_category: fact.category,
      target_route: fact.route,
    });
    if (
      typeof window !== 'undefined' &&
      window.location.pathname.replace(/\/+$/, '') === fact.route.replace(/\/+$/, '')
    ) {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-fact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 sm:p-6 bg-[#040712]/80 backdrop-blur-sm overflow-y-auto cursor-pointer"
    >
      <div
        ref={cardRef}
        className="fact-modal-enter cosmic-card-glow relative w-full max-w-xl overflow-hidden text-white cursor-default"
      >
        {/* Header Row */}
        <div className="relative flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-white/20">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CCFF00] whitespace-nowrap">
              <SpaceFactIcon className="w-3.5 h-3.5 text-[#CCFF00] shrink-0" />
              <span>Fact of the Day</span>
            </span>
            <span aria-hidden="true" className="text-white/40">
              ·
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#DBE6F0] whitespace-nowrap">
              {fact.category}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fact of the Day"
            className="inline-flex items-center justify-center w-10 h-10 rounded-none border border-white/40 text-white/80 hover:text-white hover:border-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="relative px-5 sm:px-6 py-5 sm:py-6">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-400 font-mono tabular-nums">
            <span>{formattedDate}</span>
            <span>Day {dayOfYear} Dispatch</span>
          </div>

          <h2
            id="space-fact-modal-title"
            className="mt-3 font-display text-2xl sm:text-[1.6rem] font-bold text-white leading-snug"
          >
            {fact.title}
          </h2>

          <p className="mt-3.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            {fact.fact}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 px-5 sm:px-6 py-4 border-t border-white/20 bg-[#102030]/75">
          <button
            type="button"
            onClick={handleCopyFact}
            className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-none border text-xs font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
              copied
                ? 'border-[#CCFF00] bg-[#CCFF00]/15 text-[#CCFF00]'
                : 'border-white/40 bg-white/[0.06] text-white hover:border-white hover:bg-white/[0.12]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>Copy Fact</span>
              </>
            )}
          </button>

          <a
            href={fact.route}
            onClick={handleDiveDeeperClick}
            className="cosmic-cta-magenta whitespace-nowrap"
          >
            <span>Explore {fact.routeLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      <p className="text-xs text-slate-400 tracking-wide select-none pointer-events-none">
        Click anywhere outside to continue exploring
      </p>
    </div>
  );
}
