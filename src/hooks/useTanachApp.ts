import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  AudioLang,
  BookMeta,
  ColorSchemeId,
  HighlightColor,
  RecentRead,
  SearchHistoryItem,
  SectionId,
  TabView,
  TanachMeta,
  Verse,
  VerseNote,
  XrefMap,
} from '../types';
import { getColorScheme, isValidColorScheme } from '../data/colorSchemes';
import {
  findBook,
  normBookmarkKey,
  normName,
  shortOf,
} from '../data/glossary';
import {
  chapKey,
  getVerseOfTheDay,
  loadBookVerses,
  loadMeta,
  loadXrefs,
  todayStr,
} from '../data/tanachStore';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  colorScheme: 'parchment',
  rashi: true,
  fontScale: 1,
  fontFamily: 'serif',
  translit: false,
  cantillation: true,
  easyRead: false,
  simpleMode: false,
  focusMode: false,
  israelSchedule: false,
  audioLang: 'en',
  onboarded: false,
  introDismissed: false,
  readerTipDismissed: false,
};

const LIGHT_TO_DARK: Record<ColorSchemeId, ColorSchemeId> = {
  parchment: 'night',
  jerusalem: 'midnight',
  olive: 'cedar',
  night: 'night',
  midnight: 'midnight',
  cedar: 'cedar',
};

const DARK_TO_LIGHT: Record<ColorSchemeId, ColorSchemeId> = {
  night: 'parchment',
  midnight: 'jerusalem',
  cedar: 'olive',
  parchment: 'parchment',
  jerusalem: 'jerusalem',
  olive: 'olive',
};

function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, val: string) {
  try {
    localStorage.setItem(key, val);
  } catch {
    // ignore storage quota / private mode errors
  }
}

function loadInitialSettings(): AppSettings {
  const storedScheme = readStore('tanakh.colorScheme');
  const storedTheme = readStore('tanakh.theme');
  const systemDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;

  let colorScheme: ColorSchemeId;
  if (isValidColorScheme(storedScheme)) {
    colorScheme = storedScheme;
  } else if (storedTheme === 'dark') {
    colorScheme = 'night';
  } else if (storedTheme === 'light') {
    colorScheme = 'parchment';
  } else {
    colorScheme = systemDark ? 'night' : 'parchment';
  }
  const theme: 'light' | 'dark' = getColorScheme(colorScheme).mode;

  const rashi = readStore('tanakh.rashi') !== '0';
  const fontScale = Math.min(1.45, Math.max(0.85, parseFloat(readStore('tanakh.font') || '1') || 1));
  const ff = readStore('tanakh.fontface');
  const fontFamily =
    ff === 'sans' || ff === 'serif' || ff === 'hebrew' || ff === 'mono' ? ff : 'serif';
  const translit = readStore('tanakh.translit') === '1';
  const cantillation = readStore('tanakh.cantillation') !== '0';
  const easyRead = readStore('tanakh.easy') === '1';
  const simpleMode = readStore('tanakh.simple') === '1';
  const focusMode = readStore('tanakh.focus') === '1';
  const israelSchedule = readStore('tanakh.israel') === '1';
  const al = readStore('tanakh.adiol');
  const audioLang: AudioLang = al === 'he' || al === 'both' || al === 'en' ? al : 'en';
  const onboarded = readStore('tanakh.onboarded') === '1';
  const introDismissed = readStore('tanakh.introDismissed') === '1';
  const readerTipDismissed = readStore('tanakh.readerTip') === '1';

  return {
    theme,
    colorScheme,
    rashi,
    fontScale,
    fontFamily,
    translit,
    cantillation,
    easyRead,
    simpleMode,
    focusMode,
    israelSchedule,
    audioLang,
    onboarded,
    introDismissed,
    readerTipDismissed,
  };
}

function loadInitialBookmarks(): Record<string, number> {
  try {
    const raw = JSON.parse(readStore('tanakh.bookmarks') || '{}') || {};
    const out: Record<string, number> = {};
    for (const k of Object.keys(raw)) {
      out[normBookmarkKey(k)] = raw[k];
    }
    return out;
  } catch {
    return {};
  }
}

