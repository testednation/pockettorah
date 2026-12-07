import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eraser,
  Highlighter,
  Image as ImageIcon,
  Pencil,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BookMeta,
  HighlightColor,
  Verse,
  VerseNote,
  XrefEntry,
} from '../types';
import {
  GLOSSARY_REGEX,
  GROUP_NAME,
  escapeRegex,
  shortOf,
  splitEasyClauses,
  stripCantillation,
  stripNiqqud,
  transliterateHebrew,
} from '../data/glossary';

const HIGHLIGHT_OPTIONS: {
  id: HighlightColor;
  label: string;
  swatchClass: string;
  cardClass: string;
}[] = [
  {
    id: 'gold',
    label: 'Amber',
    swatchClass: 'bg-[#E8C563] border-[#B89028] dark:bg-[#D4AD63] dark:border-[#E7C682]',
    cardClass:
      'bg-[#FDF7DF] border-[#DFC478] dark:bg-[#2A2313] dark:border-[#7B622C]',
  },
  {
    id: 'sage',
    label: 'Sage',
    swatchClass: 'bg-[#86B892] border-[#4E855B] dark:bg-[#6AA87B] dark:border-[#8BC49A]',
    cardClass:
      'bg-[#EFF7EF] border-[#A7CEB0] dark:bg-[#17251B] dark:border-[#3D6A4A]',
  },
  {
    id: 'sky',
    label: 'Sky',
    swatchClass: 'bg-[#82B0DC] border-[#4A7CAE] dark:bg-[#6A9FD4] dark:border-[#90BCE8]',
    cardClass:
      'bg-[#EEF5FC] border-[#A2C3E4] dark:bg-[#162330] dark:border-[#3B628A]',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatchClass: 'bg-[#DC8D92] border-[#A8545B] dark:bg-[#CC7C82] dark:border-[#E49CA1]',
    cardClass:
      'bg-[#FDF0F0] border-[#E3B0B4] dark:bg-[#2B181A] dark:border-[#7A4046]',
  },
];

interface VerseCardProps {
  verse: Verse;
  book: BookMeta;
  books: BookMeta[];
  settings: AppSettings;
  saved: boolean;
  highlightColor?: HighlightColor;
  note?: VerseNote;
  xrefs?: XrefEntry[];
  enTokens?: string[];
  heTokens?: string[];
  isSpeaking?: boolean;
  isHighlightedVerse?: boolean;
  openChapterOnRef?: boolean;
  onToggleBookmark: (book: BookMeta, verse: Verse) => void;
  onSetHighlight?: (book: BookMeta, verse: Verse, color: HighlightColor | null) => void;
  onSaveNote?: (book: BookMeta, verse: Verse, text: string) => void;
  onCopyVerse: (book: BookMeta, verse: Verse) => void;
  onShareImage: (book: BookMeta, verse: Verse) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onSelectGlossaryTerm: (term: string) => void;
}

