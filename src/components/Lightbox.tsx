import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../types';
import { EditorialMedia } from './EditorialMedia';

interface LightboxProps {
  items: GalleryItem[];
  activeIndex: number;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onChange }: LightboxProps) {
  const item = items[activeIndex];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, items.length, onClose, onChange]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[90] bg-[#080909]/96 backdrop-blur-md flex flex-col justify-between p-5 sm:p-8 lg:p-10 animate-page-in"
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between text-[#F2F0EB]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-mono uppercase tracking-[0.18em] text-[#A8A8A2] tabular-nums">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          <span className="mx-3" aria-hidden="true">·</span>
          <span>{item.category}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="w-11 h-11 inline-flex items-center justify-center rounded-full border border-[#F2F0EB]/40 text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Media viewport */}
      <div
        className="flex-1 flex items-center justify-center my-6 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onChange((activeIndex - 1 + items.length) % items.length)}
          aria-label="Previous image"
          className="hidden sm:inline-flex mr-6 w-12 h-12 items-center justify-center rounded-full border border-[#F2F0EB]/30 text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="max-w-4xl w-full max-h-[68vh] flex items-center justify-center">
          <EditorialMedia
            src={item.imageUrl}
            alt={item.title}
            aspectClass={item.aspect === 'portrait' ? 'aspect-[3/4] max-h-[68vh]' : 'aspect-[16/10] w-full max-h-[68vh]'}
            placeholderLabel={item.title}
            placeholderSublabel={item.caption}
            className="w-auto max-w-full mx-auto"
          />
        </div>

        <button
          type="button"
          onClick={() => onChange((activeIndex + 1) % items.length)}
          aria-label="Next image"
          className="hidden sm:inline-flex ml-6 w-12 h-12 items-center justify-center rounded-full border border-[#F2F0EB]/30 text-[#F2F0EB] hover:bg-[#F2F0EB] hover:text-[#080909] transition-colors shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Caption bar */}
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[#F2F0EB]/12 pt-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F2F0EB]">
            {item.title}
          </h3>
          {item.caption && (
            <p className="text-sm text-[#A8A8A2] mt-1 max-w-2xl">{item.caption}</p>
          )}
        </div>
        <div className="flex sm:hidden items-center gap-3">
          <button
            type="button"
            onClick={() => onChange((activeIndex - 1 + items.length) % items.length)}
            className="px-4 py-2 border border-[#F2F0EB]/35 text-xs uppercase tracking-[0.14em] rounded-full cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => onChange((activeIndex + 1) % items.length)}
            className="px-4 py-2 border border-[#F2F0EB]/35 text-xs uppercase tracking-[0.14em] rounded-full cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
