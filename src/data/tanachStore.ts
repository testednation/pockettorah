import type {
  BookMeta,
  ColorSchemeId,
  ReadingPlan,
  SectionId,
  TanachMeta,
  Verse,
  XrefMap,
} from '../types';
import { getColorScheme } from './colorSchemes';
import {
  HEBREW_CHAR_REGEX,
  normalizeSearchText,
  shortOf,
} from './glossary';

type RawBookRow = [number, number, string, string, string?, string?];
type RawSearchRow = [number, number, number, string, string];

interface SearchRecord {
  bi: number;
  ch: number;
  vs: number;
  en: string;
  he: string;
  hay: string;
}

let metaPromise: Promise<TanachMeta> | null = null;
let xrefsPromise: Promise<XrefMap> | null = null;
const bookPromises = new Map<number, Promise<Verse[]>>();
const bookCache = new Map<number, Verse[]>();
const searchPromises = new Map<SectionId, Promise<SearchRecord[]>>();

const OFFLINE_CACHE_NAME = 'tanach-offline-pack-v1';

async function fetchDataJson<T>(url: string, errorLabel: string): Promise<T> {
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        return (await cached.json()) as T;
      }
    } catch {
      // fall through to network fetch
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(errorLabel);
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      cache.put(url, res.clone()).catch(() => {});
    } catch {
      // ignore cache write errors
    }
  }
  return (await res.json()) as T;
}

export function loadMeta(): Promise<TanachMeta> {
  if (!metaPromise) {
    metaPromise = fetchDataJson<TanachMeta>(
      '/data/meta.json',
      'Failed to load Tanach metadata'
    );
  }
  return metaPromise;
}

export function loadXrefs(): Promise<XrefMap> {
  if (!xrefsPromise) {
    xrefsPromise = fetchDataJson<XrefMap>(
      '/data/xrefs.json',
      'Failed to load cross-references'
    ).catch(() => ({}));
  }
  return xrefsPromise;
}

export function loadBookVerses(bi: number): Promise<Verse[]> {
  const cached = bookCache.get(bi);
  if (cached) return Promise.resolve(cached);
  let p = bookPromises.get(bi);
  if (!p) {
    p = fetchDataJson<RawBookRow[]>(
      `/data/books/${bi}.json`,
      `Failed to load book ${bi}`
    ).then((rows) => {
      const verses: Verse[] = rows.map((row) => ({
        bi,
        ch: row[0],
        vs: row[1],
        en: row[2] || '',
        he: row[3] || '',
        re: row[4] || '',
        rh: row[5] || '',
      }));
      bookCache.set(bi, verses);
      return verses;
    });
    bookPromises.set(bi, p);
  }
  return p;
}

export async function loadVerseByKey(
  books: BookMeta[],
  key: string
): Promise<Verse | null> {
  const m = /^([\s\S]*)\|(\d+):(\d+)$/.exec(key || '');
  if (!m) return null;
  const book = books.find((b) => b.name === m[1]);
  if (!book) return null;
  const ch = parseInt(m[2], 10);
  const vs = parseInt(m[3], 10);
  const verses = await loadBookVerses(book.bi);
  return verses.find((v) => v.ch === ch && v.vs === vs) || null;
}

function loadSearchSection(sec: SectionId): Promise<SearchRecord[]> {
  let p = searchPromises.get(sec);
  if (!p) {
    p = fetchDataJson<RawSearchRow[]>(
      `/data/search-${sec}.json`,
      `Failed to load ${sec} search index`
    ).then((rows) =>
      rows.map((r) => ({
        bi: r[0],
        ch: r[1],
        vs: r[2],
        en: r[3] || '',
        he: r[4] || '',
        hay: normalizeSearchText((r[3] || '') + ' ' + (r[4] || '')),
      }))
    );
    searchPromises.set(sec, p);
  }
  return p;
}

export interface SearchQueryResult {
  verses: Verse[];
  enTokens: string[];
  heTokens: string[];
  capped: boolean;
  totalCount: number;
  sectionCounts: Record<SectionId, number>;
}

