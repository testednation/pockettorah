import type { BookMeta, SectionId, Verse } from '../types';
import { loadBookVerses } from './tanachStore';

export interface TopicVerseRef {
  book: string;
  ch: number;
  vs: number;
}

export interface TopicTag {
  id: string;
  label: string;
  hebrew: string;
  shortDesc: string;
  description: string;
  keywords: string[];
  refs: TopicVerseRef[];
}

function expandRefs(book: string, pairs: [number, number][]): TopicVerseRef[] {
  return pairs.map(([ch, vs]) => ({ book, ch, vs }));
}

export const TOPIC_TAGS: TopicTag[] = [
  {
    id: 'love-the-convert',
    label: 'Love the Convert',
    hebrew: 'אהבת הגר',
    shortDesc: 'Welcoming, loving, and protecting the convert (ger)',
    description:
      'The Torah commands loving, protecting, and upholding equal dignity for the convert (ger) more often than almost any other mitzvah—echoed across the Prophets, Psalms, and the Book of Ruth.',
    keywords: [
      'convert',
      'converts',
      'ger',
      'stranger',
      'proselyte',
      'love the convert',
      'love the stranger',
      'ahavat hager',
      'ruth',
      'גר',
      'אהבת הגר',
    ],
    refs: [
      ...expandRefs('Shemot (Exodus)', [
        [12, 48],
        [12, 49],
        [20, 10],
        [22, 20],
        [23, 9],
        [23, 12],
      ]),
      ...expandRefs('Vayikra (Leviticus)', [
        [19, 10],
        [19, 33],
        [19, 34],
        [23, 22],
        [24, 22],
        [25, 35],
      ]),
      ...expandRefs('Bamidbar (Numbers)', [
        [9, 14],
        [15, 14],
        [15, 15],
        [15, 16],
        [15, 29],
        [35, 15],
      ]),
      ...expandRefs('Devarim (Deuteronomy)', [
        [1, 16],
        [5, 14],
        [10, 18],
        [10, 19],
        [14, 29],
        [16, 11],
        [16, 14],
        [24, 14],
        [24, 17],
        [24, 19],
        [24, 20],
        [24, 21],
        [26, 11],
        [26, 12],
        [27, 19],
        [29, 10],
        [31, 12],
      ]),
      ...expandRefs('Yeshayahu (Isaiah)', [
        [56, 3],
        [56, 6],
        [56, 7],
      ]),
      ...expandRefs('Yirmiyahu (Jeremiah)', [
        [7, 6],
        [22, 3],
      ]),
      ...expandRefs('Yechezkel (Ezekiel)', [
        [47, 22],
        [47, 23],
      ]),
      ...expandRefs('Zechariah', [[7, 10]]),
      ...expandRefs('Malachi', [[3, 5]]),
      ...expandRefs('Tehillim (Psalms)', [[146, 9]]),
      ...expandRefs('Rut (Ruth)', [
        [1, 16],
        [1, 17],
        [2, 11],
        [2, 12],
      ]),
    ],
  },
  {
    id: 'claim-to-land',
    label: 'Claim to the Land',
    hebrew: 'זכות הארץ',
    shortDesc: 'Covenant, inheritance, and return to the Land of Israel',
    description:
      'Key verses establishing the covenant and inheritance of the Land of Israel—from Bereshit 1:1 (see Rashi) and the promises to Abraham, Isaac, and Jacob, through legal land purchases in Hebron, Shechem, and Jerusalem, to the Prophets’ promises of return.',
    keywords: [
      'claim to land',
      'claim to the land',
      'land',
      'israel',
      'eretz yisrael',
      'canaan',
      'inheritance',
      'promise',
      'promised land',
      'covenant',
      'hebron',
      'machpelah',
      'ארץ ישראל',
      'הארץ',
    ],
    refs: [
      ...expandRefs('Bereshit (Genesis)', [
        [1, 1],
        [12, 1],
        [12, 7],
        [13, 14],
        [13, 15],
        [13, 17],
        [15, 7],
        [15, 18],
        [17, 7],
        [17, 8],
        [23, 16],
        [23, 17],
        [23, 18],
        [23, 20],
        [26, 3],
        [26, 4],
        [28, 13],
        [28, 14],
        [28, 15],
        [33, 19],
        [35, 12],
        [48, 4],
        [50, 24],
      ]),
      ...expandRefs('Shemot (Exodus)', [
        [3, 8],
        [6, 4],
        [6, 8],
        [32, 13],
        [33, 1],
      ]),
      ...expandRefs('Vayikra (Leviticus)', [
        [20, 24],
        [25, 23],
        [26, 42],
      ]),
      ...expandRefs('Bamidbar (Numbers)', [
        [33, 53],
        [34, 2],
      ]),
      ...expandRefs('Devarim (Deuteronomy)', [
        [1, 8],
        [6, 10],
        [8, 7],
        [8, 8],
        [8, 9],
        [8, 10],
        [11, 8],
        [11, 11],
        [11, 12],
        [11, 24],
        [30, 3],
        [30, 4],
        [30, 5],
        [34, 4],
      ]),
      ...expandRefs('Yehoshua (Joshua)', [
        [1, 2],
        [1, 3],
        [1, 4],
      ]),
      ...expandRefs('Shmuel 2 (2 Samuel)', [[24, 24]]),
      ...expandRefs('Yeshayahu (Isaiah)', [[60, 21]]),
      ...expandRefs('Yirmiyahu (Jeremiah)', [
        [30, 3],
        [31, 16],
      ]),
      ...expandRefs('Yechezkel (Ezekiel)', [
        [36, 24],
        [36, 28],
        [37, 21],
        [37, 25],
      ]),
      ...expandRefs('Amos', [
        [9, 14],
        [9, 15],
      ]),
      ...expandRefs('Tehillim (Psalms)', [
        [105, 8],
        [105, 9],
        [105, 10],
        [105, 11],
        [135, 12],
      ]),
    ],
  },
  {
    id: 'venting',
    label: 'Venting',
    hebrew: 'שיחה וזעקה',
    shortDesc: 'Pouring out raw grief, frustration, and tough questions to God',
    description:
      'Tanach never asks you to bottle up pain. From Moses overwhelmed in the wilderness and Hannah weeping in silence to Job, Jeremiah, Jonah, Lamentations, and raw Psalms—these verses give voice to exhaustion, grief, anger, and honest crying out.',
    keywords: [
      'vent',
      'venting',
      'rant',
      'cry',
      'cry out',
      'lament',
      'grief',
      'frustration',
      'anger',
      'angry',
      'overwhelmed',
      'sad',
      'tears',
      'pour out',
      'complaint',
      'pain',
      'how long',
      'why',
      'זעקה',
      'שיחה',
      'תלונה',
    ],
    refs: [
      ...expandRefs('Shemot (Exodus)', [
        [5, 22],
        [5, 23],
      ]),
      ...expandRefs('Bamidbar (Numbers)', [
        [11, 11],
        [11, 12],
        [11, 14],
        [11, 15],
      ]),
      ...expandRefs('Shmuel 1 (1 Samuel)', [
        [1, 10],
        [1, 15],
      ]),
      ...expandRefs('Melachim 1 (1 Kings)', [[19, 4]]),
      ...expandRefs('Yirmiyahu (Jeremiah)', [
        [12, 1],
        [15, 18],
        [20, 7],
        [20, 8],
        [20, 9],
        [20, 14],
      ]),
      ...expandRefs('Yonah (Jonah)', [
        [4, 2],
        [4, 3],
        [4, 8],
        [4, 9],
      ]),
      ...expandRefs('Chavakuk (Habakkuk)', [
        [1, 2],
        [1, 3],
      ]),
      ...expandRefs('Tehillim (Psalms)', [
        [6, 3],
        [6, 7],
        [13, 2],
        [13, 3],
        [22, 2],
        [22, 3],
        [42, 4],
        [42, 6],
        [42, 10],
        [55, 5],
        [55, 6],
        [55, 7],
        [62, 9],
        [69, 2],
        [69, 3],
        [69, 4],
        [88, 2],
        [88, 3],
        [88, 4],
        [88, 15],
        [102, 1],
        [102, 2],
        [102, 3],
        [102, 4],
        [142, 2],
        [142, 3],
        [142, 4],
      ]),
      ...expandRefs('Iyov (Job)', [
        [3, 11],
        [3, 20],
        [3, 26],
        [7, 11],
        [10, 1],
        [10, 2],
        [23, 2],
        [23, 3],
        [23, 4],
      ]),
      ...expandRefs('Eichah (Lamentations)', [
        [1, 12],
        [1, 16],
        [3, 1],
        [3, 2],
        [3, 17],
        [3, 18],
      ]),
      ...expandRefs('Kohelet (Ecclesiastes)', [
        [1, 2],
        [1, 14],
        [2, 17],
      ]),
    ],
  },
  {
    id: 'courage-strength',
    label: 'Courage & Strength',
    hebrew: 'חוזק ואומץ',
    shortDesc: 'Steadfastness, trust, and facing fear',
    description:
      'Verses of resilience and reassurance across the Torah, Prophets, and Psalms—for moments that call for calm resolve and inner strength.',
    keywords: ['courage', 'strength', 'strong', 'fear', 'brave', 'hope', 'אומץ', 'חזק'],
    refs: [
      ...expandRefs('Devarim (Deuteronomy)', [
        [31, 6],
        [31, 8],
      ]),
      ...expandRefs('Yehoshua (Joshua)', [
        [1, 6],
        [1, 7],
        [1, 9],
      ]),
      ...expandRefs('Yeshayahu (Isaiah)', [
        [40, 31],
        [41, 10],
        [43, 2],
      ]),
      ...expandRefs('Tehillim (Psalms)', [
        [23, 4],
        [27, 1],
        [27, 14],
        [31, 25],
        [46, 2],
        [118, 6],
        [121, 1],
        [121, 2],
      ]),
    ],
  },
  {
    id: 'peace-kindness',
    label: 'Peace & Kindness',
    hebrew: 'שלום וחסד',
    shortDesc: 'Chesed, compassion, and pursuing shalom',
    description:
      'Foundational passages on loving your neighbor, pursuing peace, speaking gently, and building a world grounded in kindness (chesed).',
    keywords: ['peace', 'shalom', 'kindness', 'chesed', 'love', 'charity', 'שלום', 'חסד'],
    refs: [
      ...expandRefs('Vayikra (Leviticus)', [[19, 18]]),
      ...expandRefs('Bamidbar (Numbers)', [
        [6, 24],
        [6, 25],
        [6, 26],
      ]),
      ...expandRefs('Yeshayahu (Isaiah)', [
        [2, 4],
        [58, 7],
      ]),
      ...expandRefs('Michah (Micah)', [[6, 8]]),
      ...expandRefs('Tehillim (Psalms)', [
        [29, 11],
        [34, 15],
        [89, 3],
        [133, 1],
      ]),
      ...expandRefs('Mishlei (Proverbs)', [
        [3, 3],
        [3, 17],
        [15, 1],
        [21, 21],
      ]),
    ],
  },
];

