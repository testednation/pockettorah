import { useMemo, useState } from 'react';
import { Check, ChevronRight, Flame, Play, Square } from 'lucide-react';
import type { SectionId, TanachMeta } from '../types';
import { findBook, shortOf } from '../data/glossary';
import {
  buildReadingPlans,
  chapKey,
  dayStreak,
  planDayIndex,
  progressStats,
} from '../data/tanachStore';

interface ProgressViewProps {
  meta: TanachMeta | null;
  progress: Record<string, string>;
  activePlanId: string;
  planStart: string;
  onStartPlan: (planId: string) => void;
  onStopPlan: () => void;
  onOpenChapter: (bookName: string, ch: number) => void;
}

export function ProgressView({
  meta,
  progress,
  activePlanId,
  planStart,
  onStartPlan,
  onStopPlan,
  onOpenChapter,
}: ProgressViewProps) {
  const [bookSection, setBookSection] = useState<SectionId | ''>('');

  const plans = useMemo(() => (meta ? buildReadingPlans(meta.books) : []), [meta]);
  const activePlan = plans.find((p) => p.id === activePlanId) || null;

  const stats = useMemo(
    () => (meta ? progressStats(meta.books, progress) : { done: 0, total: 0, per: [] }),
    [meta, progress]
  );
  const streak = useMemo(() => dayStreak(progress), [progress]);
  const overallPct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  const visibleBooks = useMemo(
    () =>
      bookSection
        ? stats.per.filter(({ book }) => book.section === bookSection)
        : stats.per,
    [stats.per, bookSection]
  );

  if (!meta) return null;

  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (overallPct / 100) * ringCircumference;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Column: Reading Plans & Overall Stats */}
      <div className="space-y-5 lg:col-span-5">
        {/* Mobile-First 2-Column Metric Summary Cards */}
        <section aria-label="Reading progress summary" className="grid grid-cols-2 gap-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                Chapters read
              </p>
              <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                {stats.done}
              </p>
              <p className="tabular-nums text-[11px] text-[#645D52] dark:text-[#A99F8C]">
                of {stats.total} total
              </p>
            </div>
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="5"
                  className="stroke-[#ECE6DA] dark:stroke-[#2C271E]"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="stroke-[#7A5622] transition-all duration-300 dark:stroke-[#D4AD63]"
                />
              </svg>
              <span className="tabular-nums absolute text-xs font-bold text-[#1C1915] dark:text-[#EFE9DC]">
                {overallPct}%
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                Daily streak
              </p>
              <Flame
                className="h-4 w-4 text-[#7A5622] dark:text-[#D4AD63]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-1">
              <p className="tabular-nums font-display text-2xl font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                {streak}{' '}
                <span className="font-sans text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                  {streak === 1 ? 'day' : 'days'}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-[#645D52] dark:text-[#A99F8C]">
                Mark chapters read to log
              </p>
            </div>
          </div>
        </section>

        {/* Reading Plans Card */}
        <section
          aria-label="Reading plans"
          className="rounded-2xl border border-[#E6E1D6] bg-white p-5 dark:border-[#332E24] dark:bg-[#1D1A14]"
        >
          <h2 className="font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
            Reading Plans ·{' '}
            <span lang="he" className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]">
              תוכנית קריאה
            </span>
          </h2>

          {!activePlan ? (
            <div className="mt-2 space-y-3">
              <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
                Follow a guided path — days complete automatically when chapters are marked read.
              </p>
              <div className="divide-y divide-[#F0ECE2] dark:divide-[#2B261D]">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                        {plan.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#645D52] dark:text-[#A99F8C]">
                        {plan.desc} · <span className="tabular-nums">{plan.days.length}</span> days
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartPlan(plan.id)}
                      className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#7A5622] px-4 text-xs font-semibold text-white transition-transform active:scale-95 hover:bg-[#644519] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>Start</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            (() => {
              const idx = planDayIndex(activePlan, planStart);
              const doneDays = activePlan.days.filter((day) =>
                day.every((r) => Boolean(progress[chapKey(r.book, r.ch)]))
              ).length;
              const planPct = Math.round((doneDays / activePlan.days.length) * 100);
              const todayReadings = activePlan.days[idx] || [];

              return (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#645D52] dark:text-[#A99F8C]">
                    <span className="font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      {activePlan.name}
                    </span>
                    <span className="tabular-nums">
                      Day {idx + 1} of {activePlan.days.length} · {planPct}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE6DA] dark:bg-[#2C271E]">
                    <div
                      className="h-full rounded-full bg-[#7A5622] dark:bg-[#D4AD63]"
                      style={{ width: `${planPct}%` }}
                    />
                  </div>

                  <div className="rounded-xl border border-[#ECE6DA] bg-[#FAF8F3] p-3.5 dark:border-[#2E2920] dark:bg-[#14120E]">
                    <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">Today&apos;s reading</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                      {todayReadings
                        .map((r) => {
                          const b = findBook(meta.books, r.book);
                          return `${b ? shortOf(b) : r.book} ${r.ch}`;
                        })
                        .join(' · ')}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {todayReadings[0] && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenChapter(todayReadings[0].book, todayReadings[0].ch)
                          }
                          className="min-h-[44px] flex-1 rounded-xl bg-[#7A5622] px-4 text-xs font-semibold text-white transition-transform active:scale-[0.98] hover:bg-[#644519] sm:flex-none dark:bg-[#D4AD63] dark:text-[#19140A]"
                        >
                          Open today&apos;s reading
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onStopPlan}
                        className="flex min-h-[44px] items-center gap-1 rounded-xl border border-[#E6E1D6] bg-white px-3.5 text-xs font-medium text-[#645D52] transition-transform active:scale-95 hover:text-[#1C1915] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#A99F8C]"
                      >
                        <Square className="h-3 w-3" />
                        <span>Stop plan</span>
                      </button>
                    </div>
                  </div>

                  {/* Horizontal day scroller on mobile, wrapped grid on desktop */}
                  <div className="no-scrollbar -mx-1 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pt-1 sm:flex-wrap">
                    {activePlan.days.slice(0, 60).map((day, i) => {
                      const dayDone = day.every((r) =>
                        Boolean(progress[chapKey(r.book, r.ch)])
                      );
                      const isToday = i === idx;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            if (day[0]) onOpenChapter(day[0].book, day[0].ch);
                          }}
                          title={day.map((r) => `${r.book} ${r.ch}`).join(', ')}
                          className={`tabular-nums flex min-h-[40px] min-w-[48px] shrink-0 items-center justify-center gap-1 rounded-xl border px-2 text-xs font-medium transition-all active:scale-95 ${
                            dayDone
                              ? 'border-[#2F6F4E] bg-[#2F6F4E]/10 text-[#2F6F4E] dark:border-[#6EE7B7]/40 dark:bg-[#2F6F4E]/25 dark:text-[#6EE7B7]'
                              : isToday
                              ? 'border-[#7A5622] bg-[#7A5622]/10 font-semibold text-[#7A5622] dark:border-[#D4AD63] dark:bg-[#D4AD63]/15 dark:text-[#D4AD63]'
                              : 'border-[#E6E1D6] bg-white text-[#645D52] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#A99F8C]'
                          }`}
                        >
                          <span>D{i + 1}</span>
                          {dayDone && <Check className="h-3 w-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()
          )}
        </section>
      </div>

      {/* Right Column: All 39 Books Breakdown with Section Filter */}
      <section
        aria-label="Progress by book"
        className="rounded-2xl border border-[#E6E1D6] bg-white p-5 lg:col-span-7 dark:border-[#332E24] dark:bg-[#1D1A14]"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
            Books of the Tanach
          </h2>

          <div
            role="tablist"
            aria-label="Filter books by section"
            className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-[#F2EDE2] p-1 dark:bg-[#27231B]"
          >
            {(
              [
                { id: '' as const, label: 'All' },
                { id: 'torah' as const, label: 'Torah' },
                { id: 'neviim' as const, label: "Nevi'im" },
                { id: 'ketuvim' as const, label: 'Ketuvim' },
              ] as const
            ).map((sec) => {
              const active = bookSection === sec.id;
              return (
                <button
                  key={sec.id || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBookSection(sec.id)}
                  className={`min-h-[36px] shrink-0 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#1C1915] shadow-xs dark:bg-[#1D1A14] dark:text-[#EFE9DC]'
                      : 'text-[#645D52] hover:text-[#1C1915] dark:text-[#A99F8C] dark:hover:text-[#EFE9DC]'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[#F0ECE2] dark:divide-[#2B261D]">
          {visibleBooks.map(({ book, done }) => {
            const p = book.chapters ? Math.round((done / book.chapters) * 100) : 0;
            return (
              <button
                key={book.bi}
                type="button"
                onClick={() => onOpenChapter(book.name, 1)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors active:bg-[#FAF8F3] hover:bg-[#FAF8F3] dark:active:bg-[#16130E] dark:hover:bg-[#16130E]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-[#1C1915] dark:text-[#EFE9DC]">
                      {shortOf(book)}{' '}
                      <span
                        lang="he"
                        className="font-hebrew font-normal text-[#645D52] dark:text-[#A99F8C]"
                      >
                        · {book.hebrew}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                      {done}/{book.chapters}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE6DA] dark:bg-[#2C271E]">
                    <div
                      className="h-full rounded-full bg-[#7A5622] transition-all duration-300 dark:bg-[#D4AD63]"
                      style={{ width: `${p}%` }}
                    />
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#A99F8C]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
