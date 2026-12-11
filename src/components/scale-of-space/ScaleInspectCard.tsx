import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Crosshair, X } from 'lucide-react';
import type { ScaleMilestone } from '../../data/scaleOfSpaceData';
import {
  formatLightTravelTime,
  formatScientificMeters,
} from '../../data/scaleOfSpaceData';
import {
  getScaleProceduralSprite,
  SPRITE_CANVAS_SIZE,
} from './scaleProceduralSprites';

interface ScaleInspectCardProps {
  milestone: ScaleMilestone;
  index: number;
  total: number;
  onClose: () => void;
  onSelectPrev: () => void;
  onSelectNext: () => void;
  onJumpToScale: (milestone: ScaleMilestone) => void;
}

export function ScaleInspectCard({
  milestone,
  index,
  total,
  onClose,
  onSelectPrev,
  onSelectNext,
  onJumpToScale,
}: ScaleInspectCardProps) {
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 148;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const sprite = getScaleProceduralSprite(milestone.visualKind);
    if (sprite) {
      const pad = 26;
      const srcSize = SPRITE_CANVAS_SIZE - pad * 2;
      ctx.drawImage(sprite, pad, pad, srcSize, srcSize, 0, 0, size, size);
    }
  }, [milestone.visualKind]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const sci = formatScientificMeters(milestone.log10Meters);
  const lightTime = formatLightTravelTime(milestone.log10Meters);
  const accent = milestone.accentColor;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scale-inspect-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#050814]/76 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#0B1022]/96 backdrop-blur-2xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col">
        {/* Vibrant Per-Object Luminous Top Accent Hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${accent}, #38BDF8 55%, #A855F7)`,
          }}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3.5 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold" style={{ color: accent }}>
                {milestone.sourceLabel}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-300">{milestone.realmLabel}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                #{index + 1} of {total}
              </span>
            </p>
            <h2
              id="scale-inspect-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-white leading-tight"
            >
              {milestone.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspection card"
            className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-xl border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          {/* Visual Specimen Showcase + Key Metrics */}
          <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4">
            <div
              className="relative w-[148px] h-[148px] rounded-xl border border-white/15 flex items-center justify-center shrink-0 overflow-hidden"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${accent}26, #070A16 74%)`,
              }}
            >
              <canvas
                ref={previewRef}
                width={148}
                height={148}
                className="w-[148px] h-[148px]"
                aria-hidden="true"
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3 w-full">
              <div className="grid grid-cols-1 gap-2.5">
                <div className="border-b border-white/10 pb-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Exact Diameter / Span
                  </p>
                  <p className="mt-0.5 text-base font-mono tabular-nums font-bold text-white">
                    {milestone.displayDiameter}
                  </p>
                  {milestone.alternateScale && (
                    <p className="text-xs text-slate-400 mt-0.5">{milestone.alternateScale}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Scientific Scale
                    </p>
                    <p className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-sky-200">
                      {sci.mantissa} × 10<sup>{sci.exponent}</sup> m
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      Light Travel Time
                    </p>
                    <p className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-cyan-300">
                      {lightTime}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mass & Composition + Scale Comparison */}
          <div className="divide-y divide-white/10 border-t border-white/10">
            <div className="py-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Mass &amp; Composition
              </p>
              <p className="mt-1 text-sm text-slate-100 leading-snug">
                {milestone.massOrComposition}
              </p>
            </div>

            <div className="pt-3">
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: accent }}
              >
                Scale Comparison
              </p>
              <p className="mt-1 text-sm text-slate-100 leading-relaxed">
                {milestone.comparisonFact}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5 border-t border-white/10 bg-[#080C1B]/90 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSelectPrev}
              disabled={index <= 0}
              aria-label="Inspect smaller object"
              className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Smaller</span>
            </button>
            <button
              type="button"
              onClick={onSelectNext}
              disabled={index >= total - 1}
              aria-label="Inspect larger object"
              className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 rounded-xl border border-white/15 bg-white/[0.04] text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>Larger</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onJumpToScale(milestone);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 border border-cyan-400/45 text-xs font-semibold text-white hover:from-cyan-500/35 hover:to-indigo-500/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-300" />
            <span>Center Scale</span>
          </button>
        </div>
      </div>
    </div>
  );
}