const ALL_SECTIONS: SectionId[] = ['torah', 'neviim', 'ketuvim'];

export async function searchTanach(
  books: BookMeta[],
  query: string,
  sectionFilter: SectionId | '',
  bookFilter: string
): Promise<SearchQueryResult> {
  const q = query.trim();
  const emptyCounts: Record<SectionId, number> = { torah: 0, neviim: 0, ketuvim: 0 };
  if (!q) {
    return {
      verses: [],
      enTokens: [],
      heTokens: [],
      capped: false,
      totalCount: 0,
      sectionCounts: emptyCounts,
    };
  }

  const phrases: string[] = [];
  const dequoted = q.replace(/["\u201C\u201D]([^"\u201C\u201D]+)["\u201C\u201D]/g, (_, p: string) => {
    const norm = normalizeSearchText(p);
    if (norm) phrases.push(norm);
    return ' ';
  });
  const tokens = dequoted.split(/\s+/).filter(Boolean);
  const enSet = new Set<string>();
  const heSet = new Set<string>();
  const needles: string[] = [];

  for (const t of tokens) {
    const norm = normalizeSearchText(t);
    if (!norm) continue;
    needles.push(norm);
    (HEBREW_CHAR_REGEX.test(t) ? heSet : enSet).add(t);
  }

  for (const p of phrases) {
    for (const w of p.split(/\s+/).filter(Boolean)) {
      (HEBREW_CHAR_REGEX.test(w) ? heSet : enSet).add(w);
    }
  }

  let targetBookBi: number | null = null;
  let targetBookSection: SectionId | null = null;
  if (bookFilter) {
    const b = books.find((x) => x.name === bookFilter);
    if (b) {
      targetBookBi = b.bi;
      targetBookSection = b.section;
    }
  }

  const sectionsToLoad = targetBookSection ? [targetBookSection] : ALL_SECTIONS;
  const loadedChunks = await Promise.all(
    sectionsToLoad.map(async (sec) => ({ sec, records: await loadSearchSection(sec) }))
  );

  const matches: Verse[] = [];
  const sectionCounts: Record<SectionId, number> = { torah: 0, neviim: 0, ketuvim: 0 };
  let totalCount = 0;
  let capped = false;

  for (const { sec, records } of loadedChunks) {
    for (const r of records) {
      if (targetBookBi !== null && r.bi !== targetBookBi) continue;
      let ok = true;
      for (const n of needles) {
        if (!r.hay.includes(n)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        for (const p of phrases) {
          if (!r.hay.includes(p)) {
            ok = false;
            break;
          }
        }
      }
      if (ok) {
        sectionCounts[sec]++;
        if (!sectionFilter || sec === sectionFilter) {
          totalCount++;
          if (matches.length < 200) {
            // Hydrate Rashi if book already cached
            const cachedBook = bookCache.get(r.bi);
            const full = cachedBook?.find((v) => v.ch === r.ch && v.vs === r.vs);
            matches.push(
              full || {
                bi: r.bi,
                ch: r.ch,
                vs: r.vs,
                en: r.en,
                he: r.he,
              }
            );
          } else {
            capped = true;
          }
        }
      }
    }
  }

  return {
    verses: matches,
    enTokens: Array.from(enSet),
    heTokens: Array.from(heSet),
    capped,
    totalCount,
    sectionCounts,
  };
}

export async function getVerseOfTheDay(meta: TanachMeta): Promise<Verse | null> {
  if (!meta.books.length || !meta.totalVerses) return null;
  const key = new Date().toISOString().slice(0, 10);
  let h = 2166136261;
  for (const c of key) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  let idx = Math.abs(h) % meta.totalVerses;
  for (const b of meta.books) {
    if (idx < b.verseCount) {
      const verses = await loadBookVerses(b.bi);
      return verses[idx] || verses[0] || null;
    }
    idx -= b.verseCount;
  }
  return null;
}

export interface DailyInsightSeed {
  bookName: string;
  ch: number;
  vs: number;
  theme: string;
}

