import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Copy,
  History,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  BookMeta,
  HighlightColor,
  RecentRead,
  SearchHistoryItem,
  SectionId,
  TanachMeta,
  Verse,
  VerseNote,
  XrefMap,
} from '../types';
import {
  GROUP_HEBREW,
  GROUP_NAME,
  findBook,
  shortOf,
  stripCantillation,
} from '../data/glossary';
import {
  EXAMPLE_SEARCHES,
  PARSHA,
  P_BOOKS,
  STARTER_PICKS,
  parashaRange,
  shabbatReading,
} from '../data/parasha';
import {
  type DailyInsightData,
  getDailyInsight,
  searchTanach,
} from '../data/tanachStore';
import { BeginnerIntro } from './BeginnerIntro';
import { VerseCard } from './VerseCard';

interface SearchViewProps {
  meta: TanachMeta | null;
  dailyVerse: Verse | null;
  xrefs: XrefMap;
  settings: AppSettings;
  bookmarks: Record<string, number>;
  highlights: Record<string, HighlightColor>;
  notes: Record<string, VerseNote>;
  recentReads: RecentRead[];
  onClearRecentReads: () => void;
  searchHistory: SearchHistoryItem[];
  onRecordSearchHistory: (entry: Omit<SearchHistoryItem, 'searchedAt'>) => void;
  onRemoveSearchHistoryItem: (index: number) => void;
  onClearSearchHistory: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onToggleBookmark: (book: BookMeta, verse: Verse) => void;
  onSetHighlight: (book: BookMeta, verse: Verse, color: HighlightColor | null) => void;
  onSaveNote: (book: BookMeta, verse: Verse, text: string) => void;
  onCopyVerse: (book: BookMeta, verse: Verse) => void;
  onShareImage: (book: BookMeta, verse: Verse) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onSelectGlossaryTerm: (term: string) => void;
  onOpenTour: () => void;
  onShowToast?: (msg: string) => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Math.max(0, Date.now() - timestamp);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = new Date(timestamp);
  return `${MON[d.getMonth()]} ${d.getDate()}`;
}

