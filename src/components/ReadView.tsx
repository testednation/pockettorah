import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  List,
  Printer,
  Search,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  AudioLang,
  BookMeta,
  HighlightColor,
  RecentRead,
  SectionId,
  TanachMeta,
  Verse,
  VerseNote,
  XrefMap,
} from '../types';
import { GROUP_HEBREW, GROUP_NAME, shortOf, stripNiqqud } from '../data/glossary';
import { chapKey } from '../data/tanachStore';
import { VerseCard } from './VerseCard';
import { QuickJumpModal } from './QuickJumpModal';

interface ReadViewProps {
  meta: TanachMeta | null;
  bookName: string;
  chapter: number;
  verses: Verse[];
  loading: boolean;
  scrollTargetVerse: number | null;
  onClearScrollTarget: () => void;
  xrefs: XrefMap;
  settings: AppSettings;
  bookmarks: Record<string, number>;
  highlights: Record<string, HighlightColor>;
  notes: Record<string, VerseNote>;
  progress: Record<string, string>;
  recentReads: RecentRead[];
  audioPlaying: boolean;
  speakingVerse: number | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onToggleBookmark: (book: BookMeta, verse: Verse) => void;
  onSetHighlight: (book: BookMeta, verse: Verse, color: HighlightColor | null) => void;
  onSaveNote: (book: BookMeta, verse: Verse, text: string) => void;
  onCopyVerse: (book: BookMeta, verse: Verse) => void;
  onShareImage: (book: BookMeta, verse: Verse) => void;
  onToggleChapterDone: (bookName: string, ch: number) => void;
  onToggleAudio: () => void;
  onStopAudio: () => void;
  onShareChapter: () => void;
  onSelectGlossaryTerm: (term: string) => void;
}