export const DAILY_INSIGHTS: DailyInsightSeed[] = [
  { bookName: 'Yehoshua (Joshua)', ch: 1, vs: 9, theme: 'Courage & Presence' },
  { bookName: 'Tehillim (Psalms)', ch: 34, vs: 15, theme: 'Seeking Peace' },
  { bookName: 'Tehillim (Psalms)', ch: 118, vs: 24, theme: 'Joy in Today' },
  { bookName: 'Mishlei (Proverbs)', ch: 3, vs: 5, theme: 'Wholehearted Trust' },
  { bookName: 'Tehillim (Psalms)', ch: 119, vs: 105, theme: 'Light for the Path' },
  { bookName: 'Yeshayahu (Isaiah)', ch: 40, vs: 31, theme: 'Renewed Strength' },
  { bookName: 'Michah (Micah)', ch: 6, vs: 8, theme: 'Justice & Kindness' },
  { bookName: 'Mishlei (Proverbs)', ch: 15, vs: 1, theme: 'Gentle Speech' },
  { bookName: 'Eichah (Lamentations)', ch: 3, vs: 23, theme: 'New Every Morning' },
  { bookName: 'Tehillim (Psalms)', ch: 27, vs: 1, theme: 'Fearless Confidence' },
  { bookName: 'Mishlei (Proverbs)', ch: 27, vs: 17, theme: 'Sharpening One Another' },
  { bookName: 'Kohelet (Ecclesiastes)', ch: 3, vs: 1, theme: 'Every Season' },
  { bookName: 'Tehillim (Psalms)', ch: 90, vs: 12, theme: 'A Heart of Wisdom' },
  { bookName: 'Tehillim (Psalms)', ch: 133, vs: 1, theme: 'Dwelling Together' },
  { bookName: 'Devarim (Deuteronomy)', ch: 31, vs: 6, theme: 'Strength & Courage' },
  { bookName: 'Mishlei (Proverbs)', ch: 16, vs: 9, theme: 'Guided Steps' },
  { bookName: 'Tehillim (Psalms)', ch: 46, vs: 2, theme: 'Shelter & Strength' },
  { bookName: 'Tehillim (Psalms)', ch: 121, vs: 2, theme: 'Steadfast Help' },
];

export interface DailyInsightData {
  verse: Verse;
  book: BookMeta;
  theme: string;
}

export async function getDailyInsight(
  meta: TanachMeta,
  offset = 0
): Promise<DailyInsightData | null> {
  if (!meta.books.length) return null;
  const key = new Date().toISOString().slice(0, 10);
  let h = 2166136261;
  for (const c of key) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  const baseIdx = Math.abs(h) % DAILY_INSIGHTS.length;
  const seed = DAILY_INSIGHTS[(baseIdx + offset) % DAILY_INSIGHTS.length];
  const book = meta.books.find((b) => b.name === seed.bookName);
  if (!book) return null;
  const verses = await loadBookVerses(book.bi);
  const verse = verses.find((v) => v.ch === seed.ch && v.vs === seed.vs);
  if (!verse) return null;
  return { verse, book, theme: seed.theme };
}

export function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function chapKey(bookName: string, ch: number): string {
  return `${bookName}|${ch}`;
}