function highlightText(
  text: string,
  tokens: string[],
  isHebrew: boolean
): ReactNode[] {
  if (!text) return [];
  const patterns = Array.from(
    new Set(
      tokens
        .map((t) =>
          isHebrew
            ? stripNiqqud(t)
                .split('')
                .map(escapeRegex)
                .join('[\\u0591-\\u05C7]*')
            : escapeRegex(t)
        )
        .filter(Boolean)
    )
  );
  if (!patterns.length) return [text];

  try {
    const re = new RegExp(`(${patterns.join('|')})`, 'gi');
    const parts = text.split(re);
    return parts.map((part, idx) =>
      idx % 2 === 1 ? (
        <mark
          key={idx}
          className="rounded bg-[#FDEAA8] px-0.5 text-inherit dark:bg-[#6B5518] dark:text-[#FFF8E6]"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  } catch {
    return [text];
  }
}

function renderEnWithGlossaryAndHighlights(
  text: string,
  tokens: string[],
  onSelectGlossaryTerm: (term: string) => void
): ReactNode {
  const nodes = highlightText(text, tokens, false);
  return nodes.map((node, i) => {
    if (typeof node !== 'string') return node;
    const parts = node.split(GLOSSARY_REGEX);
    return parts.map((part, j) => {
      if (j % 2 === 1) {
        return (
          <button
            key={`${i}-${j}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectGlossaryTerm(part.toLowerCase());
            }}
            className="gloss-term inline p-0 text-left font-inherit text-inherit"
            title="Tap for glossary meaning"
          >
            {part}
          </button>
        );
      }
      return part;
    });
  });
}

export function VerseCard({
  verse,
  book,
  books,
  settings,
  saved,
  highlightColor,
  note,
  xrefs,
  enTokens = [],
  heTokens = [],
  isSpeaking = false,
  isHighlightedVerse = false,
  openChapterOnRef = false,
  onToggleBookmark,
  onSetHighlight,
  onSaveNote,
  onCopyVerse,
  onShareImage,
  onOpenChapter,
  onSelectGlossaryTerm,
}: VerseCardProps) {
  const [copied, setCopied] = useState(false);
  const [rashiExpanded, setRashiExpanded] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState(note?.text || '');

  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const pressTimerRef = useRef<number | null>(null);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const longPressedRef = useRef(false);

  const clearPressTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    startPointRef.current = null;
  };

  useEffect(() => {
    return () => clearPressTimer();
  }, []);

  useEffect(() => {
    if (!pickerOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setPickerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickerOpen]);

  useEffect(() => {
    if (!noteOpen) {
      setNoteDraft(note?.text || '');
      return;
    }
    const timer = window.setTimeout(() => noteInputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [noteOpen, note?.text]);

  const fontClass =
    settings.fontFamily === 'sans'
      ? 'font-reader-sans'
      : settings.fontFamily === 'hebrew'
      ? 'font-reader-hebrew'
      : settings.fontFamily === 'mono'
      ? 'font-reader-mono'
      : 'font-reader-serif';

  const showRashi =
    !settings.simpleMode && settings.rashi && Boolean(verse.re || verse.rh);
  const showXrefs =
    !settings.simpleMode && Boolean(xrefs && xrefs.length > 0);
  const secLabel = book.section_name || GROUP_NAME[book.section] || book.section;
  const refTitle = `${shortOf(book)} ${verse.ch}:${verse.vs}`;
  const activeHighlight = HIGHLIGHT_OPTIONS.find((opt) => opt.id === highlightColor);

  const handleCopy = () => {
    onCopyVerse(book, verse);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!onSetHighlight) return;
    if (e.button === 2) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, select, input')) return;

    longPressedRef.current = false;
    startPointRef.current = { x: e.clientX, y: e.clientY };
    clearPressTimer();
    startPointRef.current = { x: e.clientX, y: e.clientY };

    pressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      pressTimerRef.current = null;
      startPointRef.current = null;
      try {
        navigator.vibrate?.(12);
      } catch {
        // ignore vibration unsupported
      }
      setPickerOpen(true);
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!startPointRef.current || pressTimerRef.current === null) return;
    const dx = e.clientX - startPointRef.current.x;
    const dy = e.clientY - startPointRef.current.y;
    if (Math.hypot(dx, dy) > 10) {
      clearPressTimer();
    }
  };

  const handleCardClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!openChapterOnRef || pickerOpen || noteOpen) return;
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    const sel = window.getSelection?.()?.toString();
    if (sel && sel.trim().length > 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, select, input, textarea, [role="toolbar"], [data-note-area]')) {
      return;
    }
    onOpenChapter(book.name, verse.ch, verse.vs);
  };

  return (
    <article
      id={`verse-${verse.ch}-${verse.vs}`}
      onClick={handleCardClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={clearPressTimer}
      onPointerCancel={clearPressTimer}
      onContextMenu={(e) => {
        if (longPressedRef.current) {
          e.preventDefault();
          longPressedRef.current = false;
        }
      }}
      className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
        activeHighlight
          ? activeHighlight.cardClass
          : 'border-[#E6E1D6] bg-white dark:border-[#332E24] dark:bg-[#1D1A14]'
      } ${
        openChapterOnRef
          ? 'cursor-pointer hover:border-[#7A5622]/55 dark:hover:border-[#D4AD63]/55'
          : ''
      } ${
        isSpeaking || isHighlightedVerse
          ? 'ring-2 ring-[#7A5622]/25 dark:ring-[#D4AD63]/25'
          : ''
      }`}
    >
      {/* Long-press Highlight Color Picker */}
      {pickerOpen && onSetHighlight && (
        <div
          role="toolbar"
          aria-label="Choose verse highlight color"
          className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFD8CA] bg-white/95 p-2.5 shadow-sm dark:border-[#3A3429] dark:bg-[#16130E]/95"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 px-1 text-xs font-semibold text-[#645D52] dark:text-[#A99F8C]">
              <Highlighter className="h-3.5 w-3.5 text-[#7A5622] dark:text-[#D4AD63]" />
              <span>Highlight:</span>
            </span>

            {HIGHLIGHT_OPTIONS.map((opt) => {
              const selected = highlightColor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSetHighlight(book, verse, selected ? null : opt.id);
                    setPickerOpen(false);
                  }}
                  aria-pressed={selected}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-[#1C1915] bg-[#FAF8F3] text-[#1C1915] dark:border-[#EFE9DC] dark:bg-[#262118] dark:text-[#EFE9DC]'
                      : 'border-[#E6E1D6] bg-white text-[#464037] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#CFC6B4] dark:hover:border-[#D4AD63]'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full border ${opt.swatchClass}`}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                  {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                </button>
              );
            })}

            {highlightColor && (
              <button
                type="button"
                onClick={() => {
                  onSetHighlight(book, verse, null);
                  setPickerOpen(false);
                }}
                className="flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6E1D6] px-2.5 text-xs font-medium text-[#A33333] hover:border-[#A33333] dark:border-[#332E24] dark:text-[#E08080]"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(false)}
            aria-label="Close highlight picker"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#645D52] hover:bg-[#F2EDE2] dark:text-[#A99F8C] dark:hover:bg-[#27231B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top metadata & actions row — zero pills, clean typographic separators */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-2.5 dark:border-white/8">
        <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
          <span className="tabular-nums inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#7A5622] px-2 text-xs font-bold text-white dark:bg-[#D4AD63] dark:text-[#19140A]">
            {verse.vs}
          </span>
          {openChapterOnRef ? (
            <button
              type="button"
              onClick={() => onOpenChapter(book.name, verse.ch, verse.vs)}
              className="truncate font-semibold text-[#1C1915] underline decoration-dotted underline-offset-4 hover:text-[#7A5622] dark:text-[#EFE9DC] dark:hover:text-[#D4AD63]"
            >
              {refTitle}
            </button>
          ) : (
            <span className="truncate font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
              {refTitle}
            </span>
          )}
          <span aria-hidden="true" className="text-[#A99F8C]">
            ·
          </span>
          <span className="truncate text-[#645D52] dark:text-[#A99F8C]">
            {secLabel}
          </span>
          {activeHighlight && onSetHighlight && (
            <>
              <span aria-hidden="true" className="text-[#A99F8C]">
                ·
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen((o) => !o)}
                title="Change or remove highlight"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full border ${activeHighlight.swatchClass}`}
                  aria-hidden="true"
                />
                <span>{activeHighlight.label}</span>
              </button>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {onSetHighlight && (
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              title="Highlight verse"
              aria-label="Highlight verse"
              aria-pressed={pickerOpen || Boolean(highlightColor)}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-all active:scale-95 ${
                highlightColor || pickerOpen
                  ? 'bg-[#7A5622]/12 text-[#7A5622] dark:bg-[#D4AD63]/15 dark:text-[#D4AD63]'
                  : 'text-[#645D52] hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]'
              }`}
            >
              <Highlighter className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            title="Copy verse"
            aria-label="Copy verse"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-xs font-medium text-[#645D52] transition-all active:scale-95 hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#2F6F4E] dark:text-[#6EE7B7]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onShareImage(book, verse)}
            title="Save verse as image"
            aria-label="Save verse as image"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-xs font-medium text-[#645D52] transition-all active:scale-95 hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]"
          >
            <ImageIcon className="h-4 w-4" />
          </button>

          {onSaveNote && (
            <button
              type="button"
              onClick={() => {
                setNoteDraft(note?.text || '');
                setNoteOpen((o) => !o);
              }}
              title={note ? 'Edit private note' : 'Add private note'}
              aria-label={note ? 'Edit private note' : 'Add private note'}
              aria-pressed={noteOpen || Boolean(note)}
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-all active:scale-95 ${
                note || noteOpen
                  ? 'bg-[#7A5622]/12 text-[#7A5622] dark:bg-[#D4AD63]/15 dark:text-[#D4AD63]'
                  : 'text-[#645D52] hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]'
              }`}
            >
              <StickyNote className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(book, verse)}
            title={saved ? 'Remove bookmark' : 'Bookmark verse'}
            aria-label={saved ? 'Remove bookmark' : 'Bookmark verse'}
            aria-pressed={saved}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-all active:scale-95 ${
              saved
                ? 'bg-[#7A5622]/12 text-[#7A5622] dark:bg-[#D4AD63]/15 dark:text-[#D4AD63]'
                : 'text-[#645D52] hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]'
            }`}
          >
            <Bookmark
              className="h-4 w-4"
              fill={saved ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Bilingual Verse Body — stacked on mobile, side-by-side on md+ */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        <div
          className={`verse-scale leading-relaxed text-[#1C1915] dark:text-[#EFE9DC] ${fontClass} ${
            settings.simpleMode ? 'text-[1.1em]' : ''
          }`}
        >
          {settings.easyRead ? (
            <div className="space-y-1.5">
              {splitEasyClauses(verse.en).map((clause, idx) => (
                <p key={idx} className="leading-relaxed">
                  <span className="mr-1.5 text-[#7A5622] dark:text-[#D4AD63]">•</span>
                  {renderEnWithGlossaryAndHighlights(clause, enTokens, onSelectGlossaryTerm)}
                </p>
              ))}
            </div>
          ) : (
            <p>
              {renderEnWithGlossaryAndHighlights(verse.en, enTokens, onSelectGlossaryTerm)}
            </p>
          )}
        </div>

        <div
          lang="he"
          dir="rtl"
          className="border-t border-dashed border-black/10 pt-3 md:border-t-0 md:pt-0 dark:border-white/10"
        >
          <p className="font-hebrew verse-scale-he text-right text-[#1C1915] dark:text-[#F5EFE2]">
            {highlightText(
              settings.cantillation ? verse.he : stripCantillation(verse.he),
              heTokens,
              true
            )}
          </p>
          {settings.translit && verse.he && (
            <p
              dir="ltr"
              className="mt-2 text-left text-xs leading-relaxed text-[#645D52] italic dark:text-[#A99F8C]"
            >
              {transliterateHebrew(verse.he)}
            </p>
          )}
        </div>
      </div>

      {/* Private Note Editor / Display */}
      {onSaveNote && (noteOpen || Boolean(note)) && (
        <div
          data-note-area
          onClick={(e) => e.stopPropagation()}
          className="no-print mt-4 rounded-xl border border-[#DFD8CA] bg-[#FAF6EC] p-3.5 dark:border-[#3A3326] dark:bg-[#231E15]"
        >
          {noteOpen ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`note-${verse.bi}-${verse.ch}-${verse.vs}`}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]"
                >
                  <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Private note ·{' '}
                    <span lang="he" className="font-hebrew font-normal">
                      הערה פרטית
                    </span>
                  </span>
                </label>
                <span className="text-[11px] text-[#645D52] dark:text-[#A99F8C]">
                  Stored on this device
                </span>
              </div>

              <textarea
                id={`note-${verse.bi}-${verse.ch}-${verse.vs}`}
                ref={noteInputRef}
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.stopPropagation();
                    setNoteDraft(note?.text || '');
                    setNoteOpen(false);
                  } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    onSaveNote(book, verse, noteDraft);
                    setNoteOpen(false);
                  }
                }}
                placeholder="Write a private reflection or study note for this verse…"
                className="w-full rounded-xl border border-[#DFD8CA] bg-white px-3 py-2 text-sm leading-relaxed text-[#1C1915] placeholder:text-[#8A8172] focus:border-[#7A5622] focus:outline-none dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC] dark:placeholder:text-[#7D7362] dark:focus:border-[#D4AD63]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(book, verse, noteDraft);
                      setNoteOpen(false);
                    }}
                    className="min-h-[40px] rounded-xl bg-[#7A5622] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#644519] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
                  >
                    Save note
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNoteDraft(note?.text || '');
                      setNoteOpen(false);
                    }}
                    className="min-h-[40px] rounded-xl border border-[#E6E1D6] bg-white px-3 text-xs font-medium text-[#645D52] hover:text-[#1C1915] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]"
                  >
                    Cancel
                  </button>
                </div>

                {note && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveNote(book, verse, '');
                      setNoteOpen(false);
                    }}
                    className="flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 text-xs font-medium text-[#A33333] hover:bg-[#A33333]/10 dark:text-[#E08080]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete note</span>
                  </button>
                )}
              </div>
            </div>
          ) : note ? (
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                  <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Private note ·{' '}
                    <span lang="he" className="font-hebrew font-normal">
                      הערה פרטית
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNoteDraft(note.text);
                    setNoteOpen(true);
                  }}
                  aria-label="Edit private note"
                  className="flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#645D52] hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#1C1915] dark:text-[#EFE9DC]">
                {note.text}
              </p>
            </div>
          ) : null}
        </div>
      )}

      {/* Rashi Commentary — clean surface contrast instead of thick left border */}
      {showRashi && (
        <div className="mt-4 rounded-xl border border-black/8 bg-black/[0.03] p-3.5 dark:border-white/8 dark:bg-black/25">
          <button
            type="button"
            onClick={() => setRashiExpanded((x) => !x)}
            className="flex w-full items-center justify-between text-left text-xs font-semibold tracking-wide text-[#645D52] dark:text-[#A99F8C]"
          >
            <span>
              Rashi Commentary ·{' '}
              <span lang="he" className="font-hebrew font-normal">
                פירוש רש״י
              </span>
            </span>
            {rashiExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {rashiExpanded && (
            <div className="mt-2.5 grid grid-cols-1 gap-3 text-sm leading-relaxed text-[#464037] md:grid-cols-2 md:gap-5 dark:text-[#CFC6B4]">
              {verse.re && (
                <div className={fontClass}>
                  {highlightText(verse.re, enTokens, false)}
                </div>
              )}
              {verse.rh && (
                <div
                  lang="he"
                  dir="rtl"
                  className="font-hebrew text-right text-base leading-relaxed"
                >
                  {highlightText(verse.rh, heTokens, true)}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cross-References */}
      {showXrefs && xrefs && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-[#645D52] dark:text-[#A99F8C]">
          <span className="font-medium">Related:</span>
          {xrefs.map((r, i) => {
            const targetBook = books[r[0]];
            if (!targetBook) return null;
            const prefix = r[3] === 1 ? '=' : '→';
            const label = `${prefix} ${shortOf(targetBook)} ${r[1]}:${r[2]}`;
            return (
              <button
                key={`${r[0]}-${r[1]}-${r[2]}-${i}`}
                type="button"
                onClick={() => onOpenChapter(targetBook.name, r[1], r[2])}
                className="min-h-[32px] font-medium text-[#7A5622] underline decoration-dotted underline-offset-4 hover:text-[#5B3E15] dark:text-[#D4AD63] dark:hover:text-[#EAD095]"
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