export interface LoadedTopicTagResult {
  tag: TopicTag;
  verses: Verse[];
  sectionCounts: Record<SectionId, number>;
}

export function getTopicTagById(id: string): TopicTag | undefined {
  return TOPIC_TAGS.find((t) => t.id === id);
}

export function findMatchingTopicTags(query: string): TopicTag[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return TOPIC_TAGS.filter(
    (tag) =>
      tag.label.toLowerCase().includes(q) ||
      tag.hebrew.includes(q) ||
      tag.keywords.some((kw) => kw.includes(q) || q.includes(kw))
  );
}

export async function loadTopicTagVerses(
  books: BookMeta[],
  tagId: string
): Promise<LoadedTopicTagResult | null> {
  const tag = getTopicTagById(tagId);
  if (!tag) return null;

  const bookMap = new Map(books.map((b) => [b.name, b]));
  const neededBis = new Set<number>();
  for (const ref of tag.refs) {
    const b = bookMap.get(ref.book);
    if (b) neededBis.add(b.bi);
  }

  const loadedBooks = new Map<number, Verse[]>();
  await Promise.all(
    Array.from(neededBis).map(async (bi) => {
      const verses = await loadBookVerses(bi);
      loadedBooks.set(bi, verses);
    })
  );

  const verses: Verse[] = [];
  const sectionCounts: Record<SectionId, number> = {
    torah: 0,
    neviim: 0,
    ketuvim: 0,
  };

  for (const ref of tag.refs) {
    const book = bookMap.get(ref.book);
    if (!book) continue;
    const bookVerses = loadedBooks.get(book.bi);
    if (!bookVerses) continue;
    const found = bookVerses.find((v) => v.ch === ref.ch && v.vs === ref.vs);
    if (found) {
      verses.push(found);
      sectionCounts[book.section]++;
    }
  }

  return { tag, verses, sectionCounts };
}