function loadInitialProgress(): Record<string, string> {
  try {
    const raw = JSON.parse(readStore('tanakh.progress') || '{}') || {};
    const out: Record<string, string> = {};
    for (const k of Object.keys(raw)) {
      const i = k.lastIndexOf('|');
      const nk = i < 0 ? normName(k) : normName(k.slice(0, i)) + k.slice(i);
      out[nk] = raw[k];
    }
    return out;
  } catch {
    return {};
  }
}

function loadInitialRecentReads(): RecentRead[] {
  try {
    const raw = JSON.parse(readStore('tanakh.recentReads') || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item): item is RecentRead =>
          Boolean(item) &&
          typeof item.bookName === 'string' &&
          typeof item.ch === 'number' &&
          typeof item.openedAt === 'number'
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}

const VALID_SECTIONS = new Set<SectionId>(['torah', 'neviim', 'ketuvim']);

function loadInitialSearchHistory(): SearchHistoryItem[] {
  try {
    const raw = JSON.parse(readStore('tanakh.searchHistory') || '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item): item is SearchHistoryItem =>
          Boolean(item) &&
          typeof item.query === 'string' &&
          item.query.trim().length > 0 &&
          (item.section === '' || VALID_SECTIONS.has(item.section)) &&
          typeof item.book === 'string' &&
          typeof item.searchedAt === 'number'
      )
      .slice(0, 10);
  } catch {
    return [];
  }
}

const VALID_HIGHLIGHTS = new Set<HighlightColor>(['gold', 'sage', 'sky', 'rose']);

function loadInitialHighlights(): Record<string, HighlightColor> {
  try {
    const raw = JSON.parse(readStore('tanakh.highlights') || '{}') || {};
    const out: Record<string, HighlightColor> = {};
    for (const k of Object.keys(raw)) {
      const color = raw[k];
      if (VALID_HIGHLIGHTS.has(color)) {
        out[normBookmarkKey(k)] = color;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function loadInitialNotes(): Record<string, VerseNote> {
  try {
    const raw = JSON.parse(readStore('tanakh.notes') || '{}') || {};
    const out: Record<string, VerseNote> = {};
    for (const k of Object.keys(raw)) {
      const entry = raw[k];
      if (typeof entry === 'string') {
        const trimmed = entry.trim();
        if (trimmed) out[normBookmarkKey(k)] = { text: trimmed, updatedAt: Date.now() };
      } else if (
        entry &&
        typeof entry === 'object' &&
        typeof entry.text === 'string' &&
        entry.text.trim().length > 0
      ) {
        out[normBookmarkKey(k)] = {
          text: entry.text.trim(),
          updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : Date.now(),
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function useTanachApp() {
  const [meta, setMeta] = useState<TanachMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [xrefs, setXrefs] = useState<XrefMap>({});
  const [dailyVerse, setDailyVerse] = useState<Verse | null>(null);

  const [view, setView] = useState<TabView>('search');
  const [settings, setSettings] = useState<AppSettings>(() => loadInitialSettings());
  const [bookmarks, setBookmarks] = useState<Record<string, number>>(() => loadInitialBookmarks());
  const [highlights, setHighlights] = useState<Record<string, HighlightColor>>(() =>
    loadInitialHighlights()
  );
  const [notes, setNotes] = useState<Record<string, VerseNote>>(() => loadInitialNotes());
  const [progress, setProgress] = useState<Record<string, string>>(() => loadInitialProgress());
  const [activePlanId, setActivePlanId] = useState<string>(() => readStore('tanakh.plan') || '');
  const [planStart, setPlanStart] = useState<string>(() => readStore('tanakh.planStart') || '');
  const [recentReads, setRecentReads] = useState<RecentRead[]>(() => loadInitialRecentReads());
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(() =>
    loadInitialSearchHistory()
  );

  // Reader state
  const [readBookName, setReadBookName] = useState<string>(() => {
    const saved = (readStore('tanakh.read') || '').split('/');
    return saved[0] || 'Bereshit (Genesis)';
  });
  const [readChapter, setReadChapter] = useState<number>(() => {
    const saved = (readStore('tanakh.read') || '').split('/');
    return parseInt(saved[1], 10) || 1;
  });
  const [scrollTargetVerse, setScrollTargetVerse] = useState<number | null>(null);
  const [chapterVerses, setChapterVerses] = useState<Verse[]>([]);
  const [chapterLoading, setChapterLoading] = useState<boolean>(false);

  // Overlays
  const [toastMsg, setToastMsg] = useState<string>('');
  const [glossaryTerm, setGlossaryTerm] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(false);

  // Audio state
  const [audioPlaying, setAudioPlaying] = useState<boolean>(false);
  const [speakingVerse, setSpeakingVerse] = useState<number | null>(null);
  const audioCancelRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2000);
  }, []);

  // Sync color scheme + theme + font scale to DOM
  useEffect(() => {
    const root = document.documentElement;
    const scheme = getColorScheme(settings.colorScheme);
    root.setAttribute('data-scheme', scheme.id);
    root.classList.toggle('dark', scheme.mode === 'dark');
    root.style.setProperty('--font-scale', String(settings.fontScale));
    const themeMeta = document.getElementById('theme-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', scheme.metaColor);
    }
  }, [settings.colorScheme, settings.fontScale]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.colorScheme && isValidColorScheme(patch.colorScheme)) {
        next.colorScheme = patch.colorScheme;
        next.theme = getColorScheme(patch.colorScheme).mode;
      } else if (patch.theme && patch.theme !== prev.theme) {
        next.colorScheme =
          patch.theme === 'dark'
            ? LIGHT_TO_DARK[prev.colorScheme]
            : DARK_TO_LIGHT[prev.colorScheme];
        next.theme = getColorScheme(next.colorScheme).mode;
      }
      writeStore('tanakh.colorScheme', next.colorScheme);
      writeStore('tanakh.theme', next.theme);
      writeStore('tanakh.rashi', next.rashi ? '1' : '0');
      writeStore('tanakh.font', String(next.fontScale));
      writeStore('tanakh.fontface', next.fontFamily);
      writeStore('tanakh.translit', next.translit ? '1' : '0');
      writeStore('tanakh.cantillation', next.cantillation ? '1' : '0');
      writeStore('tanakh.easy', next.easyRead ? '1' : '0');
      writeStore('tanakh.simple', next.simpleMode ? '1' : '0');
      writeStore('tanakh.focus', next.focusMode ? '1' : '0');
      writeStore('tanakh.israel', next.israelSchedule ? '1' : '0');
      writeStore('tanakh.adiol', next.audioLang);
      writeStore('tanakh.onboarded', next.onboarded ? '1' : '0');
      writeStore('tanakh.introDismissed', next.introDismissed ? '1' : '0');
      writeStore('tanakh.readerTip', next.readerTipDismissed ? '1' : '0');
      return next;
    });
  }, []);

  // Initial metadata + Verse of the Day + Xrefs
  useEffect(() => {
    let active = true;
    loadMeta()
      .then((m) => {
        if (!active) return;
        setMeta(m);
        getVerseOfTheDay(m).then((v) => {
          if (active && v) setDailyVerse(v);
        });
        loadXrefs().then((x) => {
          if (active) setXrefs(x);
        });
      })
      .catch((err) => {
        if (active) setMetaError(err instanceof Error ? err.message : 'Unable to load Tanach data');
      });
    return () => {
      active = false;
    };
  }, []);

  const stopAudio = useCallback(() => {
    audioCancelRef.current = true;
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setAudioPlaying(false);
    setSpeakingVerse(null);
  }, []);

  // Load current chapter when in read view or when book/chapter changes
  useEffect(() => {
    if (!meta || view !== 'read') return;
    const book = findBook(meta.books, readBookName) || meta.books[0];
    if (!book) return;
    const clampedCh = Math.max(1, Math.min(book.chapters, readChapter));
    if (clampedCh !== readChapter) setReadChapter(clampedCh);
    if (book.name !== readBookName) setReadBookName(book.name);

    let active = true;
    setChapterLoading(true);
    loadBookVerses(book.bi)
      .then((verses) => {
        if (!active) return;
        setChapterVerses(verses.filter((v) => v.ch === clampedCh));
        setChapterLoading(false);
        writeStore('tanakh.read', `${book.name}/${clampedCh}`);
        setRecentReads((prev) => {
          const filtered = prev.filter(
            (r) => !(r.bookName === book.name && r.ch === clampedCh)
          );
          const next = [
            { bookName: book.name, ch: clampedCh, openedAt: Date.now() },
            ...filtered,
          ].slice(0, 5);
          writeStore('tanakh.recentReads', JSON.stringify(next));
          return next;
        });
        try {
          window.history.replaceState(null, '', `#read/${encodeURIComponent(book.name)}/${clampedCh}`);
        } catch {
          // ignore
        }
      })
      .catch(() => {
        if (active) setChapterLoading(false);
      });

    return () => {
      active = false;
    };
  }, [meta, view, readBookName, readChapter]);

  // Open a specific book + chapter (+ optional verse highlight/scroll)
  const openChapter = useCallback(
    (bookName: string, chapter = 1, verseNum?: number) => {
      stopAudio();
      if (meta) {
        const b = findBook(meta.books, bookName);
        if (b) {
          setReadBookName(b.name);
          setReadChapter(Math.max(1, Math.min(b.chapters, chapter)));
        }
      } else {
        setReadBookName(bookName);
        setReadChapter(chapter);
      }
      setScrollTargetVerse(verseNum ?? null);
      setView('read');
      if (!verseNum) window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [meta, stopAudio]
  );

  // Sync URL hash on load / hashchange
  useEffect(() => {
    const parseHash = () => {
      const m = window.location.hash.match(/^#read\/([^/]+)\/(\d+)$/);
      if (m) {
        openChapter(decodeURIComponent(m[1]), parseInt(m[2], 10));
      }
    };
    parseHash();
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, [openChapter]);

  const toggleBookmark = useCallback(
    (book: BookMeta, verse: Verse) => {
      const key = `${book.name}|${verse.ch}:${verse.vs}`;
      setBookmarks((prev) => {
        const next = { ...prev };
        if (Object.prototype.hasOwnProperty.call(next, key)) {
          delete next[key];
          showToast('Removed bookmark · הוסר');
        } else {
          next[key] = Date.now();
          showToast('Saved bookmark · נשמר');
        }
        writeStore('tanakh.bookmarks', JSON.stringify(next));
        return next;
      });
    },
    [showToast]
  );

  const clearAllBookmarks = useCallback(() => {
    setBookmarks({});
    writeStore('tanakh.bookmarks', '{}');
    showToast('All bookmarks cleared');
  }, [showToast]);

  const importBookmarksJson = useCallback(
    (incoming: Record<string, number>) => {
      if (!meta) return 0;
      let count = 0;
      setBookmarks((prev) => {
        const next = { ...prev };
        for (const rawKey of Object.keys(incoming)) {
          const k = normBookmarkKey(rawKey);
          const m = /^([\s\S]*)\|(\d+):(\d+)$/.exec(k);
          if (!m) continue;
          if (!meta.books.some((b) => b.name === m[1])) continue;
          if (!next[k] || (incoming[rawKey] || 0) > next[k]) {
            next[k] = incoming[rawKey] || Date.now();
            count++;
          }
        }
        writeStore('tanakh.bookmarks', JSON.stringify(next));
        return next;
      });
      return count;
    },
    [meta]
  );

  const toggleChapterDone = useCallback(
    (bookName: string, ch: number) => {
      const k = chapKey(bookName, ch);
      setProgress((prev) => {
        const next = { ...prev };
        if (next[k]) {
          delete next[k];
          showToast('Unmarked chapter · בוטל');
        } else {
          next[k] = todayStr(new Date());
          showToast('Chapter marked read · נקרא ✓');
        }
        writeStore('tanakh.progress', JSON.stringify(next));
        return next;
      });
    },
    [showToast]
  );

  const startPlan = useCallback(
    (planId: string) => {
      const today = todayStr(new Date());
      setActivePlanId(planId);
      setPlanStart(today);
      writeStore('tanakh.plan', planId);
      writeStore('tanakh.planStart', today);
      showToast('Reading plan started · בהצלחה');
    },
    [showToast]
  );

  const stopPlan = useCallback(() => {
    setActivePlanId('');
    setPlanStart('');
    writeStore('tanakh.plan', '');
    writeStore('tanakh.planStart', '');
    showToast('Reading plan paused');
  }, [showToast]);

  const toggleAudio = useCallback(() => {
    if (!('speechSynthesis' in window)) {
      showToast('Audio reading is not supported in this browser');
      return;
    }
    if (audioPlaying) {
      stopAudio();
      return;
    }
    if (!chapterVerses.length || !meta) return;

    stopAudio();
    audioCancelRef.current = false;
    setAudioPlaying(true);

    const queue: { text: string; lang: string; vs: number }[] = [];
    for (const v of chapterVerses) {
      const book = meta.books[v.bi];
      const label = `${shortOf(book)} ${v.ch} verse ${v.vs}.`;
      if (settings.audioLang === 'en' || settings.audioLang === 'both') {
        queue.push({ text: `${label} ${v.en}`, lang: 'en-US', vs: v.vs });
      }
      if ((settings.audioLang === 'he' || settings.audioLang === 'both') && v.he) {
        queue.push({ text: v.he, lang: 'he-IL', vs: v.vs });
      }
    }

    const voices = window.speechSynthesis.getVoices() || [];
    const pickVoice = (prefix: string) =>
      voices.find((x) => (x.lang || '').toLowerCase().startsWith(prefix)) || null;

    let idx = 0;
    const speakNext = () => {
      if (audioCancelRef.current || idx >= queue.length) {
        setAudioPlaying(false);
        setSpeakingVerse(null);
        return;
      }
      const item = queue[idx++];
      setSpeakingVerse(item.vs);
      const u = new SpeechSynthesisUtterance(item.text);
      u.lang = item.lang;
      const voice = pickVoice(item.lang.slice(0, 2));
      if (voice) u.voice = voice;
      u.onend = speakNext;
      u.onerror = speakNext;
      window.speechSynthesis.speak(u);
    };
    speakNext();
  }, [audioPlaying, chapterVerses, meta, settings.audioLang, showToast, stopAudio]);

  const switchTab = useCallback(
    (next: TabView) => {
      if (next !== 'read') stopAudio();
      setView(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [stopAudio]
  );

  const setVerseHighlight = useCallback(
    (book: BookMeta, verse: Verse, color: HighlightColor | null) => {
      const key = `${book.name}|${verse.ch}:${verse.vs}`;
      setHighlights((prev) => {
        const next = { ...prev };
        if (color === null) {
          delete next[key];
          showToast('Highlight removed · ההדגשה הוסרה');
        } else {
          next[key] = color;
          showToast('Verse highlighted · הפסוק הודגש');
        }
        writeStore('tanakh.highlights', JSON.stringify(next));
        return next;
      });
    },
    [showToast]
  );

  const clearRecentReads = useCallback(() => {
    setRecentReads([]);
    writeStore('tanakh.recentReads', '[]');
    showToast('Recent reads cleared');
  }, [showToast]);

  const recordSearchHistory = useCallback(
    (entry: Omit<SearchHistoryItem, 'searchedAt'>) => {
      const trimmed = entry.query.trim();
      if (!trimmed) return;
      const norm = trimmed.toLowerCase();
      const now = Date.now();
      setSearchHistory((prev) => {
        const filtered = prev.filter((item, idx) => {
          const sameEntry =
            item.query.trim().toLowerCase() === norm &&
            item.section === entry.section &&
            item.book === entry.book;
          if (sameEntry) return false;
          // Collapse immediate progressive prefix saved moments earlier while typing
          if (
            idx === 0 &&
            now - item.searchedAt < 5000 &&
            item.section === entry.section &&
            item.book === entry.book &&
            norm.startsWith(item.query.trim().toLowerCase())
          ) {
            return false;
          }
          return true;
        });
        const next: SearchHistoryItem[] = [
          {
            query: trimmed,
            section: entry.section,
            book: entry.book,
            resultCount: entry.resultCount,
            capped: entry.capped,
            searchedAt: now,
          },
          ...filtered,
        ].slice(0, 10);
        writeStore('tanakh.searchHistory', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const removeSearchHistoryItem = useCallback((index: number) => {
    setSearchHistory((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      writeStore('tanakh.searchHistory', JSON.stringify(next));
      return next;
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
    writeStore('tanakh.searchHistory', '[]');
    showToast('Search history cleared');
  }, [showToast]);

  const saveVerseNote = useCallback(
    (book: BookMeta, verse: Verse, rawText: string) => {
      const key = `${book.name}|${verse.ch}:${verse.vs}`;
      const trimmed = rawText.trim();
      setNotes((prev) => {
        const next = { ...prev };
        if (!trimmed) {
          delete next[key];
          showToast('Note deleted · ההערה נמחקה');
        } else {
          next[key] = { text: trimmed, updatedAt: Date.now() };
          showToast('Note saved · ההערה נשמרה');
        }
        writeStore('tanakh.notes', JSON.stringify(next));
        return next;
      });
    },
    [showToast]
  );

  const clearAllNotes = useCallback(() => {
    setNotes({});
    writeStore('tanakh.notes', '{}');
    showToast('All notes cleared');
  }, [showToast]);

  const importNotesJson = useCallback(
    (incoming: Record<string, VerseNote | string>) => {
      if (!meta || !incoming || typeof incoming !== 'object') return 0;
      let count = 0;
      setNotes((prev) => {
        const next = { ...prev };
        for (const rawKey of Object.keys(incoming)) {
          const k = normBookmarkKey(rawKey);
          const m = /^([\s\S]*)\|(\d+):(\d+)$/.exec(k);
          if (!m) continue;
          if (!meta.books.some((b) => b.name === m[1])) continue;
          const val = incoming[rawKey];
          const text =
            typeof val === 'string'
              ? val.trim()
              : val && typeof val === 'object' && typeof val.text === 'string'
              ? val.text.trim()
              : '';
          if (!text) continue;
          const ts =
            val && typeof val === 'object' && typeof val.updatedAt === 'number'
              ? val.updatedAt
              : Date.now();
          if (!next[k] || ts > next[k].updatedAt || text !== next[k].text) {
            next[k] = { text, updatedAt: ts };
            count++;
          }
        }
        writeStore('tanakh.notes', JSON.stringify(next));
        return next;
      });
      return count;
    },
    [meta]
  );

  return {
    meta,
    metaError,
    xrefs,
    dailyVerse,
    view,
    switchTab,
    settings,
    updateSettings,
    bookmarks,
    toggleBookmark,
    clearAllBookmarks,
    importBookmarksJson,
    highlights,
    setVerseHighlight,
    notes,
    saveVerseNote,
    clearAllNotes,
    importNotesJson,
    progress,
    toggleChapterDone,
    activePlanId,
    planStart,
    startPlan,
    stopPlan,
    recentReads,
    clearRecentReads,
    searchHistory,
    recordSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
    readBookName,
    readChapter,
    scrollTargetVerse,
    setScrollTargetVerse,
    chapterVerses,
    chapterLoading,
    openChapter,
    toastMsg,
    showToast,
    glossaryTerm,
    setGlossaryTerm,
    settingsOpen,
    setSettingsOpen,
    tourOpen,
    setTourOpen,
    audioPlaying,
    speakingVerse,
    toggleAudio,
    stopAudio,
  };
}
