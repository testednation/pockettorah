import type { ParashaResult } from '../types';

// PARSHA rows: [English, Hebrew, book 0-4, start ch, start vs, end ch, end vs]
export const PARSHA: [string, string, number, number, number, number, number][] = [
  ['Bereshit', 'בראשית', 0, 1, 1, 6, 8],
  ['Noach', 'נח', 0, 6, 9, 11, 32],
  ['Lech-Lecha', 'לך לך', 0, 12, 1, 17, 27],
  ['Vayera', 'וירא', 0, 18, 1, 22, 24],
  ['Chayei Sarah', 'חיי שרה', 0, 23, 1, 25, 18],
  ['Toldot', 'תולדות', 0, 25, 19, 28, 9],
  ['Vayetze', 'ויצא', 0, 28, 10, 32, 3],
  ['Vayishlach', 'וישלח', 0, 32, 4, 36, 43],
  ['Vayeshev', 'וישב', 0, 37, 1, 40, 23],
  ['Miketz', 'מקץ', 0, 41, 1, 44, 17],
  ['Vayigash', 'ויגש', 0, 44, 18, 47, 27],
  ['Vayechi', 'ויחי', 0, 47, 28, 50, 26],
  ['Shemot', 'שמות', 1, 1, 1, 6, 1],
  ['Vaera', 'וארא', 1, 6, 2, 9, 35],
  ['Bo', 'בא', 1, 10, 1, 13, 16],
  ['Beshalach', 'בשלח', 1, 13, 17, 17, 16],
  ['Yitro', 'יתרו', 1, 18, 1, 20, 23],
  ['Mishpatim', 'משפטים', 1, 21, 1, 24, 18],
  ['Terumah', 'תרומה', 1, 25, 1, 27, 19],
  ['Tetzaveh', 'תצוה', 1, 27, 20, 30, 10],
  ['Ki Tisa', 'כי תשא', 1, 30, 11, 34, 35],
  ['Vayakhel', 'ויקהל', 1, 35, 1, 38, 20],
  ['Pekudei', 'פקודי', 1, 38, 21, 40, 38],
  ['Vayikra', 'ויקרא', 2, 1, 1, 5, 26],
  ['Tzav', 'צו', 2, 6, 1, 8, 36],
  ['Shmini', 'שמיני', 2, 9, 1, 11, 47],
  ['Tazria', 'תזריע', 2, 12, 1, 13, 59],
  ['Metzora', 'מצורע', 2, 14, 1, 15, 33],
  ['Acharei Mot', 'אחרי מות', 2, 16, 1, 18, 30],
  ['Kedoshim', 'קדושים', 2, 19, 1, 20, 27],
  ['Emor', 'אמור', 2, 21, 1, 24, 23],
  ['Behar', 'בהר', 2, 25, 1, 26, 2],
  ['Bechukotai', 'בחוקותי', 2, 26, 3, 27, 34],
  ['Bamidbar', 'במדבר', 3, 1, 1, 4, 20],
  ['Naso', 'נשא', 3, 4, 21, 7, 89],
  ['Behaalotcha', 'בהעלתך', 3, 8, 1, 12, 16],
  ['Shelach', 'שלח', 3, 13, 1, 15, 41],
  ['Korach', 'קרח', 3, 16, 1, 18, 32],
  ['Chukat', 'חוקת', 3, 19, 1, 22, 1],
  ['Balak', 'בלק', 3, 22, 2, 25, 9],
  ['Pinchas', 'פינחס', 3, 25, 10, 30, 1],
  ['Matot', 'מטות', 3, 30, 2, 32, 42],
  ['Masei', 'מסעי', 3, 33, 1, 36, 13],
  ['Devarim', 'דברים', 4, 1, 1, 3, 22],
  ['Vaetchanan', 'ואתחנן', 4, 3, 23, 7, 11],
  ['Eikev', 'עקב', 4, 7, 12, 11, 25],
  ['Reeh', 'ראה', 4, 11, 26, 16, 17],
  ['Shoftim', 'שופטים', 4, 16, 18, 21, 9],
  ['Ki Teitzei', 'כי תצא', 4, 21, 10, 25, 19],
  ['Ki Tavo', 'כי תבוא', 4, 26, 1, 29, 8],
  ['Nitzavim', 'נצבים', 4, 29, 9, 30, 20],
  ['Vayelech', 'וילך', 4, 31, 1, 31, 30],
  ['Haazinu', 'האזינו', 4, 32, 1, 32, 52],
  ['Vezot Haberakhah', 'וזאת הברכה', 4, 33, 1, 34, 12],
];

