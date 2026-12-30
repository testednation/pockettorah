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
        className="animate-sheet-up pb-safe w-full rounded-t-3xl border border-line bg-surface px-5 pt-2 pb-6 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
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
          <div className="h-1.5 w-10 rounded-full bg-line-strong" />
        </div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent">
              <BookA className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">
                Biblical Glossary
              </p>
              <h3
                id="glossary-term-title"
                className="font-display text-lg font-semibold capitalize text-ink"
              >
                {term}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close glossary definition"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-2">
          {def}
        </p>
        <p className="mt-3 text-xs text-ink-muted">
          Adapted from the Chabad.org Jewish Knowledge Base
        </p>
      </div>
    </div>
  );
}
