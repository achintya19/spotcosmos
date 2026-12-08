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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/88 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cosmic-card-glow w-full max-w-2xl overflow-hidden text-[#141A3B]"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-white">
          <div className="text-xs font-mono text-slate-500 truncate">
            {plate.instrument} · {plate.wavelength} · {plate.coordinates}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close observation plate"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[3px] border border-slate-200 text-slate-500 hover:text-[#141A3B] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-black max-h-[38vh] overflow-hidden flex items-center justify-center">
          <ResilientImage
            src={plate.image}
            alt={plate.title}
            fallbackTitle={plate.title}
            className="w-full max-h-[38vh] object-contain"
          />
        </div>

        <div className="p-5 sm:p-6 bg-white border-t border-slate-200">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="cosmic-tag-rose">{plate.subject}</span>
              <span className="text-xs font-mono text-slate-500">
                Captured {plate.dateCaptured}
              </span>
            </div>
            <h3
              id="lightbox-plate-title"
              className="font-display text-xl font-bold text-[#141A3B] mt-2"
            >
              {plate.title}
              <span aria-hidden="true" className="text-[#D91B8C] ml-1">
                ▸
              </span>
            </h3>
            <p className="text-sm text-[#4B556B] mt-1.5 leading-relaxed">{plate.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
