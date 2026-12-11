import { X } from 'lucide-react';
import type { GalleryPlate } from '../data/spaceData';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';
import { ResilientImage } from './ResilientImage';

interface GalleryLightboxModalProps {
  plate: GalleryPlate | null;
  onClose: () => void;
}

export function GalleryLightboxModal({ plate, onClose }: GalleryLightboxModalProps) {
  useDismissibleLayer({ enabled: Boolean(plate), onDismiss: onClose });

  if (!plate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-plate-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040712]/88 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card-glow w-full max-w-2xl overflow-hidden text-white"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/20">
          <div className="text-xs font-mono text-[#DBE6F0] truncate">
            {plate.instrument} · {plate.wavelength} · {plate.coordinates}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close observation plate"
            className="inline-flex items-center justify-center w-10 h-10 rounded-none border border-white/40 text-white/80 hover:text-white hover:border-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#05070F] max-h-[38vh] overflow-hidden flex items-center justify-center">
          <ResilientImage
            src={plate.image}
            alt={plate.title}
            fallbackTitle={plate.title}
            className="w-full max-h-[38vh] object-contain"
          />
        </div>

        <div className="p-5 sm:p-6 border-t border-white/10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
              <span className="text-sky-300 font-semibold">{plate.subject}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono text-slate-400 normal-case tracking-normal">
                Captured {plate.dateCaptured}
              </span>
            </div>
            <h3
              id="lightbox-plate-title"
              className="font-display text-xl font-bold text-white mt-2"
            >
              {plate.title}
            </h3>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{plate.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