export const P_BOOKS = [
  'Bereshit (Genesis)',
  'Shemot (Exodus)',
  'Vayikra (Leviticus)',
  'Bamidbar (Numbers)',
  'Devarim (Deuteronomy)',
];

const P_HOLIDAY: Record<string, string> = {
  ROSH_HASHANA: 'Rosh Hashana · ראש השנה',
  YOM_KIPPUR: 'Yom Kippur · יום כפור',
  SUKKOT: 'Sukkot · סוכות',
  SUKKOT_CHM: 'Sukkot · Chol Hamoed · חול המועד',
  SHMINI_ATZERET: 'Shmini Atzeret · Simchat Torah · שמיני עצרת',
  PESACH: 'Pesach · פסח',
  PESACH_I: 'Pesach · Day 1 · פסח',
  PESACH_VII: 'Pesach · Day 7 · שביעי של פסח',
  PESACH_VIII: 'Pesach · Day 8 · אחרון של פסח',
  PESACH_CHM: 'Pesach · Chol Hamoed · חול המועד',
  SHAVUOT: 'Shavuot · שבועות',
};

function P0(a: number, b: number): number[] {
  const o: number[] = [];
  for (let i = a; i <= b; i++) o.push(i);
  return o;
}

const SV: (number | string)[] = [51, 52, 'SUKKOT_CHM'];
const SH: (number | string)[] = [52, 'YOM_KIPPUR', 'SUKKOT_CHM'];
const SRH: (number | string)[] = ['ROSH_HASHANA', 52, 'SUKKOT', 'SHMINI_ATZERET'];

const SEDRA_SCHEDS: Record<string, (number | string)[]> = {
  A: SV.concat(P0(0, 20), [-21, 23, 24, 'PESACH_CHM', 25, -26, -28, 30, -31], P0(33, 40), [-41], P0(43, 49), [-50]),
  B: SV.concat(P0(0, 20), [-21, 23, 24, 'PESACH_CHM', 25, -26, -28, 30, -31, 33, 'SHAVUOT'], P0(34, 37), [-38, 40, -41], P0(43, 49), [-50]),
  C: SH.concat(P0(0, 20), [-21, 23, 24, 'PESACH_I', 'PESACH_VIII', 25, -26, -28, 30, -31], P0(33, 40), [-41], P0(43, 50)),
  D: SH.concat(P0(0, 20), [-21, 23, 24, 'PESACH', 25, -26, -28], P0(30, 40), [-41], P0(43, 50)),
  E: SH.concat(P0(0, 24), ['PESACH_VII', 25, -26, -28, 30, -31], P0(33, 40), [-41], P0(43, 50)),
  F: SRH.concat(P0(0, 20), [-21, 23, 24, 'PESACH_VII', 25, -26, -28, 30, -31], P0(33, 40), [-41], P0(43, 50)),
  G: SRH.concat(P0(0, 20), [-21, 23, 24, 'PESACH_CHM', 25, -26, -28, 30, -31], P0(33, 40), [-41], P0(43, 49), [-50]),
  H: SV.concat(P0(0, 27), ['PESACH_CHM'], P0(28, 33), ['SHAVUOT'], P0(34, 37), [-38, 40, -41], P0(43, 49), [-50]),
  I: SV.concat(P0(0, 27), ['PESACH_CHM'], P0(28, 40), [-41], P0(43, 49), [-50]),
  J: SV.concat(P0(0, 27), ['PESACH_I', 'PESACH_VIII'], P0(28, 40), [-41], P0(43, 50)),
  K: SV.concat(P0(0, 27), ['PESACH'], P0(28, 50)),
  L: SH.concat(P0(0, 28), ['PESACH_VII'], P0(29, 50)),
  M: SH.concat(P0(0, 28), ['PESACH_CHM'], P0(29, 49), [-50]),
  N: SRH.concat(P0(0, 27), ['PESACH_CHM'], P0(28, 40), [-41], P0(43, 49), [-50]),
  O: SRH.concat(P0(0, 27), ['PESACH_CHM'], P0(28, 33), ['SHAVUOT'], P0(34, 37), [-38, 40, -41], P0(43, 49), [-50]),
};

const SEDRA_KEYS: Record<string, string> = {
  '020': 'A', '0220': 'B', '0221': 'A', '0310': 'B', '0311': 'A',
  '0510': 'C', '0511': 'D', '052': 'E', '070': 'F', '072': 'G',
  '1200': 'H', '1201': 'I', '1220': 'J', '1221': 'K', '1310': 'J',
  '1311': 'K', '150': 'L', '152': 'M', '170': 'N', '1720': 'O', '1721': 'N',
};

