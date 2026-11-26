import type { BookMeta } from '../types';
import { stripNiqqud } from './glossary';

export interface QuickJumpCandidate {
  book: BookMeta;
  chapter: number;
  verse?: number;
  clampedFrom?: number;
  reason?: string;
}

/**
 * Common English, Hebrew-transliterated, and biblical abbreviations keyed by book index (bi).
 */
const BOOK_ABBREVIATIONS: Record<number, string[]> = {
  0: ['gen', 'gn', 'ge', 'ber', 'bereishit', 'bereishis', 'bereshis'],
  1: ['ex', 'exo', 'exod', 'sh', 'shem', 'shemos', 'shmot'],
  2: ['lev', 'lv', 'le', 'vay', 'vayikra'],
  3: ['num', 'nm', 'nu', 'nb', 'bam', 'bemidbar'],
  4: ['deut', 'dt', 'de', 'deu', 'dev', 'devarim', 'dvarim'],
  5: ['josh', 'jos', 'jsh', 'yeh', 'yehoshua'],
  6: ['judg', 'jdg', 'jg', 'jdgs', 'shoft', 'shoftim'],
  7: ['1sam', '1sa', '1sm', 'isam', 'sam1', 'shmuel1', 'shmuela', '1shmuel', 'shm1'],
  8: ['2sam', '2sa', '2sm', 'iisam', 'sam2', 'shmuel2', 'shmuelb', '2shmuel', 'shm2'],
  9: ['1kgs', '1ki', '1kg', '1king', '1kings', 'ikgs', 'ikings', 'kgs1', 'kings1', 'mel1', 'melachim1', '1melachim'],
  10: ['2kgs', '2ki', '2kg', '2king', '2kings', 'iikgs', 'iikings', 'kgs2', 'kings2', 'mel2', 'melachim2', '2melachim'],
  11: ['isa', 'is', 'yesh', 'yeshaya', 'yeshayahu'],
  12: ['jer', 'je', 'jr', 'yirm', 'yirmiya', 'yirmiyahu'],
  13: ['ezek', 'ezk', 'eze', 'yech', 'yechezkel'],
  14: ['hos', 'ho', 'hosh', 'hoshea'],
  15: ['joel', 'jl', 'joe', 'yoel'],
  16: ['amos', 'am'],
  17: ['obad', 'ob', 'oba', 'ovad', 'ovadia', 'ovadiah'],
  18: ['jon', 'jnh', 'jonah', 'yonah', 'yona'],
  19: ['mic', 'mi', 'mc', 'mich', 'michah', 'micha'],
  20: ['nah', 'na', 'nm', 'nach', 'nachum'],
  21: ['hab', 'hb', 'chav', 'chavakuk', 'habakkuk'],
  22: ['zeph', 'zep', 'zp', 'tzef', 'tzefaniah', 'tzefania'],
  23: ['hag', 'hg', 'chag', 'chaggai'],
  24: ['zech', 'zec', 'zc', 'zch', 'zechariah', 'zecharya'],
  25: ['mal', 'ml', 'malachi'],
  26: ['ps', 'psa', 'psm', 'pss', 'psalm', 'psalms', 'teh', 'tehilim', 'tehillim'],
  27: ['prov', 'pr', 'prv', 'pro', 'mish', 'mishlei', 'mishle'],
  28: ['job', 'jb', 'iyov', 'iyyov'],
  29: ['song', 'sos', 'so', 'ss', 'sng', 'cant', 'shir', 'shirhashirim', 'songofsongs', 'songofsolomon'],
  30: ['ruth', 'ru', 'rth', 'rut'],
  31: ['lam', 'la', 'lm', 'eich', 'eicha', 'eichah'],
  32: ['eccl', 'ecc', 'ec', 'qoh', 'koh', 'koheles', 'kohelet', 'ecclesiastes'],
  33: ['esth', 'est', 'es', 'esther', 'ester'],
  34: ['dan', 'da', 'dn', 'daniel'],
  35: ['ezra', 'ezr', 'ez'],
  36: ['neh', 'ne', 'nech', 'nechemia', 'nehemiah', 'nechemiah'],
  37: ['1chr', '1ch', '1chron', 'ichr', 'ichron', 'chr1', 'chron1', 'chronicles1', '1chronicles', 'dh1', 'divrei1', 'divreihayamim1'],
  38: ['2chr', '2ch', '2chron', 'iichr', 'iichron', 'chr2', 'chron2', 'chronicles2', '2chronicles', 'dh2', 'divrei2', 'divreihayamim2'],
};

