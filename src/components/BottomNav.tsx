import { BarChart3, Bookmark, BookOpenText, Search } from 'lucide-react';
import type { TabView } from '../types';

interface BottomNavProps {
  view: TabView;
  savedCount: number;
  onSelectTab: (tab: TabView) => void;
}

export function BottomNav({ view, savedCount, onSelectTab }: BottomNavProps) {
  const tabs: { id: TabView; label: string; Icon: typeof Search }[] = [
    { id: 'search', label: 'Search', Icon: Search },
    { id: 'read', label: 'Read', Icon: BookOpenText },
    { id: 'saved', label: 'Saved', Icon: Bookmark },
    { id: 'progress', label: 'Progress', Icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#E6E1D6] bg-[#FAF8F3]/95 shadow-[0_-4px_20px_rgba(28,25,21,0.06)] backdrop-blur-md md:hidden dark:border-[#332E24] dark:bg-[#14120E]/95 dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)]"
    >
      <div className="grid h-[60px] grid-cols-4 items-center px-1">
        {tabs.map(({ id, label, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-transform active:scale-95 ${
                active
                  ? 'text-[#7A5622] dark:text-[#D4AD63]'
                  : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2.5px] w-9 rounded-b-full bg-[#7A5622] dark:bg-[#D4AD63]"
                />
              )}
              <div
                className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#7A5622]/12 dark:bg-[#D4AD63]/16' : ''
                }`}
              >
                <Icon
                  className="h-[20px] w-[20px]"
                  strokeWidth={active ? 2.3 : 1.8}
                  aria-hidden="true"
                />
                {id === 'saved' && savedCount > 0 && (
                  <span className="tabular-nums absolute -top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7A5622] px-1 text-[10px] font-bold text-white dark:bg-[#D4AD63] dark:text-[#19140A]">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight whitespace-nowrap ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