function hbIsLeap(y: number): boolean {
  const r = ((y % 19) + 19) % 19;
  return r === 0 || r === 3 || r === 6 || r === 8 || r === 11 || r === 14 || r === 17;
}

function hbRHDay(y: number): { day: number; wd: number } {
  const DAY = 25920;
  const HOUR = 1080;
  const MONTH = 765433;
  const mEl = Math.floor((235 * y - 234) / 19);
  const molad = DAY + 5 * HOUR + 204 + mEl * MONTH;
  const mDay = Math.floor(molad / DAY);
  const parts = molad % DAY;
  const wd = ((mDay % 7) + 7) % 7;
  const leap = hbIsLeap(y);
  const prevLeap = hbIsLeap(y - 1);
  let post = 0;
  if (!leap && wd === 2 && parts >= 9 * HOUR + 204) post = 2;
  else if (prevLeap && wd === 1 && parts >= 15 * HOUR + 589) post = 1;
  else if (parts >= 18 * HOUR) post = 1;
  let rh = mDay + post;
  let rwd = ((rh % 7) + 7) % 7;
  if (rwd === 0 || rwd === 3 || rwd === 5) {
    rh++;
    rwd = (rwd + 1) % 7;
  }
  return { day: rh, wd: rwd };
}

const RH5786 = hbRHDay(5786).day;
const ANCHOR_MS = Date.UTC(2025, 8, 23);

function gregRH(y: number): Date {
  return new Date(ANCHOR_MS + (hbRHDay(y).day - RH5786) * 86400000);
}

function dayStr(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function shabbatReading(date: Date, israel: boolean): ParashaResult {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  let y = d.getUTCFullYear() + 3761;
  if (dayStr(d) < dayStr(gregRH(y))) y--;
  const st = new Date(gregRH(y).getTime() + (israel ? 21 : 22) * 86400000);
  if (dayStr(d) === dayStr(st)) return { type: 'vezot', ids: [53], shabbat: d };
  const sat = new Date(d.getTime() + (((6 - d.getUTCDay()) % 7 + 7) % 7) * 86400000);
  let yy = y;
  if (dayStr(sat) >= dayStr(gregRH(y + 1))) yy = y + 1;
  const info = hbRHDay(yy);
  const info2 = hbRHDay(yy + 1);
  const len = info2.day - info.day;
  const leap = hbIsLeap(yy);
  const tp = leap ? (len === 383 ? 0 : len === 384 ? 1 : 2) : len === 353 ? 0 : len === 354 ? 1 : 2;
  const base = '' + (leap ? 1 : 0) + (info.wd + 1) + tp;
  const schedKey = SEDRA_KEYS[base] || SEDRA_KEYS[base + (israel ? '1' : '0')];
  const sched = SEDRA_SCHEDS[schedKey];
  const rhy = gregRH(yy);
  const anchor = new Date(rhy.getTime() + (((6 - rhy.getUTCDay()) % 7 + 7) % 7) * 86400000);
  let slot = Math.round((sat.getTime() - anchor.getTime()) / 86400000 / 7);
  if (slot < 0) slot = 0;
  if (slot >= sched.length) slot = sched.length - 1;
  const e = sched[slot];
  if (typeof e === 'string') return { type: 'holiday', holiday: P_HOLIDAY[e] || e, shabbat: sat };
  if (e < 0) return { type: 'parasha', ids: [-e, -e + 1], shabbat: sat };
  return { type: 'parasha', ids: [e], shabbat: sat };
}

export function parashaRange(ids: number[]): string {
  const a = PARSHA[ids[0]];
  const b = PARSHA[ids[ids.length - 1]];
  const short = P_BOOKS[a[2]].split(' (')[0];
  return `${short} ${a[3]}:${a[4]}–${b[5]}:${b[6]}`;
}

export const STARTER_PICKS = [
  { label: 'Creation', he: 'בראשית', book: 'Bereshit (Genesis)', ch: 1, why: 'where it all begins' },
  { label: 'Ten Commandments', he: 'עשרת הדברות', book: 'Shemot (Exodus)', ch: 20, why: 'the covenant core' },
  { label: 'Shema', he: 'שמע', book: 'Devarim (Deuteronomy)', ch: 6, why: 'the daily prayer' },
  { label: 'Psalm 23', he: 'מזמור כג', book: 'Tehillim (Psalms)', ch: 23, why: 'comfort in hard times' },
  { label: 'Esther', he: 'אסתר', book: 'Esther', ch: 1, why: 'the Purim story' },
];

export const EXAMPLE_SEARCHES = ['manna', 'ten commandments', '"still waters"', 'משה', 'light'];
