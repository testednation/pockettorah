import { useRef } from 'react';
import { BookA, X } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';

interface GlossaryModalProps {
  term: string | null;
  onClose: () => void;
}

export function GlossaryModal({ term, onClose }: GlossaryModalProps) {
  const dragStartY = useRef<number | null>(null);

  if (!term) return null;
  const def = GLOSSARY[term.toLowerCase()];
  if (!def) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-term-title"
    >
      <div
        className="animate-sheet-up pb-safe w-full rounded-t-3xl border border-[#E6E1D6] bg-white px-5 pt-2 pb-6 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6 dark:border-[#332E24] dark:bg-[#1D1A14]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mb-2 flex justify-center py-2 sm:hidden"
          onTouchStart={(e) => {
            dragStartY.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            if (dragStartY.current == null) return;
            const dy = e.changedTouches[0].clientY - dragStartY.current;
            dragStartY.current = null;
            if (dy > 55) onClose();
          }}
        >
          <div className="h-1.5 w-10 rounded-full bg-[#D8D1C3] dark:bg-[#3E382C]" />
        </div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
              <BookA className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                Biblical Glossary
              </p>
              <h3
                id="glossary-term-title"
                className="font-display text-lg font-semibold capitalize text-[#1C1915] dark:text-[#EFE9DC]"
              >
                {term}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary definition"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#645D52] hover:bg-[#F2EDE2] dark:text-[#A99F8C] dark:hover:bg-[#27231B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#2C2822] dark:text-[#DFD8C8]">
          {def}
        </p>
        <p className="mt-3 text-xs text-[#645D52] dark:text-[#A99F8C]">
          Adapted from the Chabad.org Jewish Knowledge Base
        </p>
      </div>
    </div>
  );
}