export function SearchView({
  meta,
  dailyVerse,
  xrefs,
  settings,
  bookmarks,
  highlights,
  notes,
  recentReads,
  onClearRecentReads,
  searchHistory,
  onRecordSearchHistory,
  onRemoveSearchHistoryItem,
  onClearSearchHistory,
  onUpdateSettings,
  onToggleBookmark,
  onSetHighlight,
  onSaveNote,
  onCopyVerse,
  onShareImage,
  onOpenChapter,
  onSelectGlossaryTerm,
  onOpenTour,
  onShowToast,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<SectionId | ''>('');
  const [bookFilter, setBookFilter] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<Verse[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [sectionCounts, setSectionCounts] = useState<Record<SectionId, number>>({
    torah: 0,
    neviim: 0,
    ketuvim: 0,
  });
  const [enTokens, setEnTokens] = useState<string[]>([]);
  const [heTokens, setHeTokens] = useState<string[]>([]);
  const [capped, setCapped] = useState(false);
  const [insightOffset, setInsightOffset] = useState(0);
  const [dailyInsight, setDailyInsight] = useState<DailyInsightData | null>(null);
  const [historyTab, setHistoryTab] = useState<'reads' | 'searches'>('reads');

  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);

  // Load curated Daily Insight quote directly from Tanach dataset
  useEffect(() => {
    if (!meta) return;
    let active = true;
    getDailyInsight(meta, insightOffset).then((data) => {
      if (active && data) setDailyInsight(data);
    });
    return () => {
      active = false;
    };
  }, [meta, insightOffset]);

  // Keyboard shortcuts: / to focus search, Esc to clear
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      const inField = target?.matches('input, select, textarea');
      if (ev.key === '/' && !inField) {
        ev.preventDefault();
        inputRef.current?.focus();
      } else if (ev.key === 'Escape' && query) {
        setQuery('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [query]);

  // Debounced live search
  useEffect(() => {
    if (!meta) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotalCount(0);
      setSectionCounts({ torah: 0, neviim: 0, ketuvim: 0 });
      setEnTokens([]);
      setHeTokens([]);
      setCapped(false);
      setSearchError(null);
      setSearching(false);
      return;
    }
    if (composingRef.current) return;

    let active = true;
    setSearching(true);
    setSearchError(null);
    const timer = window.setTimeout(() => {
      searchTanach(meta.books, trimmed, sectionFilter, bookFilter)
        .then((res) => {
          if (!active) return;
          setResults(res.verses);
          setTotalCount(res.totalCount);
          setSectionCounts(res.sectionCounts);
          setEnTokens(res.enTokens);
          setHeTokens(res.heTokens);
          setCapped(res.capped);
          setSearching(false);
        })
        .catch((err) => {
          if (!active) return;
          setSearchError(err instanceof Error ? err.message : 'Unable to search Tanach');
          setSearching(false);
        });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [meta, query, sectionFilter, bookFilter]);

  // Automatically record settled searches (2+ chars after results settle) without polluting partial keystrokes
  useEffect(() => {
    if (!meta || searching || searchError) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const timer = window.setTimeout(() => {
      onRecordSearchHistory({
        query: trimmed,
        section: sectionFilter,
        book: bookFilter,
        resultCount: totalCount,
        capped,
      });
    }, 850);

    return () => window.clearTimeout(timer);
  }, [meta, searching, searchError, query, sectionFilter, bookFilter, totalCount, capped, onRecordSearchHistory]);

  const filteredBooks = useMemo(() => {
    if (!meta) return [];
    return sectionFilter
      ? meta.books.filter((b) => b.section === sectionFilter)
      : meta.books;
  }, [meta, sectionFilter]);

  const groupedBooks = useMemo(() => {
    const map = new Map<SectionId, BookMeta[]>();
    for (const b of filteredBooks) {
      const list = map.get(b.section) || [];
      list.push(b);
      map.set(b.section, list);
    }
    return Array.from(map.entries());
  }, [filteredBooks]);

  const parasha = useMemo(() => {
    try {
      return shabbatReading(new Date(), settings.israelSchedule);
    } catch {
      return null;
    }
  }, [settings.israelSchedule]);

  const shabbatDateStr = useMemo(() => {
    if (!parasha) return '';
    const MON = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    return `Shabbat, ${parasha.shabbat.getUTCDate()} ${MON[parasha.shabbat.getUTCMonth()]} ${parasha.shabbat.getUTCFullYear()}`;
  }, [parasha]);

  const hasQuery = query.trim().length > 0;
  const allSectionsTotal =
    sectionCounts.torah + sectionCounts.neviim + sectionCounts.ketuvim;

  const handleSectionChange = (sec: SectionId | '') => {
    setSectionFilter(sec);
    if (sec && bookFilter && meta) {
      const match = meta.books.find((b) => b.name === bookFilter);
      if (match && match.section !== sec) setBookFilter('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Beginner Welcome Intro on arrival (dismissible, re-openable in Display settings) */}
      {!hasQuery && !settings.introDismissed && (
        <BeginnerIntro
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          onOpenChapter={onOpenChapter}
          onOpenTour={onOpenTour}
          onShowToast={onShowToast}
        />
      )}

      {/* Search Box & Filters */}
      <section aria-label="Search the Tanach" className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#645D52] dark:text-[#A99F8C]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionEnd={() => {
              composingRef.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                onRecordSearchHistory({
                  query: query.trim(),
                  section: sectionFilter,
                  book: bookFilter,
                  resultCount: searching ? undefined : totalCount,
                  capped: searching ? undefined : capped,
                });
              }
            }}
            placeholder="Search English or Hebrew… e.g. manna, משה, &quot;still waters&quot;"
            aria-label="Search the Tanach"
            className="h-12 w-full rounded-2xl border border-[#DFD8CA] bg-white pr-11 pl-10 text-sm text-[#1C1915] shadow-xs transition-colors placeholder:text-[#8A8172] focus:border-[#7A5622] focus:outline-none sm:text-base dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC] dark:placeholder:text-[#7D7362] dark:focus:border-[#D4AD63]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center rounded-xl text-[#645D52] hover:bg-[#F2EDE2] dark:text-[#A99F8C] dark:hover:bg-[#27231B]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Section + Book Filters */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
          <select
            value={sectionFilter}
            onChange={(e) => handleSectionChange(e.target.value as SectionId | '')}
            aria-label="Filter by section"
            className="h-11 rounded-xl border border-[#E6E1D6] bg-white px-3 text-xs font-medium text-[#1C1915] focus:border-[#7A5622] focus:outline-none sm:w-48 sm:text-sm dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC] dark:focus:border-[#D4AD63]"
          >
            <option value="">All sections</option>
            <option value="torah">Torah · תורה</option>
            <option value="neviim">Nevi&apos;im · נביאים</option>
            <option value="ketuvim">Ketuvim · כתובים</option>
          </select>

          <select
            value={bookFilter}
            onChange={(e) => setBookFilter(e.target.value)}
            aria-label="Filter by book"
            className="h-11 rounded-xl border border-[#E6E1D6] bg-white px-3 text-xs font-medium text-[#1C1915] focus:border-[#7A5622] focus:outline-none sm:w-64 sm:text-sm dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC] dark:focus:border-[#D4AD63]"
          >
            <option value="">All 39 books · כל הספרים</option>
            {groupedBooks.map(([sec, list]) => (
              <optgroup
                key={sec}
                label={`${GROUP_NAME[sec]} · ${GROUP_HEBREW[sec]} (${list.length})`}
              >
                {list.map((b) => (
                  <option key={b.bi} value={b.name}>
                    {b.name} · {b.hebrew}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <p className="col-span-2 hidden text-xs text-[#645D52] lg:ml-auto lg:block dark:text-[#A99F8C]">
            Press <kbd className="rounded border border-[#DFD8CA] px-1.5 py-0.5 text-[11px] dark:border-[#332E24]">/</kbd> to search · Hebrew matches with or without vowels
          </p>
        </div>

        {/* Example Search Chips — single-row horizontal touch scroller on mobile */}
        {!hasQuery && (
          <div className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pt-0.5 sm:flex-wrap">
            <span className="mr-1 shrink-0 text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
              Try:
            </span>
            {EXAMPLE_SEARCHES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                className="min-h-[40px] shrink-0 rounded-xl border border-[#E6E1D6] bg-white px-3 py-1 text-xs font-medium whitespace-nowrap text-[#464037] transition-all active:scale-95 hover:border-[#7A5622] hover:text-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#CFC6B4] dark:hover:border-[#D4AD63] dark:hover:text-[#D4AD63]"
              >
                {ex}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Active Search Results */}
      {hasQuery ? (
        <section aria-label="Search results" className="space-y-3">
          {/* Interactive Section Filter Bar */}
          {!searchError && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Filter search results by section"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-[#F2EDE2] p-1 dark:bg-[#27231B]"
              >
                {(
                  [
                    { id: '' as const, label: 'All', count: allSectionsTotal },
                    { id: 'torah' as const, label: 'Torah', count: sectionCounts.torah },
                    { id: 'neviim' as const, label: "Nevi'im", count: sectionCounts.neviim },
                    { id: 'ketuvim' as const, label: 'Ketuvim', count: sectionCounts.ketuvim },
                  ] as const
                ).map((tab) => {
                  const active = sectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id || 'all'}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSectionChange(tab.id)}
                      className={`flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                          : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {!searching && (
                        <span
                          className={`tabular-nums text-[11px] ${
                            active
                              ? 'text-[#7A5622] dark:text-[#D4AD63]'
                              : 'text-[#8A8172] dark:text-[#7D7362]'
                          }`}
                        >
                          {tab.count.toLocaleString()}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {bookFilter && (
                <button
                  type="button"
                  onClick={() => setBookFilter('')}
                  className="min-h-[36px] text-xs font-medium text-[#7A5622] underline decoration-dotted underline-offset-4 hover:text-[#5B3E15] dark:text-[#D4AD63]"
                >
                  Clear book filter ({meta ? shortOf(meta.books.find((b) => b.name === bookFilter) || { short: '', name: bookFilter }) : bookFilter.split(' (')[0]})
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
            <span className="tabular-nums">
              {searching
                ? 'Searching Tanach…'
                : searchError
                ? 'Search error'
                : totalCount
                ? `${totalCount.toLocaleString()} result${totalCount === 1 ? '' : 's'}${
                    sectionFilter ? ` in ${GROUP_NAME[sectionFilter]}` : ''
                  }`
                : sectionFilter
                ? `No matches in ${GROUP_NAME[sectionFilter]}`
                : 'No verses matched'}
            </span>
            {capped && !searching && (
              <span className="tabular-nums">
                Showing first 200 of {totalCount.toLocaleString()} · Tap any verse to read
              </span>
            )}
            {!capped && !searching && results.length > 0 && (
              <span>Tap any verse to open in reader</span>
            )}
          </div>

          {searchError ? (
            <div className="rounded-2xl border border-[#A33333]/30 bg-white p-6 text-center dark:bg-[#1D1A14]">
              <p className="font-display text-base font-semibold text-[#A33333] dark:text-[#E08080]">
                Could not load search index
              </p>
              <p className="mt-1 text-xs text-[#645D52] dark:text-[#A99F8C]">
                {searchError}
              </p>
            </div>
          ) : !searching && results.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-8 text-center dark:border-[#332E24] dark:bg-[#1D1A14]">
              <p className="font-display text-base font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                No results · אין תוצאות
              </p>
              <p className="mt-1 text-sm text-[#645D52] dark:text-[#A99F8C]">
                {sectionFilter && allSectionsTotal > 0
                  ? `No verses matched in ${GROUP_NAME[sectionFilter]}, though ${allSectionsTotal.toLocaleString()} matched elsewhere in the Tanach.`
                  : 'Try fewer words, another spelling, or Hebrew without vowels.'}
              </p>
              {(sectionFilter || bookFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setSectionFilter('');
                    setBookFilter('');
                  }}
                  className="mt-4 inline-flex min-h-[40px] items-center rounded-xl border border-[#DFD8CA] bg-[#FAF8F3] px-4 text-xs font-semibold text-[#7A5622] transition-colors hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#27231B] dark:text-[#D4AD63] dark:hover:border-[#D4AD63]"
                >
                  {allSectionsTotal > 0 && !bookFilter
                    ? `Show all ${allSectionsTotal.toLocaleString()} results across Tanach`
                    : 'Reset section & book filters'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {meta &&
                results.map((v) => {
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
                      enTokens={enTokens}
                      heTokens={heTokens}
                      openChapterOnRef
                      onToggleBookmark={onToggleBookmark}
                      onSetHighlight={onSetHighlight}
                      onSaveNote={onSaveNote}
                      onCopyVerse={onCopyVerse}
                      onShareImage={onShareImage}
                      onOpenChapter={(bName, ch, vs) => {
                        if (query.trim()) {
                          onRecordSearchHistory({
                            query: query.trim(),
                            section: sectionFilter,
                            book: bookFilter,
                            resultCount: searching ? undefined : totalCount,
                            capped: searching ? undefined : capped,
                          });
                        }
                        onOpenChapter(bName, ch, vs);
                      }}
                      onSelectGlossaryTerm={onSelectGlossaryTerm}
                    />
                  );
                })}
            </div>
          )}
        </section>
      ) : (
        /* Discovery Home: Weekly Parasha + Starter Chapters + Verse of the Day */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            {/* Weekly Torah Portion Card */}
            {parasha && (
              <section
                aria-label="This week's Torah portion"
                className="rounded-2xl border border-[#E6E1D6] bg-white p-5 dark:border-[#332E24] dark:bg-[#1D1A14]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#645D52] dark:text-[#A99F8C]">
                  <span className="flex items-center gap-1.5 font-medium text-[#7A5622] dark:text-[#D4AD63]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    This week&apos;s reading ·{' '}
                    <span lang="he" className="font-hebrew">
                      פרשת השבוע
                    </span>
                  </span>
                  <span>{shabbatDateStr}</span>
                </div>

                {parasha.type === 'holiday' ? (
                  <div className="mt-3">
                    <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      {parasha.holiday}
                    </h2>
                    <p className="mt-1 text-sm text-[#645D52] dark:text-[#A99F8C]">
                      Festival reading this Shabbat ·{' '}
                      <span lang="he" className="font-hebrew">
                        קריאת החג
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      {parasha.ids.map((id) => PARSHA[id][0]).join('–')}{' '}
                      <span
                        lang="he"
                        className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]"
                      >
                        · {parasha.ids.map((id) => PARSHA[id][1]).join('–')}
                      </span>
                    </h2>
                    <p className="mt-1 text-sm text-[#645D52] dark:text-[#A99F8C]">
                      {parashaRange(parasha.ids)}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const first = PARSHA[parasha.ids[0]];
                          onOpenChapter(P_BOOKS[first[2]], first[3], first[4]);
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7A5622] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#644519] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
                      >
                        <span>Read portion</span>
                        <span lang="he" className="font-hebrew font-normal">
                          קריאה
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ israelSchedule: !settings.israelSchedule })
                        }
                        className="min-h-[44px] px-2 text-xs font-medium text-[#645D52] underline decoration-dotted underline-offset-4 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]"
                      >
                        {settings.israelSchedule ? 'Israel · ישראל' : 'Diaspora · חו״ל'}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Recent Reads & Search History */}
            <section
              aria-label="Recent reads and search history"
              className="rounded-2xl border border-[#E6E1D6] bg-white p-5 dark:border-[#332E24] dark:bg-[#1D1A14]"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="History sections"
                  className="inline-flex items-center rounded-xl bg-[#F2EDE2] p-1 dark:bg-[#27231B]"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-recent-reads"
                    aria-selected={historyTab === 'reads'}
                    aria-controls="panel-recent-reads"
                    onClick={() => setHistoryTab('reads')}
                    className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      historyTab === 'reads'
                        ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                        : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
                    }`}
                  >
                    <History className="h-3.5 w-3.5 shrink-0 text-[#7A5622] dark:text-[#D4AD63]" aria-hidden="true" />
                    <span>Recent Reads</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-search-history"
                    aria-selected={historyTab === 'searches'}
                    aria-controls="panel-search-history"
                    onClick={() => setHistoryTab('searches')}
                    className={`flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      historyTab === 'searches'
                        ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                        : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
                    }`}
                  >
                    <Search className="h-3.5 w-3.5 shrink-0 text-[#7A5622] dark:text-[#D4AD63]" aria-hidden="true" />
                    <span>Search History</span>
                  </button>
                </div>

                {historyTab === 'reads' && recentReads.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecentReads}
                    className="min-h-[36px] px-1.5 text-xs font-medium text-[#645D52] underline decoration-dotted underline-offset-4 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]"
                  >
                    Clear
                  </button>
                )}

                {historyTab === 'searches' && searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearSearchHistory}
                    className="min-h-[36px] px-1.5 text-xs font-medium text-[#645D52] underline decoration-dotted underline-offset-4 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]"
                  >
                    Clear
                  </button>
                )}
              </div>

              {historyTab === 'reads' ? (
                <div
                  id="panel-recent-reads"
                  role="tabpanel"
                  aria-labelledby="tab-recent-reads"
                >
                  {recentReads.length === 0 ? (
                    <p className="text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                      Chapters you open will appear here so you can jump right back to where you left off.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F0ECE2] dark:divide-[#2B261D]">
                      {recentReads.map((item) => {
                        const book = meta ? findBook(meta.books, item.bookName) : undefined;
                        const displayTitle = book ? shortOf(book) : item.bookName.split(' (')[0];
                        const secLabel = book
                          ? book.section_name || GROUP_NAME[book.section]
                          : '';
                        return (
                          <button
                            key={`${item.bookName}:${item.ch}`}
                            type="button"
                            onClick={() => onOpenChapter(item.bookName, item.ch)}
                            className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#7A5622] dark:hover:text-[#D4AD63]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                                {displayTitle}{' '}
                                <span className="tabular-nums">{item.ch}</span>
                                {book?.hebrew && (
                                  <span
                                    lang="he"
                                    className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]"
                                  >
                                    {' '}
                                    · {book.hebrew}
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-[#645D52] dark:text-[#A99F8C]">
                                {secLabel}
                                {book ? (
                                  <>
                                    {' '}
                                    <span aria-hidden="true">·</span>{' '}
                                    <span className="tabular-nums">
                                      Ch. {item.ch} of {book.chapters}
                                    </span>
                                  </>
                                ) : null}
                              </p>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[#A99F8C]"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  id="panel-search-history"
                  role="tabpanel"
                  aria-labelledby="tab-search-history"
                >
                  {searchHistory.length === 0 ? (
                    <p className="text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                      Queries you search will appear here so you can revisit previous searches in one tap.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#F0ECE2] dark:divide-[#2B261D]">
                      {searchHistory.map((item, idx) => {
                        const matchedBook = item.book && meta ? findBook(meta.books, item.book) : undefined;
                        const scopeLabel = matchedBook
                          ? shortOf(matchedBook)
                          : item.book
                          ? item.book.split(' (')[0]
                          : item.section
                          ? GROUP_NAME[item.section]
                          : 'All Tanach';
                        return (
                          <div
                            key={`${item.query}:${item.section}:${item.book}:${item.searchedAt}`}
                            className="flex min-h-[52px] items-center justify-between gap-2 py-1"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSectionFilter(item.section);
                                setBookFilter(item.book);
                                setQuery(item.query);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="flex min-h-[48px] min-w-0 flex-1 items-center justify-between gap-3 py-1.5 text-left transition-colors hover:text-[#7A5622] dark:hover:text-[#D4AD63]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                                  {item.query}
                                </p>
                                <p className="truncate text-xs text-[#645D52] dark:text-[#A99F8C]">
                                  <span>{scopeLabel}</span>
                                  {typeof item.resultCount === 'number' && (
                                    <>
                                      {' '}
                                      <span aria-hidden="true">·</span>{' '}
                                      <span className="tabular-nums">
                                        {item.resultCount}
                                        {item.capped ? '+' : ''}{' '}
                                        {item.resultCount === 1 ? 'result' : 'results'}
                                      </span>
                                    </>
                                  )}{' '}
                                  <span aria-hidden="true">·</span>{' '}
                                  <span>{formatRelativeTime(item.searchedAt)}</span>
                                </p>
                              </div>
                              <ArrowRight
                                className="h-4 w-4 shrink-0 text-[#A99F8C]"
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => onRemoveSearchHistoryItem(idx)}
                              aria-label={`Remove ${item.query} from search history`}
                              title="Remove query"
                              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#8A8172] transition-colors hover:bg-[#F2EDE2] hover:text-[#1C1915] dark:text-[#7D7362] dark:hover:bg-[#27231B] dark:hover:text-[#EFE9DC]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Good Places to Start */}
            <section
              aria-label="Starter chapters"
              className="rounded-2xl border border-[#E6E1D6] bg-white p-5 dark:border-[#332E24] dark:bg-[#1D1A14]"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Good places to start ·{' '}
                  <span lang="he" className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]">
                    התחלה טובה
                  </span>
                </h2>
              </div>
              <div className="divide-y divide-[#F0ECE2] dark:divide-[#2B261D]">
                {STARTER_PICKS.map((pick) => (
                  <button
                    key={pick.label}
                    type="button"
                    onClick={() => onOpenChapter(pick.book, pick.ch)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#7A5622] dark:hover:text-[#D4AD63]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        {pick.label}{' '}
                        <span
                          lang="he"
                          className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]"
                        >
                          · {pick.he}
                        </span>
                      </p>
                      <p className="truncate text-xs text-[#645D52] dark:text-[#A99F8C]">
                        {pick.why}
                      </p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#A99F8C]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Daily Insight + Verse of the Day */}
          <div className="space-y-5 lg:col-span-7">
            {/* Daily Insight Card */}
            <section
              aria-label="Daily insight"
              className="rounded-2xl border border-[#E6E1D6] bg-[#F7F3EA] p-5 dark:border-[#332E24] dark:bg-[#1A1610]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#645D52] dark:text-[#A99F8C]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Daily Insight ·{' '}
                    <span lang="he" className="font-hebrew font-normal">
                      השראה יומית
                    </span>
                  </span>
                  {dailyInsight && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{dailyInsight.theme}</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setInsightOffset((n) => n + 1)}
                  title="Show another inspirational quote"
                  aria-label="Show another inspirational quote"
                  className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-white px-2.5 text-xs font-medium text-[#464037] transition-colors hover:border-[#7A5622] hover:text-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#CFC6B4] dark:hover:border-[#D4AD63] dark:hover:text-[#D4AD63]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Another</span>
                </button>
              </div>

              {dailyInsight ? (
                <div className="mt-3.5 space-y-3">
                  <blockquote className="font-display text-lg leading-snug font-medium text-[#1C1915] sm:text-xl dark:text-[#EFE9DC]">
                    &ldquo;{dailyInsight.verse.en}&rdquo;
                  </blockquote>

                  <p
                    lang="he"
                    dir="rtl"
                    className="font-hebrew text-right text-lg leading-loose text-[#464037] dark:text-[#D8CFC0]"
                  >
                    {settings.cantillation
                      ? dailyInsight.verse.he
                      : stripCantillation(dailyInsight.verse.he)}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E1D6] pt-3 dark:border-[#2E2920]">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenChapter(
                          dailyInsight.book.name,
                          dailyInsight.verse.ch,
                          dailyInsight.verse.vs
                        )
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#7A5622] hover:underline hover:underline-offset-4 dark:text-[#D4AD63]"
                    >
                      <span>
                        {shortOf(dailyInsight.book)} {dailyInsight.verse.ch}:
                        {dailyInsight.verse.vs}
                      </span>
                      {dailyInsight.book.hebrew && (
                        <span lang="he" className="font-hebrew font-normal opacity-85">
                          · {dailyInsight.book.hebrew}
                        </span>
                      )}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onCopyVerse(dailyInsight.book, dailyInsight.verse)
                        }
                        title="Copy quote"
                        aria-label="Copy daily insight"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#645D52] transition-colors hover:bg-white hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-[#27231B] dark:hover:text-[#EFE9DC]"
                      >
                        <Copy className="h-4 w-4" />
                      </button>

                      {(() => {
                        const bmKey = `${dailyInsight.book.name}|${dailyInsight.verse.ch}:${dailyInsight.verse.vs}`;
                        const saved = Boolean(bookmarks[bmKey]);
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              onToggleBookmark(dailyInsight.book, dailyInsight.verse)
                            }
                            title={saved ? 'Remove bookmark' : 'Save daily insight'}
                            aria-label={saved ? 'Remove bookmark' : 'Save daily insight'}
                            aria-pressed={saved}
                            className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
                              saved
                                ? 'bg-[#7A5622]/15 text-[#7A5622] dark:bg-[#D4AD63]/20 dark:text-[#D4AD63]'
                                : 'text-[#645D52] hover:bg-white hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-[#27231B] dark:hover:text-[#EFE9DC]'
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              fill={saved ? 'currentColor' : 'none'}
                            />
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#645D52] dark:text-[#A99F8C]">
                  Loading daily insight…
                </p>
              )}
            </section>

            {/* Verse of the Day */}
            <section aria-label="Verse of the day" className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#7A5622] dark:text-[#D4AD63]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Verse of the day ·{' '}
                  <span lang="he" className="font-hebrew font-normal">
                    פסוק היום
                  </span>
                </span>
                <span className="tabular-nums text-xs text-[#645D52] dark:text-[#A99F8C]">
                  {new Date().toISOString().slice(0, 10)}
                </span>
              </div>

              {meta && dailyVerse && meta.books[dailyVerse.bi] ? (
                <VerseCard
                  verse={dailyVerse}
                  book={meta.books[dailyVerse.bi]}
                  books={meta.books}
                  settings={settings}
                  saved={Boolean(
                    bookmarks[
                      `${meta.books[dailyVerse.bi].name}|${dailyVerse.ch}:${dailyVerse.vs}`
                    ]
                  )}
                  highlightColor={
                    highlights[
                      `${meta.books[dailyVerse.bi].name}|${dailyVerse.ch}:${dailyVerse.vs}`
                    ]
                  }
                  note={
                    notes[
                      `${meta.books[dailyVerse.bi].name}|${dailyVerse.ch}:${dailyVerse.vs}`
                    ]
                  }
                  xrefs={xrefs[`${dailyVerse.bi}:${dailyVerse.ch}:${dailyVerse.vs}`]}
                  openChapterOnRef
                  onToggleBookmark={onToggleBookmark}
                  onSetHighlight={onSetHighlight}
                  onSaveNote={onSaveNote}
                  onCopyVerse={onCopyVerse}
                  onShareImage={onShareImage}
                  onOpenChapter={onOpenChapter}
                  onSelectGlossaryTerm={onSelectGlossaryTerm}
                />
              ) : (
                <div className="rounded-2xl border border-[#E6E1D6] bg-white p-6 text-sm text-[#645D52] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#A99F8C]">
                  Loading daily verse…
                </div>
              )}

              {meta && (
                <p className="px-1 text-xs text-[#645D52] dark:text-[#A99F8C]">
                  {meta.books.length} books · {meta.totalVerses.toLocaleString()} verses ·
                  Torah (5 books of Moses), Nevi&apos;im (Prophets), and Ketuvim (Writings)
                </p>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
