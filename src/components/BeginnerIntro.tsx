import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppSettings } from '../types';

interface BeginnerIntroProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onOpenTour: () => void;
  onShowToast?: (msg: string) => void;
}

const TANACH_PARTS = [
  {
    letter: 'T',
    name: 'Torah',
    he: 'תורה',
    meta: '5 books · Law & Origins',
    desc: 'Creation, the Patriarchs, Exodus, and Mount Sinai.',
    startBook: 'Bereshit (Genesis)',
    startLabel: 'Genesis 1',
  },
  {
    letter: 'N',
    name: "Nevi'im",
    he: 'נביאים',
    meta: '21 books · Prophets',
    desc: 'Joshua, Kings, Isaiah, Jeremiah, and visions of justice.',
    startBook: 'Yehoshua (Joshua)',
    startLabel: 'Joshua 1',
  },
  {
    letter: 'K',
    name: 'Ketuvim',
    he: 'כתובים',
    meta: '13 books · Writings',
    desc: 'Psalms, Proverbs, Ruth, Esther, and timeless wisdom.',
    startBook: 'Tehillim (Psalms)',
    startLabel: 'Psalms 1',
  },
] as const;

export function BeginnerIntro({
  settings,
  onUpdateSettings,
  onOpenChapter,
  onOpenTour,
  onShowToast,
}: BeginnerIntroProps) {
  const isBeginnerMode =
    settings.simpleMode && settings.easyRead && settings.translit;

  const handleToggleBeginnerMode = () => {
    if (isBeginnerMode) {
      onUpdateSettings({
        simpleMode: false,
        rashi: true,
        easyRead: false,
        translit: false,
        cantillation: true,
      });
      onShowToast?.('Switched to Full Study Mode');
    } else {
      onUpdateSettings({
        simpleMode: true,
        rashi: false,
        easyRead: true,
        translit: true,
        cantillation: false,
      });
      onShowToast?.('Beginner Mode on · Easy read & pronunciation');
    }
  };

  return (
    <section
      aria-label="Beginner introduction to Pocket Tanach"
      className="rounded-2xl border border-[#DFD8CA] bg-[#F7F3EA] p-5 sm:p-6 dark:border-[#332E24] dark:bg-[#1B1711]"
    >
      {/* Top kicker + dismiss */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
            New to the Tanach? Start here
            <span aria-hidden="true"> · </span>
            <span lang="he" className="font-hebrew font-normal">
              ברוכים הבאים
            </span>
          </p>
          <h1
            className="font-display text-2xl font-semibold tracking-tight text-[#1C1915] sm:text-3xl dark:text-[#EFE9DC]"
            style={{ textWrap: 'balance' }}
          >
            Study the Torah, one clear verse at a time.
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onUpdateSettings({ introDismissed: true })}
          aria-label="Hide beginner introduction"
          title="Hide intro"
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl px-2 text-xs font-medium text-[#645D52] transition-colors hover:bg-black/5 hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:bg-white/5 dark:hover:text-[#EFE9DC]"
        >
          <span className="hidden sm:inline">Hide</span>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#464037] dark:text-[#CFC6B4]">
        <strong className="font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
          TaNaCh
        </strong>{' '}
        is a Hebrew acronym for the three sections of Scripture — all 39 books in
        side-by-side English and Hebrew. Tap any{' '}
        <span className="gloss-term font-medium text-[#1C1915] dark:text-[#EFE9DC]">
          dotted word
        </span>{' '}
        for an instant definition, listen aloud, or turn on phonetic pronunciation.
      </p>

      {/* Interactive 3-Part Map of the Tanach */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {TANACH_PARTS.map((part) => (
          <button
            key={part.name}
            type="button"
            onClick={() => onOpenChapter(part.startBook, 1)}
            className="group flex flex-col justify-between rounded-xl border border-[#E6E1D6] bg-white p-3.5 text-left transition-all hover:border-[#7A5622] active:scale-[0.99] dark:border-[#332E24] dark:bg-[#14120E] dark:hover:border-[#D4AD63]"
          >
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-base font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  <span className="text-[#7A5622] dark:text-[#D4AD63]">
                    {part.letter}
                  </span>
                  {part.name.slice(1)}
                </span>
                <span
                  lang="he"
                  className="font-hebrew text-sm text-[#645D52] dark:text-[#A99F8C]"
                >
                  {part.he}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[#645D52] dark:text-[#A99F8C]">
                {part.meta}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#464037] dark:text-[#CFC6B4]">
                {part.desc}
              </p>
            </div>
            <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#7A5622] group-hover:underline group-hover:underline-offset-4 dark:text-[#D4AD63]">
              <span>Open {part.startLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {/* Action Row */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onOpenChapter('Bereshit (Genesis)', 1)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7A5622] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-all hover:bg-[#644519] active:scale-[0.98] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Start at Genesis 1</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleToggleBeginnerMode}
          aria-pressed={isBeginnerMode}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.98] sm:text-sm ${
            isBeginnerMode
              ? 'border-[#2F6F4E] bg-[#2F6F4E] text-white dark:border-[#3E8E65] dark:bg-[#3E8E65]'
              : 'border-[#DFD8CA] bg-white text-[#1C1915] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC] dark:hover:border-[#D4AD63]'
          }`}
        >
          {isBeginnerMode ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles
              className="h-4 w-4 shrink-0 text-[#7A5622] dark:text-[#D4AD63]"
              aria-hidden="true"
            />
          )}
          <span>
            {isBeginnerMode ? 'Beginner Mode: On' : 'Enable Beginner Mode'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenTour}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFD8CA] bg-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#464037] transition-all hover:border-[#7A5622] hover:text-[#1C1915] active:scale-[0.98] sm:text-sm dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#CFC6B4] dark:hover:border-[#D4AD63] dark:hover:text-[#EFE9DC]"
        >
          <Compass
            className="h-4 w-4 shrink-0 text-[#7A5622] dark:text-[#D4AD63]"
            aria-hidden="true"
          />
          <span>1-Min Tutorial</span>
        </button>
      </div>
    </section>
  );
}
