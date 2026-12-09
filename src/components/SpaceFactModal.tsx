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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 sm:p-6 bg-black/78 backdrop-blur-sm overflow-y-auto cursor-pointer"
    >
      <div
        ref={cardRef}
        className="fact-modal-enter cosmic-card-glow relative w-full max-w-xl overflow-hidden text-[#141A3B] cursor-default"
      >
        {/* Header Row */}
        <div className="relative flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200 bg-white">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full cosmic-icon-gradient px-3 py-1 text-xs font-semibold tracking-wide text-white whitespace-nowrap shadow-sm">
              <SpaceFactIcon className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Fact of the Day</span>
            </span>
            <span className="cosmic-tag-rose whitespace-nowrap">{fact.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fact of the Day"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[3px] border border-slate-200 text-slate-500 hover:text-[#141A3B] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="relative px-5 sm:px-6 py-5 sm:py-6 bg-white">
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500 font-mono tabular-nums">
            <span>{formattedDate}</span>
            <span>Day {dayOfYear} Dispatch</span>
          </div>

          <h2
            id="space-fact-modal-title"
            className="mt-2.5 font-display text-xl sm:text-2xl font-bold text-[#141A3B] leading-snug"
          >
            {fact.title}
          </h2>

          <p className="mt-3.5 text-sm sm:text-[15px] text-[#4B556B] leading-relaxed">
            {fact.fact}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={handleCopyFact}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91B8C] ${
              copied
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                : 'border-slate-300 bg-white text-[#141A3B] hover:border-[#D91B8C] hover:text-[#D91B8C]'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#D91B8C] shrink-0" />
                <span>Copy Fact</span>
              </>
            )}
          </button>

          <a
            href={fact.route}
            onClick={handleDiveDeeperClick}
            className="cosmic-cta-magenta whitespace-nowrap"
          >
            <span>Dive Deeper · {fact.routeLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      <p className="text-xs text-slate-300/85 tracking-wide select-none pointer-events-none">
        Click anywhere outside to continue exploring
      </p>
    </div>
  );
}
