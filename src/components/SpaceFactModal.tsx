import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import type { SpaceFact, SpaceFactCategory } from '../data/spaceFacts';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { trackEvent } from '../lib/analytics';
import { SpaceFactIcon } from './SpaceFactIcon';

interface SpaceFactModalProps {
  open: boolean;
  onClose: () => void;
  fact: SpaceFact;
  formattedDate: string;
  dayOfYear: number;
}

const CATEGORY_PILL_STYLES: Record<SpaceFactCategory, string> = {
  ISRO: 'border-amber-400/35 bg-amber-500/12 text-amber-200',
  'Black Holes': 'border-indigo-400/35 bg-indigo-500/15 text-indigo-200',
  Exoplanets: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200',
  'Solar System': 'border-sky-400/35 bg-sky-500/12 text-sky-200',
  Cosmology: 'border-violet-400/35 bg-violet-500/14 text-violet-200',
  'Human Spaceflight': 'border-cyan-400/35 bg-cyan-500/12 text-cyan-200',
  Observatories: 'border-blue-400/35 bg-blue-500/14 text-blue-200',
  'Deep Universe': 'border-sky-300/35 bg-sky-400/12 text-sky-100',
};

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
  fact,
  formattedDate,
  dayOfYear,
}: SpaceFactModalProps) {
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
    const shareText = `Space Science Fact of the Day (${formattedDate}) — ${fact.title}: ${fact.fact} — CosmicDive`;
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

  const handleDiveDeeperClick = () => {
    trackEvent('fact_dive_deeper', {
      fact_id: fact.id,
      fact_category: fact.category,
      target_route: fact.route,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-fact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/78 backdrop-blur-sm overflow-y-auto"
    >
      <div
        ref={cardRef}
        className="fact-modal-enter relative w-full max-w-xl overflow-hidden rounded-2xl border border-sky-300/20 bg-[#090D18] text-slate-100 shadow-[0_24px_70px_-18px_rgba(2,6,23,0.95)]"
      >
        {/* Subtle top cosmic horizon sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-sky-400/[0.09] via-sky-500/[0.03] to-transparent"
        />

        {/* Header Row */}
        <div className="relative flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-2.5 py-1 text-xs font-semibold tracking-wide text-sky-200 whitespace-nowrap">
              <SpaceFactIcon className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>Fact of the Day</span>
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${CATEGORY_PILL_STYLES[fact.category]}`}
            >
              {fact.category}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fact of the Day"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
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
            className="mt-2.5 font-display text-xl sm:text-2xl font-semibold text-white leading-snug"
          >
            {fact.title}
          </h2>

          <p className="mt-3.5 text-sm sm:text-[15px] text-slate-200/95 leading-relaxed">
            {fact.fact}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 px-5 sm:px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          <button
            type="button"
            onClick={handleCopyFact}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-xs font-semibold tracking-wide transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
              copied
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/15 bg-white/[0.04] text-slate-200 hover:border-sky-300/40 hover:bg-sky-400/10 hover:text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Copied!</span>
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
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-300 hover:bg-sky-200 text-[#06080F] text-xs font-semibold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D18]"
          >
            <span>Dive Deeper · {fact.routeLabel}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
