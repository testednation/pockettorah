export type SectionId = 'torah' | 'neviim' | 'ketuvim';

export type TabView = 'search' | 'read' | 'saved' | 'progress';

export type FontFamilyId = 'serif' | 'sans' | 'hebrew' | 'mono';

export type AudioLang = 'en' | 'he' | 'both';

export type ColorSchemeId =
  | 'parchment'
  | 'jerusalem'
  | 'olive'
  | 'night'
  | 'midnight'
  | 'cedar';

export interface BookMeta {
  bi: number;
  name: string;
  short: string;
  alias: string;
  hebrew: string;
  section: SectionId;
  section_name: string;
  chapters: number;
  verseCount: number;
}

export interface TanachMeta {
  source: string;
  generated: string;
  totalVerses: number;
  books: BookMeta[];
}

export interface Verse {
  bi: number;
  ch: number;
  vs: number;
  en: string;
  he: string;
  re?: string;
  rh?: string;
}

// [bi, ch, vs, type (1 = parallel/quote, 0 = link), score]
export type XrefEntry = [number, number, number, number, number];
export type XrefMap = Record<string, XrefEntry[]>;

export interface AppSettings {
  theme: 'light' | 'dark';
  colorScheme: ColorSchemeId;
  rashi: boolean;
  fontScale: number;
  fontFamily: FontFamilyId;
  translit: boolean;
  cantillation: boolean;
  easyRead: boolean;
  simpleMode: boolean;
  focusMode: boolean;
  israelSchedule: boolean;
  audioLang: AudioLang;
  onboarded: boolean;
  introDismissed: boolean;
  readerTipDismissed: boolean;
}

export interface ReadingPlanRef {
  book: string;
  ch: number;
}

export interface ReadingPlan {
  id: string;
  name: string;
  desc: string;
  days: ReadingPlanRef[][];
}

export type ParashaResult =
  | { type: 'parasha'; ids: number[]; shabbat: Date }
  | { type: 'holiday'; holiday: string; shabbat: Date }
  | { type: 'vezot'; ids: number[]; shabbat: Date };

export interface RecentRead {
  bookName: string;
  ch: number;
  openedAt: number;
}

export interface SearchHistoryItem {
  query: string;
  section: SectionId | '';
  book: string;
  resultCount?: number;
  capped?: boolean;
  searchedAt: number;
}

export type HighlightColor = 'gold' | 'sage' | 'sky' | 'rose';

export interface VerseNote {
  text: string;
  updatedAt: number;
}
