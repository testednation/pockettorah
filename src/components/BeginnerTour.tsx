import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppSettings, TabView } from '../types';

interface BeginnerTourProps {
  open: boolean;
  currentView: TabView;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSelectTab: (tab: TabView) => void;
  onOpenChapter: (bookName: string, ch: number, vs?: number) => void;
  onStartPlan: (planId: string) => void;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

interface TourStep {
  id: string;
  view: TabView;
  selector: string;
  kicker: string;
  title: string;
  body: string;
  tip?: string;
  openGenesis?: boolean;
  showLiveControls?: boolean;
  showFinishPlanCta?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'search',
    view: 'search',
    selector: '[data-tour="search-bar"]',
    kicker: 'Home & Search',
    title: 'Search any word or Hebrew phrase',
    body: 'Type an English word like "manna", a phrase in quotes, or Hebrew with or without vowels. You can narrow results to Torah, Nevi’im, or Ketuvim.',
    tip: 'Shortcut: press / anytime on the home screen to jump straight into search.',
  },
  {
    id: 'parasha',
    view: 'search',
    selector: '[data-tour="parasha-card"]',
    kicker: 'Weekly Cycle',
    title: 'Follow this week’s Torah portion',
    body: 'Each week, communities around the world read the same section of the Torah (the Parasha). Tap Read portion to open this Shabbat’s exact starting verse.',
    tip: 'You can switch between Israel and Diaspora calendars right on this card.',
  },
  {
    id: 'insight',
    view: 'search',
    selector: '[data-tour="daily-insight"]',
    kicker: 'Daily Inspiration',
    title: 'Start small with a Daily Insight',
    body: 'New to the Tanach? Begin with one inspiring verse a day, or pick a famous beginner chapter under Good places to start.',
  },
  {
    id: 'reader-nav',
    view: 'read',
    selector: '[data-tour="reader-nav"]',
    kicker: 'The Reader',
    title: 'Switch books, chapters & listen aloud',
    body: 'Jump to any of the 39 books, browse the visual chapter grid, listen to chapters read aloud in English or Hebrew, or mark chapters as read.',
    tip: 'Press Cmd+K (Ctrl+K) and type "Gen 1" or "Ps 23" to jump anywhere instantly.',
    openGenesis: true,
  },
  {
    id: 'first-verse',
    view: 'read',
    selector: '[data-tour="first-verse"]',
    kicker: 'Study Tools',
    title: 'Tap words, highlight & take notes',
    body: 'Every verse pairs English and Hebrew side by side. Tap any dotted word for a glossary definition, tap the highlighter (or long-press) to color-code verses, or add private study notes.',
    openGenesis: true,
  },
  {
    id: 'display',
    view: 'read',
    selector: '[data-tour="display-btn"]',
    kicker: 'Personalize',
    title: 'Customize your reading comfort',
    body: 'Open Display anytime to adjust text size, toggle phonetic Hebrew pronunciation, hide cantillation marks, enable Rashi commentary, or enter distraction-free Focus Mode.',
    openGenesis: true,
    showLiveControls: true,
  },
  {
    id: 'offline',
    view: 'read',
    selector: '[data-tour="offline-btn"]',
    kicker: 'Take It Anywhere',
    title: 'Save all 39 books for offline study',
    body: 'Tap here to cache the entire Tanach on your device or install Pocket Tanach to your home screen — so every book, bookmark, and note works without Wi-Fi.',
    openGenesis: true,
    showFinishPlanCta: true,
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector: string): HTMLElement | null {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(selector));
  for (const el of nodes) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function BeginnerTour({
  open,
  currentView,
  settings,
  onUpdateSettings,
  onSelectTab,
  onOpenChapter,
  onStartPlan,
  onClose,
  onShowToast,
}: BeginnerTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  const step = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];

  // Reset to step 0 when opened and ensure top bar is visible if focusMode was on
  useEffect(() => {
    if (!open) return;
    setStepIdx(0);
    if (settings.focusMode) {
      onUpdateSettings({ focusMode: false });
    }
  }, [open]);

  // Switch views / load Genesis 1 automatically as the tour progresses
  useEffect(() => {
    if (!open) return;
    if (step.openGenesis) {
      if (currentView !== 'read') {
        onOpenChapter('Bereshit (Genesis)', 1);
      }
    } else if (currentView !== step.view) {
      onSelectTab(step.view);
    }
  }, [open, step.id, step.view, step.openGenesis, currentView, onOpenChapter, onSelectTab]);