export function ReadView({
  meta,
  bookName,
  chapter,
  verses,
  loading,
  scrollTargetVerse,
  onClearScrollTarget,
  xrefs,
  settings,
  bookmarks,
  highlights,
  notes,
  progress,
  recentReads,
  audioPlaying,
  speakingVerse,
  onUpdateSettings,
  onOpenChapter,
  onToggleBookmark,
  onSetHighlight,
  onSaveNote,
  onCopyVerse,
  onShareImage,
  onToggleChapterDone,
  onToggleAudio,
  onStopAudio,
  onShareChapter,
  onSelectGlossaryTerm,
}: ReadViewProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [tocTab, setTocTab] = useState<'books' | 'chapters'>('books');
  const [tocSectionFilter, setTocSectionFilter] = useState<SectionId | ''>('');
  const [tocFilter, setTocFilter] = useState('');
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const sheetDragStartY = useRef<number | null>(null);

  const isMac = useMemo(
    () =>
      typeof navigator !== 'undefined' &&
      /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent),
    []
  );

  const openToc = (initialTab: 'books' | 'chapters') => {
    setQuickJumpOpen(false);
    setTocTab(initialTab);
    setTocOpen(true);
  };

  const openQuickJump = () => {
    setTocOpen(false);
    setQuickJumpOpen(true);
  };

  const currentBook = useMemo(() => {
    if (!meta) return null;
    return meta.books.find((b) => b.name === bookName) || meta.books[0] || null;
  }, [meta, bookName]);

  // Keyboard shortcuts: Cmd+K / Ctrl+K for Quick Jump, ArrowLeft/Right for chapter nav
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        setTocOpen(false);
        setQuickJumpOpen((prev) => !prev);
        return;
      }
      if (ev.key === 'Escape' && tocOpen) {
        setTocOpen(false);
        return;
      }
      if (quickJumpOpen || tocOpen) return;
      const target = ev.target as HTMLElement | null;
      if (target?.matches('input, select, textarea')) return;
      if (!currentBook) return;
      if (ev.key === 'ArrowLeft' && chapter > 1) {
        onOpenChapter(currentBook.name, chapter - 1);
      } else if (ev.key === 'ArrowRight' && chapter < currentBook.chapters) {
        onOpenChapter(currentBook.name, chapter + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentBook, chapter, onOpenChapter, quickJumpOpen, tocOpen]);

  // Scroll to target verse (e.g., from cross-ref, bookmark, or parasha)
  useEffect(() => {
    if (!loading && scrollTargetVerse && verses.length) {
      const el = document.getElementById(`verse-${chapter}-${scrollTargetVerse}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const timer = window.setTimeout(onClearScrollTarget, 2600);
      return () => window.clearTimeout(timer);
    }
  }, [loading, scrollTargetVerse, verses, chapter, onClearScrollTarget]);

  const groupedToc = useMemo(() => {
    if (!meta) return [];
    const q = stripNiqqud(tocFilter.trim().toLowerCase());
    const map = new Map<SectionId, BookMeta[]>();
    for (const b of meta.books) {
      if (tocSectionFilter && b.section !== tocSectionFilter) continue;
      const hay = stripNiqqud(`${b.short} ${b.alias} ${b.hebrew}`.toLowerCase());
      if (q && !hay.includes(q)) continue;
      const arr = map.get(b.section) || [];
      arr.push(b);
      map.set(b.section, arr);
    }
    return Array.from(map.entries());
  }, [meta, tocFilter, tocSectionFilter]);

  if (!meta || !currentBook) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-muted">
        Loading Tanach reader…
      </div>
    );
  }

  const isDone = Boolean(progress[chapKey(currentBook.name, chapter)]);
  const pct = Math.round((chapter / currentBook.chapters) * 100);

  return (
    <div
      className="space-y-4"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || touchStartY.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        const dy = e.changedTouches[0].clientY - touchStartY.current;
        touchStartX.current = null;
        touchStartY.current = null;
        // Horizontal chapter swipe when clearly intentional
        if (Math.abs(dx) > 85 && Math.abs(dy) < 45) {
          if (dx > 0 && chapter > 1) onOpenChapter(currentBook.name, chapter - 1);
          else if (dx < 0 && chapter < currentBook.chapters)
            onOpenChapter(currentBook.name, chapter + 1);
        }
      }}
    >
      {/* Compact Mobile Chapter Header & Quick Actions (< md) */}
      <section
        aria-label="Mobile chapter navigation"
        data-tour="reader-nav"
        className="no-print space-y-3 rounded-2xl border border-line bg-surface p-3.5 md:hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={chapter <= 1}
            onClick={() => onOpenChapter(currentBook.name, chapter - 1)}
            aria-label="Previous chapter"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink transition-transform active:scale-95 disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => openToc('chapters')}
            aria-label="Choose book or chapter"
            className="flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-2 text-center transition-colors active:bg-surface-muted"
          >
            <span className="flex max-w-full items-center gap-1 font-display text-base font-semibold text-ink">
              <span className="truncate">
                {shortOf(currentBook)} <span className="tabular-nums">{chapter}</span>
              </span>
              {currentBook.hebrew && (
                <span
                  lang="he"
                  className="font-hebrew shrink-0 font-normal text-ink-muted"
                >
                  · {currentBook.hebrew}
                </span>
              )}
              <ChevronDown className="h-4 w-4 shrink-0 text-accent" />
            </span>
            <span className="tabular-nums text-[11px] text-ink-muted">
              Ch. {chapter} of {currentBook.chapters} · {verses.length} verses
            </span>
          </button>

          <button
            type="button"
            disabled={chapter >= currentBook.chapters}
            onClick={() => onOpenChapter(currentBook.name, chapter + 1)}
            aria-label="Next chapter"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink transition-transform active:scale-95 disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-accent transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Single-row touch action strip */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-0.5">
          <button
            type="button"
            onClick={openQuickJump}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold whitespace-nowrap text-ink transition-transform active:scale-95"
          >
            <Search className="h-4 w-4 text-accent" />
            <span>Quick jump</span>
          </button>

          <button
            type="button"
            onClick={() => openToc('books')}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold whitespace-nowrap text-ink transition-transform active:scale-95"
          >
            <List className="h-4 w-4 text-accent" />
            <span>Books</span>
          </button>

          <button
            type="button"
            onClick={() => openToc('chapters')}
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold whitespace-nowrap text-ink transition-transform active:scale-95"
          >
            <Grid2x2 className="h-4 w-4 text-accent" />
            <span>Chapters</span>
          </button>

          <div className="flex shrink-0 items-center overflow-hidden rounded-xl border border-line">
            <button
              type="button"
              onClick={onToggleAudio}
              className={`flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                audioPlaying
                  ? 'bg-accent text-accent-fg'
                  : 'bg-canvas text-ink'
              }`}
            >
              {audioPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-accent" />
                  <span>Listen</span>
                </>
              )}
            </button>
            <select
              value={settings.audioLang}
              onChange={(e) => {
                onStopAudio();
                onUpdateSettings({ audioLang: e.target.value as AudioLang });
              }}
              aria-label="Audio language"
              className="h-[44px] border-l border-line bg-surface px-2 text-xs font-medium text-ink focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="he">HE</option>
              <option value="both">EN+HE</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onToggleChapterDone(currentBook.name, chapter)}
            className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-all active:scale-95 ${
              isDone
                ? 'border-[#2F6F4E] bg-[#2F6F4E] text-white dark:border-[#3E8E65] dark:bg-[#3E8E65]'
                : 'border-line bg-surface text-ink'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isDone ? 'Read' : 'Mark read'}</span>
          </button>

          <button
            type="button"
            onClick={onShareChapter}
            title="Share chapter link"
            aria-label="Share chapter link"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink-2 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Desktop Book & Chapter Picker Bar (md+) */}
      <section
        aria-label="Book and chapter selector"
        data-tour="reader-nav"
        className="no-print hidden rounded-2xl border border-line bg-surface p-4 md:block"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openToc('books')}
            aria-label="Open table of contents"
            className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold whitespace-nowrap text-ink hover:border-accent"
          >
            <List className="h-4 w-4 text-accent" />
            <span>Books</span>
          </button>

          <button
            type="button"
            onClick={openQuickJump}
            aria-label="Quick jump to book and chapter"
            className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold whitespace-nowrap text-ink transition-colors hover:border-accent"
          >
            <Search className="h-4 w-4 text-accent" />
            <span>Quick jump</span>
            <kbd className="font-mono text-[11px] font-medium text-ink-muted">
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </button>

          <select
            value={currentBook.name}
            onChange={(e) => onOpenChapter(e.target.value, 1)}
            aria-label="Select book"
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink focus:border-accent focus:outline-none"
          >
            {(['torah', 'neviim', 'ketuvim'] as SectionId[]).map((sec) => {
              const list = meta.books.filter((b) => b.section === sec);
              if (!list.length) return null;
              return (
                <optgroup
                  key={sec}
                  label={`${GROUP_NAME[sec]} · ${GROUP_HEBREW[sec]}`}
                >
                  {list.map((b) => (
                    <option key={b.bi} value={b.name}>
                      {b.name} · {b.hebrew}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>

          <select
            value={chapter}
            onChange={(e) => onOpenChapter(currentBook.name, parseInt(e.target.value, 10))}
            aria-label="Select chapter"
            className="tabular-nums h-11 w-24 shrink-0 rounded-xl border border-line bg-canvas px-2.5 text-center text-sm font-semibold text-ink focus:border-accent focus:outline-none"
          >
            {Array.from({ length: currentBook.chapters }, (_, i) => i + 1).map((c) => (
              <option key={c} value={c}>
                Ch. {c}
              </option>
            ))}
          </select>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              disabled={chapter <= 1}
              onClick={() => onOpenChapter(currentBook.name, chapter - 1)}
              aria-label="Previous chapter"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-accent disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={chapter >= currentBook.chapters}
              onClick={() => onOpenChapter(currentBook.name, chapter + 1)}
              aria-label="Next chapter"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-accent disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Book progress bar */}
        <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
          <span>
            Chapter <span className="tabular-nums font-semibold">{chapter}</span> of{' '}
            <span className="tabular-nums">{currentBook.chapters}</span> in{' '}
            {shortOf(currentBook)}
          </span>
          <span className="tabular-nums">{pct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-accent transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      {/* First-Time Reader Tip Banner */}
      {!settings.readerTipDismissed && !settings.focusMode && (
        <div className="no-print flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-muted px-4 py-3 text-xs text-ink-2">
          <p>
            Tip: Long-press any verse to highlight it in color, tap any{' '}
            <span className="gloss-term font-medium">dotted word</span> for its meaning, or swipe
            left/right to turn chapters.
          </p>
          <button
            type="button"
            onClick={() => onUpdateSettings({ readerTipDismissed: true })}
            aria-label="Dismiss reader tip"
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-black/5 dark:hover:bg-white/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Desktop Chapter Title & Utility Controls (md+) */}
      <div className="hidden flex-col gap-3 rounded-2xl border border-line bg-surface p-5 md:flex md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            {shortOf(currentBook)} {chapter}{' '}
            {currentBook.hebrew && (
              <span
                lang="he"
                className="font-hebrew font-normal text-ink-muted"
              >
                · {currentBook.hebrew}
              </span>
            )}
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            {currentBook.alias ? `${currentBook.alias} · ` : ''}
            <span className="tabular-nums">{verses.length}</span> verses ·{' '}
            <span lang="he" className="font-hebrew">
              פסוקים
            </span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-xl border border-line">
            <button
              type="button"
              onClick={onToggleAudio}
              className={`flex min-h-[42px] items-center gap-1.5 px-3 text-xs font-semibold transition-colors ${
                audioPlaying
                  ? 'bg-accent text-accent-fg'
                  : 'bg-canvas text-ink hover:bg-surface-hover'
              }`}
            >
              {audioPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-accent" />
                  <span>Listen</span>
                </>
              )}
            </button>
            <select
              value={settings.audioLang}
              onChange={(e) => {
                onStopAudio();
                onUpdateSettings({ audioLang: e.target.value as AudioLang });
              }}
              aria-label="Audio language"
              className="h-[42px] border-l border-line bg-surface px-2 text-xs font-medium text-ink focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="he">HE</option>
              <option value="both">EN+HE</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onShareChapter}
            title="Copy chapter link"
            aria-label="Copy chapter link"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:border-accent"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="Print chapter"
            aria-label="Print chapter"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-line bg-surface px-2.5 text-xs font-medium text-ink-2 hover:border-accent"
          >
            <Printer className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleChapterDone(currentBook.name, chapter)}
            className={`flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              isDone
                ? 'border-[#2F6F4E] bg-[#2F6F4E] text-white dark:border-[#3E8E65] dark:bg-[#3E8E65]'
                : 'border-line bg-surface text-ink hover:border-accent'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isDone ? 'Read' : 'Mark read'}</span>
          </button>
        </div>
      </div>

      {/* Verse List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-line bg-surface"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {verses.map((v, idx) => {
            const bmKey = `${currentBook.name}|${v.ch}:${v.vs}`;
            return (
              <div
                key={`${v.ch}:${v.vs}`}
                data-tour={idx === 0 ? 'first-verse' : undefined}
              >
                <VerseCard
                  verse={v}
                  book={currentBook}
                  books={meta.books}
                  settings={settings}
                  saved={Boolean(bookmarks[bmKey])}
                  highlightColor={highlights[bmKey]}
                  note={notes[bmKey]}
                  xrefs={xrefs[`${v.bi}:${v.ch}:${v.vs}`]}
                  isSpeaking={audioPlaying && speakingVerse === v.vs}
                  isHighlightedVerse={scrollTargetVerse === v.vs}
                  onToggleBookmark={onToggleBookmark}
                  onSetHighlight={onSetHighlight}
                  onSaveNote={onSaveNote}
                  onCopyVerse={onCopyVerse}
                  onShareImage={onShareImage}
                  onOpenChapter={onOpenChapter}
                  onSelectGlossaryTerm={onSelectGlossaryTerm}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Chapter Navigation Footer */}
      {!loading && verses.length > 0 && (
        <div className="no-print flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={chapter <= 1}
            onClick={() => onOpenChapter(currentBook.name, chapter - 1)}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-accent disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev chapter</span>
          </button>

          <button
            type="button"
            disabled={chapter >= currentBook.chapters}
            onClick={() => onOpenChapter(currentBook.name, chapter + 1)}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            <span>Next chapter</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Books & Chapters Bottom Sheet / Modal */}
      {tocOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setTocOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Books and chapters"
        >
          <div
            className="animate-sheet-up pb-safe flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-line bg-canvas shadow-2xl sm:max-w-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle with swipe-down dismiss */}
            <div
              className="flex justify-center pt-3 pb-1 sm:hidden"
              onTouchStart={(e) => {
                sheetDragStartY.current = e.touches[0].clientY;
              }}
              onTouchEnd={(e) => {
                if (sheetDragStartY.current === null) return;
                const dy = e.changedTouches[0].clientY - sheetDragStartY.current;
                sheetDragStartY.current = null;
                if (dy > 55) setTocOpen(false);
              }}
            >
              <div className="h-1.5 w-10 rounded-full bg-line-strong" />
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <div
                role="tablist"
                aria-label="Navigator view"
                className="inline-flex items-center gap-1 rounded-xl bg-surface-hover p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tocTab === 'chapters'}
                  onClick={() => setTocTab('chapters')}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    tocTab === 'chapters'
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5 text-accent" />
                  <span>{shortOf(currentBook)}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tocTab === 'books'}
                  onClick={() => setTocTab('books')}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    tocTab === 'books'
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <List className="h-3.5 w-3.5 text-accent" />
                  <span>All 39 Books</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setTocOpen(false)}
                aria-label="Close navigator"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-hover"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {tocTab === 'chapters' ? (
              <div className="flex-1 overflow-y-auto p-5">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {shortOf(currentBook)}{' '}
                    {currentBook.hebrew && (
                      <span
                        lang="he"
                        className="font-hebrew font-normal text-ink-muted"
                      >
                        · {currentBook.hebrew}
                      </span>
                    )}
                  </h2>
                  <span className="tabular-nums text-xs text-ink-muted">
                    {currentBook.chapters} chapters
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
                  {Array.from({ length: currentBook.chapters }, (_, i) => i + 1).map((c) => {
                    const isCurrent = c === chapter;
                    const chDone = Boolean(progress[chapKey(currentBook.name, c)]);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          onOpenChapter(currentBook.name, c);
                          setTocOpen(false);
                        }}
                        className={`tabular-nums relative flex min-h-[48px] items-center justify-center rounded-xl border text-sm font-semibold transition-all active:scale-95 ${
                          isCurrent
                            ? 'border-accent bg-accent text-accent-fg'
                            : chDone
                            ? 'border-[#2F6F4E]/40 bg-[#2F6F4E]/10 text-[#2F6F4E] dark:border-[#6EE7B7]/35 dark:bg-[#2F6F4E]/25 dark:text-[#6EE7B7]'
                            : 'border-line bg-surface text-ink hover:border-accent'
                        }`}
                      >
                        <span>{c}</span>
                        {chDone && !isCurrent && (
                          <Check className="absolute top-1 right-1 h-2.5 w-2.5" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2.5 p-4 pb-2">
                  <input
                    type="search"
                    value={tocFilter}
                    onChange={(e) => setTocFilter(e.target.value)}
                    placeholder="Filter books… e.g. Psalms, תהלים, Isaiah"
                    aria-label="Filter books"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {(
                      [
                        { id: '' as const, label: 'All' },
                        { id: 'torah' as const, label: 'Torah' },
                        { id: 'neviim' as const, label: "Nevi'im" },
                        { id: 'ketuvim' as const, label: 'Ketuvim' },
                      ] as const
                    ).map((sec) => {
                      const active = tocSectionFilter === sec.id;
                      return (
                        <button
                          key={sec.id || 'all'}
                          type="button"
                          onClick={() => setTocSectionFilter(sec.id)}
                          className={`min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                            active
                              ? 'border-accent bg-accent text-accent-fg'
                              : 'border-line bg-surface text-ink-2'
                          }`}
                        >
                          {sec.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto p-4 pt-2">
                  {groupedToc.length === 0 ? (
                    <p className="py-8 text-center text-sm text-ink-muted">
                      No books match · אין התאמה
                    </p>
                  ) : (
                    groupedToc.map(([sec, list]) => (
                      <div key={sec}>
                        <h3 className="mb-2 text-xs font-semibold tracking-wide text-ink-muted">
                          {GROUP_NAME[sec]} ·{' '}
                          <span lang="he" className="font-hebrew">
                            {GROUP_HEBREW[sec]}
                          </span>{' '}
                          ({list.length})
                        </h3>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {list.map((b) => {
                            const active = b.name === currentBook.name;
                            return (
                              <button
                                key={b.bi}
                                type="button"
                                onClick={() => {
                                  onOpenChapter(b.name, 1);
                                  setTocTab('chapters');
                                }}
                                className={`flex min-h-[58px] flex-col justify-center rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                                  active
                                    ? 'border-accent bg-accent/10'
                                    : 'border-line bg-surface hover:border-accent'
                                }`}
                              >
                                <span className="truncate text-xs font-semibold text-ink">
                                  {b.short}{' '}
                                  <span
                                    lang="he"
                                    className="font-hebrew font-normal text-ink-muted"
                                  >
                                    · {b.hebrew}
                                  </span>
                                </span>
                                <span className="tabular-nums truncate text-[11px] text-ink-muted">
                                  {b.chapters} ch{b.alias ? ` · ${b.alias}` : ''}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Quick Jump Command Palette (Cmd+K / Ctrl+K) */}
      <QuickJumpModal
        open={quickJumpOpen}
        books={meta.books}
        currentBook={currentBook}
        currentChapter={chapter}
        recentReads={recentReads}
        onClose={() => setQuickJumpOpen(false)}
        onJump={onOpenChapter}
      />
    </div>
  );
}
