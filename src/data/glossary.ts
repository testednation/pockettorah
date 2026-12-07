import type { BookMeta, SectionId } from '../types';

export const NIQQUD_REGEX = /[\u0591-\u05C7]/g;
export const CANTILLATION_REGEX = /[\u0591-\u05AF\u05BD]/g;
export const HEBREW_CHAR_REGEX = /[\u0590-\u05FF]/;

export function stripNiqqud(s: string | undefined | null): string {
  return (s || '').replace(NIQQUD_REGEX, '');
}

export function stripCantillation(s: string | undefined | null): string {
  return (s || '').replace(CANTILLATION_REGEX, '');
}

export function normalizeSearchText(s: string | undefined | null): string {
  return stripNiqqud((s || '').replace(/[\u05BE\u05C0\u05C3|]/g, ' '))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const GROUP_NAME: Record<SectionId, string> = {
  torah: 'Torah',
  neviim: "Nevi'im",
  ketuvim: 'Ketuvim',
};

export const GROUP_HEBREW: Record<SectionId, string> = {
  torah: 'תורה',
  neviim: 'נביאים',
  ketuvim: 'כתובים',
};

export function normName(s: string): string {
  return String(s || '')
    .replace(' I (', ' 1 (')
    .replace(' II (', ' 2 (')
    .replace('(I ', '(1 ')
    .replace('(II ', '(2 ')
    .replace(' I)', ' 1)')
    .replace(' II)', ' 2)');
}

export function normBookmarkKey(k: string): string {
  const m = /^[\s\S]*\|\d+:\d+$/.exec(k || '');
  if (!m) return normName(k);
  const i = k.lastIndexOf('|');
  return normName(k.slice(0, i)) + k.slice(i);
}

export function shortOf(b: Pick<BookMeta, 'short' | 'name'>): string {
  return b.short || b.name;
}

export function findBook(books: BookMeta[], name?: string | null): BookMeta | undefined {
  if (!name) return undefined;
  const normalized = normName(name);
  const low = normalized.toLowerCase().trim();
  const short = low.split(' (')[0];
  const nqName = stripNiqqud(name.trim());
  return (
    books.find((b) => b.name === normalized) ||
    books.find((b) => b.name.toLowerCase() === low) ||
    books.find((b) => b.hebrew.trim() === name.trim()) ||
    books.find((b) => stripNiqqud(b.hebrew.trim()) === nqName) ||
    books.find((b) => b.short.toLowerCase() === short) ||
    books.find((b) => b.alias.toLowerCase() === short) ||
    books.find((b) => b.name.toLowerCase().startsWith(low + ' ')) ||
    books.find((b) => b.name.toLowerCase().startsWith(low + ' ('))
  );
}

const HEB_TR: Record<string, string> = {
  '\u05D0': "'",
  '\u05D1': 'v',
  '\u05D2': 'g',
  '\u05D3': 'd',
  '\u05D4': 'h',
  '\u05D5': 'v',
  '\u05D6': 'z',
  '\u05D7': 'ch',
  '\u05D8': 't',
  '\u05D9': 'y',
  '\u05DA': 'kh',
  '\u05DB': 'k',
  '\u05DC': 'l',
  '\u05DD': 'm',
  '\u05DE': 'm',
  '\u05DF': 'n',
  '\u05E0': 'n',
  '\u05E1': 's',
  '\u05E2': "'",
  '\u05E3': 'f',
  '\u05E4': 'p',
  '\u05E5': 'tz',
  '\u05E6': 'tz',
  '\u05E7': 'k',
  '\u05E8': 'r',
  '\u05E9': 'sh',
  '\u05EA': 't',
  '\u05F0': '',
};

export function transliterateHebrew(he: string): string {
  return stripNiqqud(String(he || '').replace(/\u05BE|\u05C0|[\u05F3\u05F4]/g, ' '))
    .split('')
    .map((c) => (HEB_TR[c] !== undefined ? HEB_TR[c] : /\s/.test(c) ? ' ' : c))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitEasyClauses(text: string): string[] {
  return String(text || '')
    .split(/(?<=[:;])\s+|\s+\u2014\s+|\s+\u2013\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const GLOSSARY: Record<string, string> = {
  aaron: "Moses' brother and spokesman, he became Israel's first high priest.",
  abel: "Adam and Eve's son, a shepherd killed by his brother Cain.",
  abraham: 'The first patriarch, who left his homeland for Canaan and became the ancestor of Israel.',
  adam: 'The first human in Genesis, created by God and placed in the Garden of Eden.',
  altar: 'A raised place where people offered sacrifices to God.',
  amen: 'A word meaning "so be it," said to affirm a prayer or blessing.',
  angel: 'A messenger or servant of God in the Bible.',
  'ark of the covenant': "A sacred chest that held the tablets of the covenant and stood in Israel's sanctuary.",
  atonement: 'The act of making peace for wrongdoing and restoring a right relationship with God.',
  babel: 'Babylon: the tower city of confused languages.',
  balaam: 'A foreign diviner hired to curse Israel who blessed them instead.',
  beersheba: 'A southern town; Abraham and Isaac both dug wells there.',
  behemoth: 'A mighty beast symbolizing untamable strength (Job 40).',
  bethlehem: "The town of David's family in Judah.",
  blessing: 'Words that praise God or ask for favor, spoken over people, food, or events.',
  'burnt offering': 'An animal sacrifice burned on an altar as an offering to God.',
  canaan: "The ancient land promised to Abraham's descendants and later settled by Israel.",
  canaanite: "A member of the peoples who lived in Canaan before and during Israel's settlement.",
  cherub: "A heavenly being pictured as a guardian of sacred places, including the Ark's cover.",
  cherubim: "Heavenly beings described as guardians and attendants of God's presence.",
  circumcision: "The removal of a boy's foreskin, given to Abraham as a sign of the covenant.",
  concubine: 'A secondary wife with legal protections.',
  covenant: "A solemn promise binding God and people, especially God's promises to Israel.",
  creation: 'The act by which God made the heavens, earth, and all living things.',
  cubit: 'A length measure, elbow to fingertip, about 18 inches.',
  'day of atonement': 'The holiest fast day in the Jewish calendar, devoted to repentance and forgiveness.',
  eden: 'The garden where Adam and Eve lived before leaving it after disobeying God.',
  elijah: 'A prophet who challenged the worship of Baal and was taken up to heaven in a whirlwind.',
  elisha: 'A prophet and student of Elijah who carried on his work with signs and healings.',
  ephah: 'A dry measure of grain, about a bushel.',
  ephod: 'A special priestly garment, also used as a sacred object for seeking guidance.',
  esther: 'A Jewish queen of Persia who risked her life to save her people from a royal decree.',
  exodus: "The Israelites' escape from slavery in Egypt, led by Moses.",
  ezekiel: 'A prophet among the exiles in Babylon, known for visions and promises of renewal.',
  fast: "Going without food, often in the Bible to show grief or seek God's help.",
  firmament: 'An old Bible word for the sky God made to separate the waters.',
  firstborn: 'The eldest son, with special rights and duties.',
  flock: 'Sheep or goats; in the Bible often an image of a people and its shepherd.',
  gabriel: 'An angel who explains visions in the Book of Daniel.',
  galilee: 'A northern region of Israel around its lake, home to many towns.',
  gentile: 'A person or nation outside Israel; the Bible often uses it for other peoples.',
  gibeon: 'A town whose people made a treaty with Joshua after Israel entered Canaan.',
  gilead: 'A hilly region east of the Jordan, known for its balm and its tribes.',
  gilgal: 'The camp near Jericho where Israel stayed after crossing the Jordan.',
  glean: 'To gather leftover grain, a right of the poor.',
  goliath: 'A Philistine warrior whom the young David defeated with sling and stone.',
  hallelujah: '"Praise God!" sung throughout Psalms.',
  haman: 'A royal official in Esther who planned to destroy the Jews of Persia.',
  'high priest': "Israel's chief priest, who entered the innermost sanctuary on the Day of Atonement.",
  isaac: "Abraham and Sarah's son, through whom the covenant promise continued.",
  isaiah: 'A prophet of Judah whose book calls for justice and hope and coming peace.',
  ishmael: "Abraham's son by Hagar, ancestor of a people described in Genesis.",
  israel: 'The name given to Jacob, later used for his descendants and their land.',
  jacob: "Isaac's son, later named Israel, father of the twelve tribal ancestors.",
  jericho: 'A city near the Jordan whose walls fell after Israel marched around it.',
  jerusalem: 'The ancient city David chose as his capital, home of the Temple.',
  jubilee: 'A year after seven cycles of seven years, set for release, return, and land rest.',
  'jubilee year': 'Every fiftieth year, debts and landholding reset and liberty proclaimed.',
  judah: "Jacob's son, ancestor of the tribe and kingdom of Judah.",
  judge: 'A leader raised to rescue Israel before the time of the kings.',
  kohen: "A priest descended from Aaron who served in Israel's sanctuary.",
  'kohen gadol': 'The high priest, the chief priestly figure in ancient Israel.',
  levi: "Jacob's son whose descendants served Israel's sanctuary.",
  leviathan: 'A great sea creature symbolizing chaos God subdues.',
  levite: 'A tribe of Levi member assigned duties serving the sanctuary and priests.',
  manna: 'The food God provided for Israel on the wilderness journey.',
  menorah: 'The seven-branched lampstand of the sanctuary.',
  midian: "A region and people tied to Moses' years away from Egypt.",
  miriam: "Moses and Aaron's sister, a prophetess who led the women in song at the sea.",
  molech: 'A deity named in warnings against child sacrifice.',
  moriah: "The land in the Abraham and Isaac story, tied to Jerusalem's Temple mount.",
  moses: 'The prophet who led Israel out of Egypt and received the Torah at Sinai.',
  nazirite: 'One vowed to special dedication to God: no wine, hair left uncut.',
  nephilim: 'Mysterious giants mentioned before the Flood.',
  noah: 'The righteous man who built an ark and survived the flood with his family.',
  omer: 'A grain measure; also the days counted between Passover and Shavuot.',
  passover: "A festival recalling Israel's escape from slavery in Egypt.",
  pharaoh: "The title of Egypt's kings, including the ruler in the Exodus story.",
  priest: 'One set apart to lead sacrifices and sacred duties.',
  prophet: "One who speaks God's message, warning people or calling for justice.",
  psalm: 'A sacred song; 150 make up the Book of Psalms.',
  purim: "A festival recalling the rescue of Persia's Jews in Esther.",
  redeemer: 'A relative who rescues family land or freedom.',
  sabbath: "The seventh day, set apart for rest, recalling God's rest after creation.",
  sacrifice: 'An animal, grain, or gift offered to God at an altar or sanctuary.',
  samuel: "A prophet who anointed Israel's first kings, Saul and David.",
  sanctuary: "A holy place for worship; Israel's wilderness sanctuary was the Tabernacle.",
  sarah: "Abraham's wife and Isaac's mother.",
  satyr: 'A wild goat-demon haunting ruins in prophetic imagery.',
  shekel: 'An ancient weight and unit of money.',
  shema: 'The declaration beginning "Hear, O Israel," affirming that God is one.',
  sheol: 'The shadowy underworld where the dead rest.',
  shofar: "A ram's-horn trumpet sounded in worship and on great occasions.",
  showbread: "Twelve loaves set before God in the sanctuary for Israel's tribes.",
  sinai: 'The mountain where Moses received the covenant and commandments.',
  sojourn: 'To live temporarily as a stranger in a land.',
  tabernacle: 'The portable sanctuary where Israel worshiped in the wilderness.',
  temple: 'The Jerusalem sanctuary where priests offered sacrifices.',
  'ten commandments': 'The core covenant commands given to Moses at Sinai.',
  torah: 'Hebrew for instruction; especially the Five Books of Moses.',
  tribe: "A family group from one of Jacob's twelve sons.",
  urim: "Sacred lots with the high priest's breastpiece for seeking guidance.",
  wilderness: 'The dry land where Israel traveled after leaving Egypt.',
  zion: 'Jerusalem, especially the Temple Mount.',
};

const GLOSSARY_KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
export const GLOSSARY_REGEX = new RegExp(
  `\\b(${GLOSSARY_KEYS.map(escapeRegex).join('|')})\\b`,
  'gi'
);
