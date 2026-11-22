import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Download, StickyNote, Trash2, Upload } from 'lucide-react';
import type {
  AppSettings,
  BookMeta,
  HighlightColor,
  TanachMeta,
  Verse,
  VerseNote,
  XrefMap,
} from '../types';
import { loadVerseByKey } from '../data/tanachStore';
import { VerseCard } from './VerseCard';

interface SavedViewProps {
  meta: TanachMeta | null;
  bookmarks: Record<string, number>;
  highlights: Record<string, HighlightColor>;
  notes: Record<string, VerseNote>;
  xrefs: XrefMap;
  settings: AppSettings;
  onToggleBookmark: (book: BookMeta, verse: Verse) => void;
  onSetHighlight: (book: BookMeta, verse: Verse, color: HighlightColor | null) => void;
  onSaveNote: (book: BookMeta, verse: Verse, text: string) => void;
  onClearAll: () => void;
  onClearAllNotes: () => void;
  onImportBookmarks: (incoming: Record<string, number>) => number;
  onImportNotes: (incoming: Record<string, VerseNote | string>) => number;
  onCopyVerse: (book: BookMeta, verse: Verse) => void;
  onShareImage: (book: BookMeta, verse: Verse) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onSelectGlossaryTerm: (term: string) => void;
  onShowToast: (msg: string) => void;
}

