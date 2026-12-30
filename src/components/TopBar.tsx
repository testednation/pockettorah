import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Download,
  Palette,
  SlidersHorizontal,
} from 'lucide-react';
import type { ColorSchemeId, TabView } from '../types';
import { COLOR_SCHEMES, getColorScheme } from '../data/colorSchemes';

interface TopBarProps {
  view: TabView;
  savedCount: number;
  mobileContextTitle?: string;
  isOfflineReady?: boolean;
  colorScheme: ColorSchemeId;
  onChangeColorScheme: (scheme: ColorSchemeId) => void;
  onSelectTab: (tab: TabView) => void;
  onOpenSettings: () => void;
  onOpenTour: () => void;
  onOpenOffline: () => void;
}

export function TopBar({
  view,
  savedCount,
  mobileContextTitle,
  isOfflineReady = false,
  colorScheme,
  onChangeColorScheme,
  onSelectTab,
  onOpenSettings,
  onOpenTour,
  onOpenOffline,
}: TopBarProps) {
  const [schemeMenuOpen, setSchemeMenuOpen] = useState(false);
  const schemeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!schemeMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (schemeRef.current && !schemeRef.current.contains(e.target as Node)) {
        setSchemeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSchemeMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [schemeMenuOpen]);

  const navItems: { id: TabView; label: string; he: string }[] = [
    { id: 'search', label: 'Search', he: 'חיפוש' },
    { id: 'read', label: 'Read', he: 'קריאה' },
    { id: 'saved', label: 'Saved', he: 'סימניות' },
    { id: 'progress', label: 'Progress', he: 'מעקב' },
  ];

  const mobileHeading =
    view === 'read' && mobileContextTitle
      ? mobileContextTitle
      : view === 'saved'
      ? 'Saved & Notes'
      : view === 'progress'
      ? 'Progress'
      : 'Pocket Tanach';

  const activeScheme = getColorScheme(colorScheme);
  const lightSchemes = COLOR_SCHEMES.filter((s) => s.mode === 'light');
  const darkSchemes = COLOR_SCHEMES.filter((s) => s.mode === 'dark');

  return (
    <header className="no-print pt-safe sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-2 px-3.5 md:h-16 md:gap-8 md:px-6">
        {/* Zone 1: Mobile Contextual Title / Desktop Single-Line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('search')}
          className="flex min-h-[44px] min-w-0 shrink items-center gap-2 text-left whitespace-nowrap active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-accent md:shrink-0"
        >
          <BookOpen className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <span className="font-display truncate text-base font-semibold tracking-tight text-ink md:hidden">
            {mobileHeading}
          </span>
          <span className="font-display hidden text-lg font-semibold tracking-tight text-ink md:inline">
            Pocket Tanach
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Navigation */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-1.5 px-1 text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? 'text-accent' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                <span lang="he" className="font-hebrew text-xs opacity-80">
                  {item.he}
                </span>
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="tabular-nums text-xs font-semibold text-accent">
                    ({savedCount})
                  </span>
                )}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-accent" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Actions (Compact 44px touch targets on mobile) */}
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {/* Color Scheme Quick Switcher */}
          <div className="relative" ref={schemeRef}>
            <button
              type="button"
              onClick={() => setSchemeMenuOpen((prev) => !prev)}
              aria-expanded={schemeMenuOpen}
              aria-haspopup="menu"
              title={`Color scheme: ${activeScheme.name}`}
              aria-label={`Change color scheme (current: ${activeScheme.name})`}
              className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium whitespace-nowrap transition-all active:scale-95 lg:px-2.5 ${
                schemeMenuOpen
                  ? 'bg-surface-hover text-accent'
                  : 'text-ink-muted hover:bg-surface-hover hover:text-ink'
              }`}
            >
              <Palette className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden xl:inline">{activeScheme.name}</span>
            </button>

            {schemeMenuOpen && (
              <div
                role="menu"
                aria-label="Choose color scheme"
                className="animate-sheet-up absolute top-full right-0 z-50 mt-2 w-72 rounded-2xl border border-line bg-surface p-3 shadow-xl"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-ink">
                    Color Scheme ·{' '}
                    <span lang="he" className="font-hebrew font-normal text-ink-muted">
                      ערכת צבעים
                    </span>
                  </p>
                  <span className="text-[11px] text-ink-muted">{activeScheme.name}</span>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <p className="mb-1.5 px-1 text-[11px] font-medium text-ink-muted">
                      Daylight
                    </p>
                    <div className="grid grid-cols-1 gap-1">
                      {lightSchemes.map((s) => {
                        const selected = s.id === colorScheme;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            onClick={() => {
                              onChangeColorScheme(s.id);
                              setSchemeMenuOpen(false);
                            }}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                              selected
                                ? 'border-accent bg-surface-alt'
                                : 'border-transparent hover:bg-surface-hover'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/15"
                                style={{ backgroundColor: s.swatches.bg }}
                                aria-hidden="true"
                              >
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: s.swatches.accent }}
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-ink">
                                  {s.name}{' '}
                                  <span
                                    lang="he"
                                    className="font-hebrew font-normal text-ink-muted"
                                  >
                                    · {s.hebrew}
                                  </span>
                                </span>
                                <span className="block truncate text-[11px] text-ink-muted">
                                  {s.description}
                                </span>
                              </span>
                            </span>
                            {selected && (
                              <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-divider pt-2">
                    <p className="mb-1.5 px-1 text-[11px] font-medium text-ink-muted">
                      Night
                    </p>
                    <div className="grid grid-cols-1 gap-1">
                      {darkSchemes.map((s) => {
                        const selected = s.id === colorScheme;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            onClick={() => {
                              onChangeColorScheme(s.id);
                              setSchemeMenuOpen(false);
                            }}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                              selected
                                ? 'border-accent bg-surface-alt'
                                : 'border-transparent hover:bg-surface-hover'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15"
                                style={{ backgroundColor: s.swatches.bg }}
                                aria-hidden="true"
                              >
                                <span
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: s.swatches.accent }}
                                />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-ink">
                                  {s.name}{' '}
                                  <span
                                    lang="he"
                                    className="font-hebrew font-normal text-ink-muted"
                                  >
                                    · {s.hebrew}
                                  </span>
                                </span>
                                <span className="block truncate text-[11px] text-ink-muted">
                                  {s.description}
                                </span>
                              </span>
                            </span>
                            {selected && (
                              <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            data-tour="offline-btn"
            onClick={onOpenOffline}
            title={isOfflineReady ? 'Saved for offline use' : 'Save webapp offline'}
            aria-label={isOfflineReady ? 'Offline storage ready' : 'Save webapp offline'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium whitespace-nowrap text-ink-muted transition-all active:scale-95 hover:bg-surface-hover hover:text-ink lg:px-2.5"
          >
            {isOfflineReady ? (
              <CheckCircle2
                className="h-[18px] w-[18px] text-[#2F6F4E] dark:text-[#6EE7B7]"
                aria-hidden="true"
              />
            ) : (
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
              {isOfflineReady ? 'Offline Ready' : 'Save Offline'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenTour}
            title="Start guided tour for beginners"
            aria-label="Start guided tour for beginners"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium whitespace-nowrap text-ink-muted transition-all active:scale-95 hover:bg-surface-hover hover:text-ink md:px-2.5"
          >
            <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Tour</span>
          </button>

          <button
            type="button"
            data-tour="display-btn"
            onClick={onOpenSettings}
            title="Reading & display settings"
            aria-label="Reading settings"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-xs font-semibold whitespace-nowrap text-ink transition-all active:scale-95 hover:border-accent sm:px-3"
          >
            <SlidersHorizontal
              className="h-[18px] w-[18px] text-accent"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Display</span>
          </button>
        </div>
      </div>
    </header>
  );
}
