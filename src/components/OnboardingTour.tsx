import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenText,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Highlighter,
  Keyboard,
  Search,
  Sparkles,
  StickyNote,
  Volume2,
  X,
} from 'lucide-react';
import type { AppSettings, HighlightColor, TabView } from '../types';
import type { OfflinePWAState } from '../hooks/useOfflinePWA';
import { PARSHA, P_BOOKS, shabbatReading } from '../data/parasha';
import { transliterateHebrew } from '../data/glossary';

interface OnboardingTourProps {
  open: boolean;
  settings: AppSettings;
  pwa: OfflinePWAState;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onStartPlan: (planId: string) => void;
  onSelectTab: (tab: TabView) => void;
  onOpenOffline: () => void;
}

const SAMPLE_HE = 'בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃';
const SAMPLE_EN = 'In the beginning of God’s creating the heavens and the earth—';
const SAMPLE_RASHI =
  'Rabbi Isaac said: The Torah should have begun with “This month shall be to you,” which is the first commandment Israel was given.';

const DEMO_HIGHLIGHT_SWATCHES: {
  id: HighlightColor;
  label: string;
  dot: string;
  bg: string;
}[] = [
  {
    id: 'gold',
    label: 'Gold',
    dot: 'bg-[#D4AD63]',
    bg: 'bg-[#FEF6DC] dark:bg-[#3A2E14]',
  },
  {
    id: 'sage',
    label: 'Sage',
    dot: 'bg-[#5B9A77]',
    bg: 'bg-[#E7F4EC] dark:bg-[#193023]',
  },
  {
    id: 'sky',
    label: 'Sky',
    dot: 'bg-[#5E97C9]',
    bg: 'bg-[#E6F1FA] dark:bg-[#17283A]',
  },
  {
    id: 'rose',
    label: 'Rose',
    dot: 'bg-[#CC7489]',
    bg: 'bg-[#FCEBEF] dark:bg-[#371C23]',
  },
];

