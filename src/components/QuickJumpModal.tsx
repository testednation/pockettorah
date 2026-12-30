import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Clock, CornerDownLeft, Search, X } from 'lucide-react';
import type { BookMeta, RecentRead } from '../types';
import { GROUP_NAME, findBook, shortOf } from '../data/glossary';
import { getQuickJumpMatches, type QuickJumpCandidate } from '../data/quickJump';

interface QuickJumpModalProps {
  open: boolean;
  books: BookMeta[];
  currentBook: BookMeta | null;
  currentChapter: number;
  recentReads: RecentRead[];
  onClose: () => void;
  onJump: (bookName: string, ch: number, vs?: number) => void;
}

const CLASSIC_JUMPS: { bookName: string; ch: number; label: string }[] = [
  { bookName: 'Bereshit (Genesis)', ch: 1, label: 'Creation' },
  { bookName: 'Shemot (Exodus)', ch: 20, label: 'Ten Commandments' },
  { bookName: 'Devarim (Deuteronomy)', ch: 6, label: 'Shema' },
  { bookName: 'Tehillim (Psalms)', ch: 23, label: 'The Lord is my shepherd' },
  { bookName: 'Yeshayahu (Isaiah)', ch: 40, label: 'Comfort, comfort' },
];

export function QuickJumpModal({
  open,
  books,
  currentBook,
  currentChapter,
  recentReads,
  onClose,
  onJump,
}: QuickJumpModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const dragStartY = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const trimmed = query.trim();

  const candidates = useMemo<QuickJumpCandidate[]>(() => {
    if (!books.length) return [];
    if (trimmed) {
      return getQuickJumpMatches(books, trimmed, currentBook);
    }

    const suggestions: QuickJumpCandidate[] = [];
    const seen = new Set<string>();
    const pushUnique = (item: QuickJumpCandidate) => {
      const key = `${item.book.bi}:${item.chapter}`;
      if (seen.has(key)) return;
      seen.add(key);
      suggestions.push(item);
    };

    if (currentBook && currentChapter < currentBook.chapters) {
      pushUnique({
        book: currentBook,
        chapter: currentChapter + 1,
        reason: 'Next chapter',
      });
    }

    for (const r of recentReads.slice(0, 4)) {
      const b = findBook(books, r.bookName);
      if (b) {
        pushUnique({
          book: b,
          chapter: r.ch,
          reason: 'Recent',
        });
      }
    }

    for (const preset of CLASSIC_JUMPS) {
      if (suggestions.length >= 6) break;
      const b = findBook(books, preset.bookName);
      if (b) {
        pushUnique({
          book: b,
          chapter: preset.ch,
          reason: preset.label,
        });
      }
    }

    return suggestions;
  }, [books, trimmed, currentBook, currentChapter, recentReads]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [trimmed]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector<HTMLElement>(
      `[data-qj-index="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, open]);

  if (!open) return null;

  const commitSelection = (item: QuickJumpCandidate | undefined) => {
    if (!item) return;
    onJump(item.book.name, item.chapter, item.verse);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (candidates.length) {
        setSelectedIndex((idx) => (idx + 1) % candidates.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (candidates.length) {
        setSelectedIndex((idx) => (idx - 1 + candidates.length) % candidates.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSelection(candidates[selectedIndex] || candidates[0]);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-start sm:p-4 sm:pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick jump to book and chapter"
    >
      <div
        className="animate-sheet-up pb-safe flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-canvas shadow-2xl sm:max-w-lg sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div
          className="flex justify-center pt-3 pb-1 sm:hidden"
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

        {/* Input row */}
        <div className="flex items-center gap-2.5 border-b border-line bg-surface px-4 py-3">
          <Search
            className="h-4 w-4 shrink-0 text-accent"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Quick jump… e.g. Gen 1, Ps 23, 1 Sam 3, Deut 6:4"
            aria-label="Type book and chapter to jump to"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear quick jump input"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-hover"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick jump"
            className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-xs font-medium text-ink-muted hover:bg-surface-hover sm:px-2"
          >
            <span className="hidden sm:inline">Esc</span>
            <X className="h-4 w-4 sm:hidden" />
          </button>
        </div>

        {/* Results / Suggestions list */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Matching chapters"
          className="flex-1 overflow-y-auto p-2"
        >
          <div className="px-2.5 pt-1 pb-1.5 text-xs font-medium text-ink-muted">
            {trimmed
              ? candidates.length > 0
                ? 'Press Enter to jump'
                : 'No matching book'
              : 'Quick suggestions'}
          </div>

          {candidates.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm font-medium text-ink">
                No book matches &ldquo;{trimmed}&rdquo;
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Try Gen 1, Ex 20, Ps 23, 1 Sam 3, Deut 6:4, or a Hebrew name like בראשית 1.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {candidates.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const refLabel = `${shortOf(item.book)} ${item.chapter}${
                  item.verse ? `:${item.verse}` : ''
                }`;
                return (
                  <button
                    key={`${item.book.bi}-${item.chapter}-${item.verse ?? 0}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-qj-index={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => commitSelection(item)}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors active:scale-[0.99] ${
                      isSelected
                        ? 'bg-accent text-accent-fg'
                        : 'text-ink hover:bg-surface-hover'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'bg-white/15 text-accent-fg'
                            : 'bg-surface-muted text-accent'
                        }`}
                      >
                        {item.reason === 'Recent' ? (
                          <Clock className="h-4 w-4" />
                        ) : (
                          <BookOpen className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className="truncate text-sm font-semibold tabular-nums">
                            {refLabel}
                          </span>
                          {item.book.hebrew && (
                            <span
                              lang="he"
                              className={`font-hebrew shrink-0 text-sm ${
                                isSelected
                                  ? 'text-accent-fg/85'
                                  : 'text-ink-muted'
                              }`}
                            >
                              · {item.book.hebrew}
                            </span>
                          )}
                        </div>
                        <div
                          className={`flex items-center gap-1.5 truncate text-xs ${
                            isSelected
                              ? 'text-accent-fg/80'
                              : 'text-ink-muted'
                          }`}
                        >
                          {item.book.alias && <span>{item.book.alias}</span>}
                          {item.book.alias && <span aria-hidden="true">·</span>}
                          <span>{GROUP_NAME[item.book.section]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {item.clampedFrom
                              ? `Max ch. ${item.book.chapters}`
                              : `${item.book.chapters} ch`}
                          </span>
                          {item.reason && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{item.reason}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`flex shrink-0 items-center gap-1 text-xs font-medium ${
                        isSelected
                          ? 'text-accent-fg'
                          : 'text-ink-subtle'
                      }`}
                    >
                      {isSelected ? (
                        <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="hidden items-center justify-between border-t border-line bg-surface px-4 py-2 text-xs text-ink-muted sm:flex">
          <span>
            Supports English, Hebrew &amp; verse numbers (e.g. Gen 1, Deut 6:4, תהלים 23)
          </span>
          <span className="shrink-0 tabular-nums">↑↓ Move · ↵ Open</span>
        </div>
      </div>
    </div>
  );
}
