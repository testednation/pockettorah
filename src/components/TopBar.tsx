import {
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  SlidersHorizontal,
} from 'lucide-react';
import type { TabView } from '../types';

interface TopBarProps {
  view: TabView;
  savedCount: number;
  mobileContextTitle?: string;
  isOfflineReady?: boolean;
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
  onSelectTab,
  onOpenSettings,
  onOpenTour,
  onOpenOffline,
}: TopBarProps) {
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

  return (
    <header className="no-print pt-safe sticky top-0 z-30 border-b border-[#E6E1D6] bg-[#FAF8F3]/95 backdrop-blur-md dark:border-[#332E24] dark:bg-[#14120E]/95">
      <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-3 px-3.5 md:h-16 md:gap-8 md:px-6">
        {/* Zone 1: Mobile Contextual Title / Desktop Single-Line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('search')}
          className="flex min-h-[44px] min-w-0 shrink items-center gap-2 text-left whitespace-nowrap active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#7A5622] md:shrink-0 dark:focus-visible:outline-[#D4AD63]"
        >
          <BookOpen
            className="h-5 w-5 shrink-0 text-[#7A5622] dark:text-[#D4AD63]"
            aria-hidden="true"
          />
          <span className="font-display truncate text-base font-semibold tracking-tight text-[#1C1915] md:hidden dark:text-[#EFE9DC]">
            {mobileHeading}
          </span>
          <span className="font-display hidden text-lg font-semibold tracking-tight text-[#1C1915] md:inline dark:text-[#EFE9DC]">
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
                  active
                    ? 'text-[#7A5622] dark:text-[#D4AD63]'
                    : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
                }`}
              >
                <span>{item.label}</span>
                <span lang="he" className="font-hebrew text-xs opacity-80">
                  {item.he}
                </span>
                {item.id === 'saved' && savedCount > 0 && (
                  <span className="tabular-nums text-xs font-semibold text-[#7A5622] dark:text-[#D4AD63]">
                    ({savedCount})
                  </span>
                )}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#7A5622] dark:bg-[#D4AD63]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Actions (Compact 44px touch targets on mobile) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpenOffline}
            title={isOfflineReady ? 'Saved for offline use' : 'Save webapp offline'}
            aria-label={isOfflineReady ? 'Offline storage ready' : 'Save webapp offline'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium whitespace-nowrap text-[#645D52] transition-all active:scale-95 hover:bg-[#EFEAE0] hover:text-[#1C1915] lg:px-3 dark:text-[#A99F8C] dark:hover:bg-[#252017] dark:hover:text-[#EFE9DC]"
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
            title="Open interactive tutorial"
            aria-label="Open interactive tutorial"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium whitespace-nowrap text-[#645D52] transition-all active:scale-95 hover:bg-[#EFEAE0] hover:text-[#1C1915] md:px-3 dark:text-[#A99F8C] dark:hover:bg-[#252017] dark:hover:text-[#EFE9DC]"
          >
            <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Tutorial</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Reading & display settings"
            aria-label="Reading settings"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-white px-2.5 text-xs font-semibold whitespace-nowrap text-[#1C1915] transition-all active:scale-95 hover:border-[#7A5622] sm:px-3 dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC] dark:hover:border-[#D4AD63]"
          >
            <SlidersHorizontal
              className="h-[18px] w-[18px] text-[#7A5622] dark:text-[#D4AD63]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Display</span>
          </button>
        </div>
      </div>
    </header>
  );
}