export function OnboardingTour({
  open,
  settings,
  pwa,
  onUpdateSettings,
  onClose,
  onOpenChapter,
  onStartPlan,
  onSelectTab,
  onOpenOffline,
}: OnboardingTourProps) {
  const [step, setStep] = useState(0);
  const [demoGlossaryOpen, setDemoGlossaryOpen] = useState(false);
  const [demoBookmarked, setDemoBookmarked] = useState(false);
  const [demoHighlight, setDemoHighlight] = useState<HighlightColor | null>('gold');

  if (!open) return null;

  const totalSteps = 6;

  const finishTour = () => {
    onUpdateSettings({ onboarded: true });
    setStep(0);
    onClose();
  };

  const handleLaunchParasha = () => {
    try {
      const r = shabbatReading(new Date(), settings.israelSchedule);
      if (r.type === 'parasha' || r.type === 'vezot') {
        const first = PARSHA[r.ids[0]];
        onUpdateSettings({ onboarded: true });
        setStep(0);
        onClose();
        onOpenChapter(P_BOOKS[first[2]], first[3], first[4]);
        return;
      }
    } catch {
      // fallback to Genesis 1
    }
    onUpdateSettings({ onboarded: true });
    setStep(0);
    onClose();
    onOpenChapter('Bereshit (Genesis)', 1, 1);
  };

  const handleLaunchPlan = () => {
    onUpdateSettings({ onboarded: true });
    setStep(0);
    onClose();
    onStartPlan('first-steps');
    onOpenChapter('Bereshit (Genesis)', 1, 1);
  };

  const activeSwatch = DEMO_HIGHLIGHT_SWATCHES.find((s) => s.id === demoHighlight);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Pocket Tanach tutorial"
    >
      <div className="animate-sheet-up flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#E6E1D6] bg-[#FAF8F3] shadow-2xl sm:max-w-xl sm:rounded-3xl dark:border-[#332E24] dark:bg-[#14120E]">
        {/* Mobile grab handle */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-[#D8D1C3] sm:hidden dark:bg-[#3E382C]" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E1D6] px-5 py-3.5 dark:border-[#332E24]">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
            <span className="tabular-nums text-xs font-semibold text-[#645D52] dark:text-[#A99F8C]">
              Interactive Tutorial · Step {step + 1} of {totalSteps}
            </span>
          </div>
          <button
            type="button"
            onClick={finishTour}
            className="flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-xs font-medium text-[#645D52] transition-transform hover:bg-[#EFEAE0] hover:text-[#1C1915] active:scale-95 dark:text-[#A99F8C] dark:hover:bg-[#252017] dark:hover:text-[#EFE9DC]"
          >
            <span>Skip</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="h-1 w-full bg-[#ECE6DA] dark:bg-[#2C271E]">
          <div
            className="h-full bg-[#7A5622] transition-all duration-300 dark:bg-[#D4AD63]"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
          />
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Welcome to Pocket Tanach{' '}
                  <span
                    lang="he"
                    className="font-hebrew font-normal text-[#7A5622] dark:text-[#D4AD63]"
                  >
                    · ברוכים הבאים
                  </span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#464037] dark:text-[#CFC6B4]">
                  All 39 books of the Torah, Prophets, and Writings in English &amp; Hebrew —
                  built for effortless study on phone or desktop. Choose your starting style:
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ simpleMode: true, rashi: false, easyRead: true })
                  }
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                    settings.simpleMode
                      ? 'border-[#7A5622] bg-[#7A5622]/8 ring-2 ring-[#7A5622]/20 dark:border-[#D4AD63] dark:bg-[#D4AD63]/12 dark:ring-[#D4AD63]/20'
                      : 'border-[#E6E1D6] bg-white hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      New to Tanach
                    </span>
                    {settings.simpleMode && (
                      <Check className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Larger text, easy-read clauses, and hides commentary so you can focus on the
                    flow of the story.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ simpleMode: false, rashi: true, easyRead: false })
                  }
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                    !settings.simpleMode
                      ? 'border-[#7A5622] bg-[#7A5622]/8 ring-2 ring-[#7A5622]/20 dark:border-[#D4AD63] dark:bg-[#D4AD63]/12 dark:ring-[#D4AD63]/20'
                      : 'border-[#E6E1D6] bg-white hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      Full Study Mode
                    </span>
                    {!settings.simpleMode && (
                      <Check className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Includes Rashi&apos;s commentary in English &amp; Hebrew plus clickable
                    cross-references.
                  </p>
                </button>
              </div>

              <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                You can adjust these anytime under <span className="font-semibold">Display</span>.
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Try Reading Controls Live
                </h2>
                <p className="mt-1 text-sm text-[#464037] dark:text-[#CFC6B4]">
                  Tap the toggles below to customize how Hebrew, pronunciation, and Rashi appear:
                </p>
              </div>

              {/* Interactive Controls */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ translit: !settings.translit })}
                  className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold transition-all active:scale-95 ${
                    settings.translit
                      ? 'border-[#7A5622] bg-[#7A5622] text-white dark:border-[#D4AD63] dark:bg-[#D4AD63] dark:text-[#19140A]'
                      : 'border-[#E6E1D6] bg-white text-[#1C1915] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                  }`}
                >
                  ABC עברי Pronunciation {settings.translit ? '· On' : ''}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ rashi: !settings.rashi, simpleMode: false })
                  }
                  className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold transition-all active:scale-95 ${
                    settings.rashi && !settings.simpleMode
                      ? 'border-[#7A5622] bg-[#7A5622] text-white dark:border-[#D4AD63] dark:bg-[#D4AD63] dark:text-[#19140A]'
                      : 'border-[#E6E1D6] bg-white text-[#1C1915] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                  }`}
                >
                  Rashi רש״י {settings.rashi && !settings.simpleMode ? '· On' : ''}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      theme: settings.theme === 'dark' ? 'light' : 'dark',
                    })
                  }
                  className="min-h-[44px] rounded-xl border border-[#E6E1D6] bg-white px-3.5 text-xs font-semibold text-[#1C1915] transition-transform active:scale-95 dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC]"
                >
                  {settings.theme === 'dark' ? 'Switch to Parchment' : 'Try Night Mode'}
                </button>
              </div>

              {/* Live Preview Card */}
              <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                <div className="mb-2 flex items-center gap-2 text-xs text-[#645D52] dark:text-[#A99F8C]">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#7A5622] px-1.5 text-[11px] font-bold text-white dark:bg-[#D4AD63] dark:text-[#19140A]">
                    1
                  </span>
                  <span className="font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                    Bereshit 1:1
                  </span>
                  <span>·</span>
                  <span>Torah</span>
                </div>

                <p className="font-reader-serif text-base leading-relaxed text-[#1C1915] dark:text-[#EFE9DC]">
                  {SAMPLE_EN}
                </p>

                <p
                  lang="he"
                  dir="rtl"
                  className="font-hebrew mt-2 border-t border-dashed border-[#E6E1D6] pt-2 text-right text-xl text-[#1C1915] dark:border-[#332E24] dark:text-[#F5EFE2]"
                >
                  {SAMPLE_HE}
                </p>

                {settings.translit && (
                  <p className="mt-1 text-xs text-[#645D52] italic dark:text-[#A99F8C]">
                    {transliterateHebrew(SAMPLE_HE)}
                  </p>
                )}

                {settings.rashi && !settings.simpleMode && (
                  <div className="mt-3 rounded-xl border border-[#ECE6DA] bg-[#F7F4EC] p-3 text-xs leading-relaxed text-[#464037] dark:border-[#2E2920] dark:bg-[#17140F] dark:text-[#CFC6B4]">
                    <span className="font-semibold">Rashi: </span>
                    {SAMPLE_RASHI}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Highlights, Notes &amp; Glossary
                </h2>
                <p className="mt-1 text-sm text-[#464037] dark:text-[#CFC6B4]">
                  Try out the interactive study tools built into every verse card:
                </p>
              </div>

              <div className="space-y-3">
                {/* Interactive Color Highlight Demo */}
                <div
                  className={`rounded-2xl border border-[#E6E1D6] p-4 transition-colors dark:border-[#332E24] ${
                    activeSwatch ? activeSwatch.bg : 'bg-white dark:bg-[#1D1A14]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                      <Highlighter className="h-3.5 w-3.5" />
                      <span>1. Long-press any verse or tap Highlight</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {DEMO_HIGHLIGHT_SWATCHES.map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() =>
                            setDemoHighlight((prev) => (prev === sw.id ? null : sw.id))
                          }
                          aria-label={`Highlight ${sw.label}`}
                          className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform active:scale-90 ${
                            demoHighlight === sw.id
                              ? 'border-[#1C1915] ring-2 ring-[#7A5622]/30 dark:border-[#EFE9DC]'
                              : 'border-black/15'
                          } ${sw.dot}`}
                        >
                          {demoHighlight === sw.id && (
                            <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="font-reader-serif mt-2 text-sm text-[#1C1915] dark:text-[#EFE9DC]">
                    &ldquo;Be strong and of good courage; do not be afraid.&rdquo; — Yehoshua 1:9
                  </p>
                </div>

                {/* Interactive Glossary Demo */}
                <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                  <p className="text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                    2. Tap dotted words for instant definitions
                  </p>
                  <p className="font-reader-serif mt-1.5 text-sm text-[#1C1915] dark:text-[#EFE9DC]">
                    Try tapping{' '}
                    <button
                      type="button"
                      onClick={() => setDemoGlossaryOpen((x) => !x)}
                      className="gloss-term font-semibold text-[#7A5622] dark:text-[#D4AD63]"
                    >
                      covenant
                    </button>{' '}
                    to open the biblical glossary.
                  </p>
                  {demoGlossaryOpen && (
                    <div className="mt-2.5 rounded-xl border border-[#ECE6DA] bg-[#F7F4EC] p-3 text-xs text-[#2C2822] dark:border-[#2E2920] dark:bg-[#17140F] dark:text-[#DFD8C8]">
                      <span className="font-semibold">Covenant:</span> A solemn promise binding
                      God and people, especially God&apos;s promises to Israel.
                    </div>
                  )}
                </div>

                {/* Bookmarks & Private Notes */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        3. Bookmark verses
                      </span>
                      <button
                        type="button"
                        onClick={() => setDemoBookmarked((x) => !x)}
                        className={`flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl transition-colors ${
                          demoBookmarked
                            ? 'bg-[#7A5622] text-white dark:bg-[#D4AD63] dark:text-[#19140A]'
                            : 'bg-[#F2EDE2] text-[#645D52] dark:bg-[#27231B] dark:text-[#A99F8C]'
                        }`}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={demoBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs text-[#645D52] dark:text-[#A99F8C]">
                      Save favorite verses and export or import backups anytime.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                    <div className="flex items-center gap-2">
                      <StickyNote className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                      <span className="text-xs font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        4. Private verse notes
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#645D52] dark:text-[#A99F8C]">
                      Jot reflections on any verse — view and search all notes under Saved.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Quick Jump, Search &amp; Audio
                </h2>
                <p className="mt-1 text-sm text-[#464037] dark:text-[#CFC6B4]">
                  Move through all 23,204 verses in seconds on keyboard or touch:
                </p>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      <Keyboard className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                      <span>Quick Jump in the Reader</span>
                    </span>
                    <kbd className="font-mono text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                      ⌘K / Ctrl+K
                    </kbd>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Press <span className="font-semibold">Cmd+K</span> (or tap{' '}
                    <span className="font-semibold">Quick jump</span>) and type a reference like{' '}
                    <span className="font-mono">Gen 1</span>,{' '}
                    <span className="font-mono">Ps 23</span>,{' '}
                    <span className="font-mono">Deut 6:4</span>, or{' '}
                    <span lang="he" className="font-hebrew">
                      בראשית 1
                    </span>{' '}
                    to leap directly there.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                    <Search className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                    <span>Full-Text Search &amp; Section Filters</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Search any English word, Hebrew phrase, or quoted sentence across all 39
                    books, and narrow results by Torah, Nevi&apos;im, or Ketuvim.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                    <Volume2 className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]" />
                    <span>Listen Aloud &amp; Swipe Chapters</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Listen to chapters in English, Hebrew, or both, and swipe left/right (or use
                    arrow keys) to turn chapters.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Four Tabs &amp; Offline Access
                </h2>
                <p className="mt-1 text-sm text-[#464037] dark:text-[#CFC6B4]">
                  Everything lives in the bottom navigation bar on mobile, and works even without
                  Wi-Fi:
                </p>
              </div>

              <div className="divide-y divide-[#F0ECE2] rounded-2xl border border-[#E6E1D6] bg-white px-4 dark:divide-[#2B261D] dark:border-[#332E24] dark:bg-[#1D1A14]">
                <div className="flex items-start gap-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                    <Search className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      Search · חיפוש
                    </p>
                    <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                      Weekly Parasha, Daily Insight, Recent Reads, Search History, and instant
                      search.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                    <BookOpenText className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      Read · קריאה
                    </p>
                    <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                      All 39 books, touch chapter grid, Quick Jump, audio reading, and highlights.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                    <Bookmark className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      Saved · סימניות
                    </p>
                    <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                      Your bookmarked verses, private study notes, and backup export/import.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      Progress · מעקב
                    </p>
                    <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                      Guided reading plans (7-day First Steps, 30-day Psalms) and daily streaks.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Offline Save CTA inside Tutorial */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7A5622]/25 bg-[#F4EFE4] p-4 dark:border-[#D4AD63]/30 dark:bg-[#211C15]">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                    Save Pocket Tanach Offline
                  </p>
                  <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                    {pwa.isFullyCached
                      ? 'All 39 books are saved on your device for offline reading.'
                      : 'Cache all 39 books & install to your home screen for travel or Shabbat prep.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    finishTour();
                    onOpenOffline();
                  }}
                  className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#7A5622] px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-transform hover:bg-[#644519] active:scale-95 dark:bg-[#D4AD63] dark:text-[#19140A]"
                >
                  {pwa.isFullyCached ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Offline Ready</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>Save Offline</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  You&apos;re Ready! Where to first?
                </h2>
                <p className="mt-1 text-sm text-[#464037] dark:text-[#CFC6B4]">
                  Pick a starting path below — you can reopen this tutorial anytime from the top
                  bar.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleLaunchParasha}
                  className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl bg-[#7A5622] px-4 py-3 text-left text-white transition-colors hover:bg-[#644519] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold">Read This Week&apos;s Parasha</p>
                      <p className="text-xs opacity-85">
                        Jump straight to this Shabbat&apos;s Torah reading
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={handleLaunchPlan}
                  className="flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border border-[#E6E1D6] bg-white px-4 py-3 text-left transition-colors hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:hover:border-[#D4AD63]"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 shrink-0 text-[#7A5622] dark:text-[#D4AD63]" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        Start 7-Day &ldquo;First Steps&rdquo; Plan
                      </p>
                      <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                        Begin with Creation (Bereshit 1) and famous chapters
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#A99F8C]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    finishTour();
                    onSelectTab('search');
                  }}
                  className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-[#E6E1D6] bg-white px-4 py-3 text-left transition-colors hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:hover:border-[#D4AD63]"
                >
                  <div className="flex items-center gap-3">
                    <Search className="h-5 w-5 shrink-0 text-[#645D52] dark:text-[#A99F8C]" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        Explore Home &amp; Search
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#A99F8C]" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Step Controls */}
        <div className="pb-safe flex items-center justify-between gap-3 border-t border-[#E6E1D6] bg-white px-5 py-3.5 dark:border-[#332E24] dark:bg-[#1D1A14]">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E6E1D6] px-4 text-sm font-medium text-[#1C1915] transition-transform hover:border-[#7A5622] active:scale-95 disabled:opacity-35 dark:border-[#332E24] dark:text-[#EFE9DC]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Tutorial steps">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === step}
                aria-label={`Go to step ${i + 1}`}
                onClick={() => setStep(i)}
                className={`h-2 rounded-full transition-all ${
                  i === step
                    ? 'w-5 bg-[#7A5622] dark:bg-[#D4AD63]'
                    : 'w-2 bg-[#D8D1C3] hover:bg-[#B8AE9B] dark:bg-[#3A3429] dark:hover:bg-[#574F40]'
                }`}
              />
            ))}
          </div>

          {step < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7A5622] px-5 text-sm font-semibold text-white transition-transform hover:bg-[#644519] active:scale-95 dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishTour}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7A5622] px-5 text-sm font-semibold text-white transition-transform hover:bg-[#644519] active:scale-95 dark:bg-[#D4AD63] dark:text-[#19140A]"
            >
              <span>Done</span>
              <Check className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