  const measureTarget = useCallback(
    (shouldScroll = false) => {
      if (!open) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });

      const el = findVisibleTarget(step.selector);
      if (!el) {
        setRect(null);
        return;
      }

      if (shouldScroll) {
        const r0 = el.getBoundingClientRect();
        const isFixedHeader = r0.top < 72 && r0.height < 64;
        if (!isFixedHeader) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      const r = el.getBoundingClientRect();
      // Cap spotlight height if a verse/section is very tall so it stays crisp
      const maxH = Math.min(r.height, vh * 0.56);
      setRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: maxH,
      });
    },
    [open, step.selector]
  );

  // Measure target after step change, view switch, and async chapter load
  useLayoutEffect(() => {
    if (!open) return;
    measureTarget(true);
    const t1 = window.setTimeout(() => measureTarget(true), 120);
    const t2 = window.setTimeout(() => measureTarget(false), 380);
    const t3 = window.setTimeout(() => measureTarget(false), 750);

    const onUpdate = () => measureTarget(false);
    window.addEventListener('resize', onUpdate);
    window.addEventListener('scroll', onUpdate, true);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate, true);
    };
  }, [open, step.id, currentView, measureTarget]);

  const handleFinish = useCallback(() => {
    onUpdateSettings({ onboarded: true });
    onClose();
  }, [onClose, onUpdateSettings]);

  // Keyboard navigation inside the tour
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        handleFinish();
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        if (stepIdx < TOUR_STEPS.length - 1) setStepIdx((i) => i + 1);
        else handleFinish();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        if (stepIdx > 0) setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stepIdx, handleFinish]);

  if (!open) return null;

  const pad = 8;
  const spotTop = rect ? Math.max(4, rect.top - pad) : 0;
  const spotLeft = rect ? Math.max(4, rect.left - pad) : 0;
  const spotWidth = rect
    ? Math.min(viewport.w - spotLeft - 4, rect.width + pad * 2)
    : 0;
  const spotHeight = rect
    ? Math.min(viewport.h - spotTop - 4, rect.height + pad * 2)
    : 0;

  const isMobile = viewport.w < 640;

  // Compute floating tooltip position on desktop/tablet
  const cardWidth = 376;
  const estCardHeight = step.showLiveControls ? 310 : step.showFinishPlanCta ? 290 : 240;
  let desktopStyle: React.CSSProperties | undefined;

  if (!isMobile) {
    if (!rect) {
      desktopStyle = {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: `${cardWidth}px`,
      };
    } else {
      const spaceBelow = viewport.h - (spotTop + spotHeight);
      const spaceAbove = spotTop;
      const clampedLeft = Math.max(
        16,
        Math.min(
          viewport.w - cardWidth - 16,
          spotLeft + spotWidth / 2 - cardWidth / 2
        )
      );

      if (spaceBelow >= estCardHeight + 20) {
        desktopStyle = {
          top: `${Math.min(viewport.h - estCardHeight - 16, spotTop + spotHeight + 14)}px`,
          left: `${clampedLeft}px`,
          width: `${cardWidth}px`,
        };
      } else if (spaceAbove >= estCardHeight + 20) {
        desktopStyle = {
          bottom: `${Math.min(viewport.h - 16, viewport.h - spotTop + 14)}px`,
          left: `${clampedLeft}px`,
          width: `${cardWidth}px`,
        };
      } else {
        // Element is tall — dock cleanly to bottom-right so target stays clearly visible
        desktopStyle = {
          bottom: '24px',
          right: '24px',
          width: `${cardWidth}px`,
        };
      }
    }
  }

  const isBeginnerMode =
    settings.simpleMode && settings.easyRead && settings.translit;

  return (
    <div
      className="no-print fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`Beginner tour step ${stepIdx + 1} of ${TOUR_STEPS.length}: ${step.title}`}
    >
      {/* Dimmed backdrop with crisp SVG spotlight cutout */}
      <svg
        className="pointer-events-auto fixed inset-0 h-full w-full"
        onClick={handleFinish}
        aria-hidden="true"
      >
        <defs>
          <mask id="beginner-tour-spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            {rect && (
              <rect
                x={spotLeft}
                y={spotTop}
                width={spotWidth}
                height={spotHeight}
                rx={16}
                ry={16}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(16, 13, 9, 0.62)"
          mask="url(#beginner-tour-spotlight-mask)"
        />
      </svg>

      {/* Gold spotlight highlight border around the target element */}
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-2xl border-2 border-accent ring-4 ring-accent/25 transition-all duration-200"
          style={{
            top: `${spotTop}px`,
            left: `${spotLeft}px`,
            width: `${spotWidth}px`,
            height: `${spotHeight}px`,
          }}
        />
      )}

      {/* Guided Tour Card (floating near spotlight on desktop, bottom sheet on mobile) */}
      <div
        style={desktopStyle}
        onClick={(e) => e.stopPropagation()}
        className={
          isMobile
            ? 'animate-sheet-up pb-safe fixed right-0 bottom-0 left-0 z-10 rounded-t-3xl border-t border-line bg-canvas shadow-2xl'
            : 'fixed z-10 rounded-2xl border border-line-strong bg-canvas shadow-2xl transition-all duration-200'
        }
      >
        {/* Top progress bar */}
        <div className="h-1 w-full overflow-hidden rounded-t-3xl bg-surface-muted sm:rounded-t-2xl">
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${((stepIdx + 1) / TOUR_STEPS.length) * 100}%` }}
          />
        </div>

        <div className="p-4 sm:p-5">
          {/* Header row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{step.kicker}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span className="tabular-nums text-ink-muted">
                {stepIdx + 1} / {TOUR_STEPS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              aria-label="Exit beginner tour"
              className="flex min-h-[38px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            >
              <span>Skip</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Title & Explanation */}
          <h2 className="font-display mt-2 text-lg font-semibold leading-snug text-ink">
            {step.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
            {step.body}
          </p>

          {step.tip && (
            <p className="mt-2.5 rounded-xl bg-surface-hover/70 px-3 py-2 text-xs leading-relaxed text-ink-2">
              {step.tip}
            </p>
          )}

          {/* Live Beginner Controls on Step 6 */}
          {step.showLiveControls && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (isBeginnerMode) {
                    onUpdateSettings({
                      simpleMode: false,
                      rashi: true,
                      easyRead: false,
                      translit: false,
                      cantillation: true,
                    });
                    onShowToast?.('Full Study Mode');
                  } else {
                    onUpdateSettings({
                      simpleMode: true,
                      rashi: false,
                      easyRead: true,
                      translit: true,
                      cantillation: false,
                    });
                    onShowToast?.('Beginner Mode on');
                  }
                }}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all active:scale-95 ${
                  isBeginnerMode
                    ? 'border-[#2F6F4E] bg-[#2F6F4E] text-white dark:border-[#3E8E65] dark:bg-[#3E8E65]'
                    : 'border-line-strong bg-surface text-ink'
                }`}
              >
                {isBeginnerMode ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                )}
                <span>Beginner Mode {isBeginnerMode ? 'On' : ''}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ translit: !settings.translit })}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition-all active:scale-95 ${
                  settings.translit
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-line-strong bg-surface text-ink'
                }`}
              >
                ABC עברי {settings.translit ? '· On' : ''}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    theme: settings.theme === 'dark' ? 'light' : 'dark',
                  })
                }
                className="min-h-[40px] rounded-xl border border-line-strong bg-surface px-3 text-xs font-semibold text-ink transition-all active:scale-95"
              >
                {settings.theme === 'dark' ? 'Parchment' : 'Night Mode'}
              </button>
            </div>
          )}

          {/* Optional Starter Plan Launch on Final Step */}
          {step.showFinishPlanCta && (
            <button
              type="button"
              onClick={() => {
                onUpdateSettings({ onboarded: true });
                onStartPlan('first-steps');
                onOpenChapter('Bereshit (Genesis)', 1, 1);
                onClose();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-accent/30 bg-surface-muted px-3.5 py-2 text-left text-xs font-semibold text-accent transition-colors hover:border-accent"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Start 7-Day &ldquo;First Steps&rdquo; Beginner Plan</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}

          {/* Step Footer Controls */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="flex min-h-[44px] items-center gap-1 rounded-xl border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-all hover:border-accent active:scale-95 disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>

            <div
              className="flex items-center gap-1"
              role="tablist"
              aria-label="Tour progress"
            >
              {TOUR_STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === stepIdx}
                  aria-label={`Step ${idx + 1}: ${s.title}`}
                  onClick={() => setStepIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === stepIdx
                      ? 'w-5 bg-accent'
                      : 'w-2 bg-line-strong hover:bg-ink-subtle'
                  }`}
                />
              ))}
            </div>

            {stepIdx < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-accent-fg transition-all hover:bg-accent-hover active:scale-95"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-accent-fg transition-all hover:bg-accent-hover active:scale-95"
              >
                <span>Done</span>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