export function SavedView({
  meta,
  bookmarks,
  highlights,
  notes,
  xrefs,
  settings,
  onToggleBookmark,
  onSetHighlight,
  onSaveNote,
  onClearAll,
  onClearAllNotes,
  onImportBookmarks,
  onImportNotes,
  onCopyVerse,
  onShareImage,
  onOpenChapter,
  onSelectGlossaryTerm,
  onShowToast,
}: SavedViewProps) {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'notes'>('bookmarks');
  const [savedVerses, setSavedVerses] = useState<Verse[]>([]);
  const [notedVerses, setNotedVerses] = useState<Verse[]>([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sortedBookmarkKeys = useMemo(
    () => Object.keys(bookmarks).sort((a, b) => bookmarks[b] - bookmarks[a]),
    [bookmarks]
  );

  const sortedNoteKeys = useMemo(
    () =>
      Object.keys(notes).sort(
        (a, b) => (notes[b]?.updatedAt || 0) - (notes[a]?.updatedAt || 0)
      ),
    [notes]
  );

  useEffect(() => {
    if (!meta || !sortedBookmarkKeys.length) {
      setSavedVerses([]);
      setLoadingBookmarks(false);
      return;
    }
    let active = true;
    setLoadingBookmarks(true);
    Promise.all(sortedBookmarkKeys.map((k) => loadVerseByKey(meta.books, k)))
      .then((list) => {
        if (!active) return;
        setSavedVerses(list.filter((v): v is Verse => Boolean(v)));
        setLoadingBookmarks(false);
      })
      .catch(() => {
        if (active) setLoadingBookmarks(false);
      });
    return () => {
      active = false;
    };
  }, [meta, sortedBookmarkKeys]);

  useEffect(() => {
    if (!meta || !sortedNoteKeys.length) {
      setNotedVerses([]);
      setLoadingNotes(false);
      return;
    }
    let active = true;
    setLoadingNotes(true);
    Promise.all(sortedNoteKeys.map((k) => loadVerseByKey(meta.books, k)))
      .then((list) => {
        if (!active) return;
        setNotedVerses(list.filter((v): v is Verse => Boolean(v)));
        setLoadingNotes(false);
      })
      .catch(() => {
        if (active) setLoadingNotes(false);
      });
    return () => {
      active = false;
    };
  }, [meta, sortedNoteKeys]);

  const handleExport = () => {
    const payload = { app: 'tanakh-offline', version: 2, bookmarks, notes };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tanakh-saved.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    onShowToast('Saved data exported · יוצא');
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const incomingBookmarks = parsed.bookmarks || (parsed.notes ? {} : parsed);
        const bmCount = onImportBookmarks(incomingBookmarks || {});
        const noteCount = parsed.notes ? onImportNotes(parsed.notes) : 0;
        const parts: string[] = [];
        if (bmCount) parts.push(`${bmCount} bookmark${bmCount === 1 ? '' : 's'}`);
        if (noteCount) parts.push(`${noteCount} note${noteCount === 1 ? '' : 's'}`);
        onShowToast(
          parts.length
            ? `${parts.join(' & ')} imported · יובא`
            : 'No new bookmarks or notes found'
        );
      } catch {
        onShowToast('Import failed — invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  const hasAnySaved = sortedBookmarkKeys.length > 0 || sortedNoteKeys.length > 0;
  const activeCount =
    activeTab === 'bookmarks' ? sortedBookmarkKeys.length : sortedNoteKeys.length;

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-[#E6E1D6] bg-white p-4 sm:p-5 dark:border-[#332E24] dark:bg-[#1D1A14]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
              {activeTab === 'bookmarks' ? (
                <>
                  Saved Verses ·{' '}
                  <span lang="he" className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]">
                    סימניות
                  </span>
                </>
              ) : (
                <>
                  Private Notes ·{' '}
                  <span lang="he" className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]">
                    הערות
                  </span>
                </>
              )}
            </h1>
            <p className="mt-0.5 text-xs text-[#645D52] dark:text-[#A99F8C]">
              {activeTab === 'bookmarks' ? (
                <>
                  <span className="tabular-nums">{sortedBookmarkKeys.length}</span> saved verse
                  {sortedBookmarkKeys.length === 1 ? '' : 's'}
                </>
              ) : (
                <>
                  <span className="tabular-nums">{sortedNoteKeys.length}</span> private note
                  {sortedNoteKeys.length === 1 ? '' : 's'}
                </>
              )}{' '}
              · stored privately on this device
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportFile(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] px-3 text-xs font-medium text-[#1C1915] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC] dark:hover:border-[#D4AD63]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import</span>
            </button>

            {hasAnySaved && (
              <button
                type="button"
                onClick={handleExport}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] px-3 text-xs font-medium text-[#1C1915] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC] dark:hover:border-[#D4AD63]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>
            )}

            {activeCount > 0 &&
              (confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeTab === 'bookmarks') onClearAll();
                      else onClearAllNotes();
                      setConfirmClear(false);
                    }}
                    className="min-h-[40px] rounded-xl bg-[#A33333] px-3 text-xs font-semibold text-white hover:bg-[#8A2929]"
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[40px] rounded-xl border border-[#E6E1D6] px-2.5 text-xs font-medium text-[#645D52] dark:border-[#332E24] dark:text-[#A99F8C]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-white px-3 text-xs font-medium text-[#A33333] hover:border-[#A33333] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#E08080]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              ))}
          </div>
        </div>

        {/* Bookmarks | Notes Segmented Switcher */}
        <div
          role="tablist"
          aria-label="Saved sections"
          className="inline-flex items-center gap-1 rounded-xl bg-[#F2EDE2] p-1 dark:bg-[#27231B]"
        >
          <button
            type="button"
            role="tab"
            id="tab-saved-bookmarks"
            aria-selected={activeTab === 'bookmarks'}
            aria-controls="panel-saved-bookmarks"
            onClick={() => {
              setActiveTab('bookmarks');
              setConfirmClear(false);
            }}
            className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
              activeTab === 'bookmarks'
                ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 text-[#7A5622] dark:text-[#D4AD63]" aria-hidden="true" />
            <span>Bookmarks</span>
            <span
              className={`tabular-nums text-[11px] ${
                activeTab === 'bookmarks'
                  ? 'text-[#7A5622] dark:text-[#D4AD63]'
                  : 'text-[#8A8172] dark:text-[#7D7362]'
              }`}
            >
              {sortedBookmarkKeys.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-saved-notes"
            aria-selected={activeTab === 'notes'}
            aria-controls="panel-saved-notes"
            onClick={() => {
              setActiveTab('notes');
              setConfirmClear(false);
            }}
            className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
              activeTab === 'notes'
                ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5 text-[#7A5622] dark:text-[#D4AD63]" aria-hidden="true" />
            <span>Notes</span>
            <span
              className={`tabular-nums text-[11px] ${
                activeTab === 'notes'
                  ? 'text-[#7A5622] dark:text-[#D4AD63]'
                  : 'text-[#8A8172] dark:text-[#7D7362]'
              }`}
            >
              {sortedNoteKeys.length}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'bookmarks' ? (
        <div
          id="panel-saved-bookmarks"
          role="tabpanel"
          aria-labelledby="tab-saved-bookmarks"
        >
          {sortedBookmarkKeys.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-10 text-center dark:border-[#332E24] dark:bg-[#1D1A14]">
              <Bookmark className="mx-auto h-8 w-8 text-[#A99F8C]" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                No bookmarks yet · אין סימניות
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-[#645D52] dark:text-[#A99F8C]">
                Tap the bookmark icon on any verse to save it here for quick review.
              </p>
            </div>
          ) : loadingBookmarks ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl border border-[#E6E1D6] bg-white dark:border-[#332E24] dark:bg-[#1D1A14]"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {meta &&
                savedVerses.map((v) => {
                  const book = meta.books[v.bi];
                  if (!book) return null;
                  const bmKey = `${book.name}|${v.ch}:${v.vs}`;
                  return (
                    <VerseCard
                      key={`${v.bi}:${v.ch}:${v.vs}`}
                      verse={v}
                      book={book}
                      books={meta.books}
                      settings={settings}
                      saved
                      highlightColor={highlights[bmKey]}
                      note={notes[bmKey]}
                      xrefs={xrefs[`${v.bi}:${v.ch}:${v.vs}`]}
                      openChapterOnRef
                      onToggleBookmark={onToggleBookmark}
                      onSetHighlight={onSetHighlight}
                      onSaveNote={onSaveNote}
                      onCopyVerse={onCopyVerse}
                      onShareImage={onShareImage}
                      onOpenChapter={onOpenChapter}
                      onSelectGlossaryTerm={onSelectGlossaryTerm}
                    />
                  );
                })}
            </div>
          )}
        </div>
      ) : (
        <div
          id="panel-saved-notes"
          role="tabpanel"
          aria-labelledby="tab-saved-notes"
        >
          {sortedNoteKeys.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-10 text-center dark:border-[#332E24] dark:bg-[#1D1A14]">
              <StickyNote className="mx-auto h-8 w-8 text-[#A99F8C]" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                No private notes yet · אין הערות
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-[#645D52] dark:text-[#A99F8C]">
                Tap the note icon on any verse while reading or searching to save a private reflection here.
              </p>
            </div>
          ) : loadingNotes ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl border border-[#E6E1D6] bg-white dark:border-[#332E24] dark:bg-[#1D1A14]"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {meta &&
                notedVerses.map((v) => {
                  const book = meta.books[v.bi];
                  if (!book) return null;
                  const bmKey = `${book.name}|${v.ch}:${v.vs}`;
                  return (
                    <VerseCard
                      key={`${v.bi}:${v.ch}:${v.vs}`}
                      verse={v}
                      book={book}
                      books={meta.books}
                      settings={settings}
                      saved={Boolean(bookmarks[bmKey])}
                      highlightColor={highlights[bmKey]}
                      note={notes[bmKey]}
                      xrefs={xrefs[`${v.bi}:${v.ch}:${v.vs}`]}
                      openChapterOnRef
                      onToggleBookmark={onToggleBookmark}
                      onSetHighlight={onSetHighlight}
                      onSaveNote={onSaveNote}
                      onCopyVerse={onCopyVerse}
                      onShareImage={onShareImage}
                      onOpenChapter={onOpenChapter}
                      onSelectGlossaryTerm={onSelectGlossaryTerm}
                    />
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