export function dayStreak(progress: Record<string, string>): number {
  const days = new Set(Object.values(progress));
  if (!days.size) return 0;
  const d = new Date();
  if (!days.has(todayStr(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(todayStr(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function progressStats(books: BookMeta[], progress: Record<string, string>) {
  let done = 0;
  let total = 0;
  const per = books.map((b) => {
    let bd = 0;
    for (let c = 1; c <= b.chapters; c++) {
      if (progress[chapKey(b.name, c)]) bd++;
    }
    done += bd;
    total += b.chapters;
    return { book: b, done: bd };
  });
  return { done, total, per };
}

export function buildReadingPlans(books: BookMeta[]): ReadingPlan[] {
  const ps = books.find((b) => /^Tehillim/.test(b.name) || b.alias === 'Psalms');
  const plans: ReadingPlan[] = [
    {
      id: 'first-steps',
      name: 'First Steps · 7 days',
      desc: 'Creation, the commandments, Shema, and beloved Psalms — one short chapter a day.',
      days: [
        [{ book: 'Bereshit (Genesis)', ch: 1 }],
        [{ book: 'Bereshit (Genesis)', ch: 2 }],
        [{ book: 'Shemot (Exodus)', ch: 20 }],
        [{ book: 'Devarim (Deuteronomy)', ch: 6 }],
        [{ book: 'Tehillim (Psalms)', ch: 23 }],
        [{ book: 'Tehillim (Psalms)', ch: 121 }],
        [{ book: 'Kohelet (Ecclesiastes)', ch: 3 }],
      ],
    },
  ];

  if (ps) {
    const days = [];
    for (let d = 0; d < 30; d++) {
      const list = [];
      for (let i = 1; i <= 5; i++) {
        const c = d * 5 + i;
        if (c <= ps.chapters) list.push({ book: ps.name, ch: c });
      }
      if (list.length) days.push(list);
    }
    plans.push({
      id: 'psalms30',
      name: 'Psalms in 30 days',
      desc: 'Five psalms a day for a month of comfort.',
      days,
    });
  }

  const torahChapters: { book: string; ch: number }[] = [];
  for (const b of books) {
    if (b.section !== 'torah') continue;
    for (let c = 1; c <= b.chapters; c++) torahChapters.push({ book: b.name, ch: c });
  }
  if (torahChapters.length) {
    const per = Math.ceil(torahChapters.length / 180);
    const days = [];
    for (let i = 0; i < torahChapters.length; i += per) {
      days.push(torahChapters.slice(i, i + per));
    }
    plans.push({
      id: 'torah180',
      name: 'Torah chapters · ~6 months',
      desc: `${torahChapters.length} chapters, about one a day.`,
      days,
    });
  }

  return plans.filter(
    (p) => p.days.length && p.days[0].length && books.some((b) => b.name === p.days[0][0].book)
  );
}

export function planDayIndex(plan: ReadingPlan, startStr: string): number {
  if (!startStr) return 0;
  const a = new Date(`${startStr}T12:00:00Z`);
  const b = new Date();
  const n = Math.floor(
    (Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate()) -
      Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate())) /
      86400000
  );
  return Math.max(0, Math.min(plan.days.length - 1, n));
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = t;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function exportVerseAsPng(
  book: BookMeta,
  verse: Verse,
  onDone: (ok: boolean) => void,
  schemeId: ColorSchemeId = 'parchment'
) {
  const scheme = getColorScheme(schemeId);
  const W = 1080;
  const M = 76;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) {
    onDone(false);
    return;
  }
  const title = `${shortOf(book)} ${verse.ch}:${verse.vs}`;
  ctx.font = '38px Georgia, serif';
  const enLines = wrapLines(ctx, verse.en, W - 2 * M);
  ctx.font = '42px "Noto Serif Hebrew", Georgia, serif';
  const heLines = wrapLines(ctx, verse.he, W - 2 * M);
  const H = M * 2 + 76 + 34 + enLines.length * 56 + 34 + heLines.length * 64 + 96;
  c.width = W;
  c.height = H;

  ctx.fillStyle = scheme.swatches.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = scheme.swatches.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  let y = M + 48;
  ctx.fillStyle = scheme.swatches.accent;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, M, y);

  y += 28;
  ctx.fillStyle = scheme.swatches.text;
  ctx.font = '38px Georgia, serif';
  for (const l of enLines) {
    y += 56;
    ctx.fillText(l, M, y);
  }

  y += 34;
  ctx.textAlign = 'right';
  ctx.font = '42px "Noto Serif Hebrew", Georgia, serif';
  for (const l of heLines) {
    y += 64;
    ctx.fillText(l, W - M, y);
  }

  y += 68;
  ctx.textAlign = 'center';
  ctx.fillStyle = scheme.swatches.muted;
  ctx.font = '28px Georgia, serif';
  ctx.fillText('Pocket Tanach · תנ״ך בכיס', W / 2, y);

  c.toBlob((blob) => {
    if (!blob) {
      onDone(false);
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^A-Za-z0-9]+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    onDone(true);
  }, 'image/png');
}