function compactKey(s: string): string {
  return stripNiqqud(s)
    .toLowerCase()
    .replace(/['"`.,\-()]/g, '')
    .replace(/\s+/g, '');
}

function normalizeBookQuery(raw: string): string {
  return stripNiqqud(raw)
    .toLowerCase()
    .replace(/^ii\s+/, '2 ')
    .replace(/^i\s+/, '1 ')
    .replace(/\s+ii$/, ' 2')
    .replace(/\s+i$/, ' 1')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ParsedInput {
  bookPart: string;
  chapter?: number;
  verse?: number;
  chapterOnly: boolean;
}

/**
 * Splits input like "Gen 1", "1 Sam 3:4", "Shmuel 1 12", "Ps23", "15" into book + chapter + optional verse.
 */
function parseQuickJumpInput(raw: string): ParsedInput {
  const trimmed = raw.trim();
  if (!trimmed) return { bookPart: '', chapterOnly: false };

  // Pure chapter or chapter:verse (e.g. "23" or "23:4") -> current book
  const onlyNum = /^(\d{1,3})(?:[:.\s]+(\d{1,3}))?$/.exec(trimmed);
  if (onlyNum) {
    return {
      bookPart: '',
      chapter: parseInt(onlyNum[1], 10),
      verse: onlyNum[2] ? parseInt(onlyNum[2], 10) : undefined,
      chapterOnly: true,
    };
  }

  // Handle "Shmuel 1 12" or "Shmuel 1 12:4" (book with trailing 1/2 followed by chapter)
  const numberedBookWithCh =
    /^(.+?\s+[12]|.+?\s+ii|.+?\s+i)\s+(\d{1,3})(?:[:.](\d{1,3}))?$/i.exec(trimmed);
  if (numberedBookWithCh) {
    return {
      bookPart: numberedBookWithCh[1].trim(),
      chapter: parseInt(numberedBookWithCh[2], 10),
      verse: numberedBookWithCh[3] ? parseInt(numberedBookWithCh[3], 10) : undefined,
      chapterOnly: false,
    };
  }

  // Handle "Gen 1", "Gen 1:4", "1 Sam 3", "1 Sam 3:2", "Ps23", "Gen1:1"
  // Note: If the string is strictly "Shmuel 1" or "Chronicles 2" (a book whose name ends in 1 or 2),
  // we handle that carefully in scoring as well.
  const trailingRef = /^(.+?)(?:\s+|(?=[0-9]))(\d{1,3})(?:[:.](\d{1,3}))?$/.exec(trimmed);
  if (trailingRef) {
    const left = trailingRef[1].trim();
    const ch = parseInt(trailingRef[2], 10);
    const vs = trailingRef[3] ? parseInt(trailingRef[3], 10) : undefined;
    // Guard against splitting a leading book ordinal like "1" alone (left is empty)
    if (left) {
      return {
        bookPart: left,
        chapter: ch,
        verse: vs,
        chapterOnly: false,
      };
    }
  }

  return { bookPart: trimmed, chapterOnly: false };
}

function scoreBookMatch(book: BookMeta, query: string): number {
  const qNorm = normalizeBookQuery(query);
  const qCompact = compactKey(qNorm);
  if (!qCompact) return 0;

  const shortNorm = book.short.toLowerCase();
  const aliasNorm = book.alias.toLowerCase();
  const hebNorm = stripNiqqud(book.hebrew).toLowerCase();
  const shortCompact = compactKey(book.short);
  const aliasCompact = compactKey(book.alias);
  const hebCompact = compactKey(book.hebrew);
  const abbrs = BOOK_ABBREVIATIONS[book.bi] || [];

  // Exact match
  if (
    qCompact === shortCompact ||
    (aliasCompact && qCompact === aliasCompact) ||
    qCompact === hebCompact ||
    abbrs.includes(qCompact)
  ) {
    return 100;
  }

  // Starts with exact prefix
  if (
    shortNorm.startsWith(qNorm) ||
    (aliasNorm && aliasNorm.startsWith(qNorm)) ||
    hebNorm.startsWith(qNorm) ||
    shortCompact.startsWith(qCompact) ||
    (aliasCompact && aliasCompact.startsWith(qCompact)) ||
    hebCompact.startsWith(qCompact)
  ) {
    return 85;
  }

  // Abbreviation starts with query (e.g. "ge" -> "gen")
  if (abbrs.some((a) => a.startsWith(qCompact))) {
    return 75;
  }

  // Word-prefix match inside multi-word names (e.g. "sam" matching "1 Samuel", "songs" matching "Song of Songs")
  const words = `${shortNorm} ${aliasNorm} ${hebNorm}`.split(/\s+/).filter(Boolean);
  if (words.some((w) => w.startsWith(qNorm))) {
    return 65;
  }

  // Substring match
  if (
    shortCompact.includes(qCompact) ||
    (aliasCompact && aliasCompact.includes(qCompact)) ||
    hebCompact.includes(qCompact) ||
    abbrs.some((a) => a.includes(qCompact))
  ) {
    return 45;
  }

  return 0;
}

export function getQuickJumpMatches(
  books: BookMeta[],
  rawQuery: string,
  currentBook: BookMeta | null
): QuickJumpCandidate[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const parsed = parseQuickJumpInput(trimmed);

  // Case 1: Pure number (e.g., "23" or "23:4") -> jump within current book
  if (parsed.chapterOnly && currentBook && parsed.chapter) {
    const requested = Math.max(1, parsed.chapter);
    const clamped = Math.min(currentBook.chapters, requested);
    return [
      {
        book: currentBook,
        chapter: clamped,
        verse: parsed.verse,
        clampedFrom: requested > currentBook.chapters ? requested : undefined,
        reason: 'Current book',
      },
    ];
  }

  // Check if the full raw string itself is a book name ending in 1 or 2 (e.g. "Shmuel 1", "Chronicles 2")
  const resultsMap = new Map<number, { score: number; candidate: QuickJumpCandidate }>();

  const fullNormalized = normalizeBookQuery(trimmed);
  for (const book of books) {
    const fullScore = scoreBookMatch(book, fullNormalized);
    if (fullScore >= 85 && !parsed.verse) {
      resultsMap.set(book.bi, {
        score: fullScore + 10,
        candidate: { book, chapter: 1 },
      });
    }
  }

  // Score using parsed bookPart + chapter/verse
  if (parsed.bookPart) {
    for (const book of books) {
      const score = scoreBookMatch(book, parsed.bookPart);
      if (score <= 0) continue;

      const requestedCh = parsed.chapter ? Math.max(1, parsed.chapter) : 1;
      const clampedCh = Math.min(book.chapters, requestedCh);
      const clampedFrom =
        parsed.chapter && requestedCh > book.chapters ? requestedCh : undefined;

      // Slight bonus when chapter is within range of this book
      const rangeBonus = parsed.chapter && !clampedFrom ? 5 : 0;
      const totalScore = score + rangeBonus;

      const existing = resultsMap.get(book.bi);
      if (!existing || totalScore > existing.score) {
        resultsMap.set(book.bi, {
          score: totalScore,
          candidate: {
            book,
            chapter: clampedCh,
            verse: parsed.verse,
            clampedFrom,
          },
        });
      }
    }
  }

  return Array.from(resultsMap.values())
    .sort((a, b) => b.score - a.score || a.candidate.book.bi - b.candidate.book.bi)
    .slice(0, 8)
    .map((entry) => entry.candidate);
}
