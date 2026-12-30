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
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-muted">
                Chapters read
              </p>
              <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-ink">
                {stats.done}
              </p>
              <p className="tabular-nums text-[11px] text-ink-muted">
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
                  className="stroke-surface-muted"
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
                  className="stroke-accent transition-all duration-300"
                />
              </svg>
              <span className="tabular-nums absolute text-xs font-bold text-ink">
                {overallPct}%
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink-muted">
                Daily streak
              </p>
              <Flame
                className="h-4 w-4 text-accent"
                aria-hidden="true"
              />
            </div>
            <div className="mt-1">
              <p className="tabular-nums font-display text-2xl font-semibold text-ink">
                {streak}{' '}
                <span className="font-sans text-xs font-medium text-ink-muted">
                  {streak === 1 ? 'day' : 'days'}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Mark chapters read to log
              </p>
            </div>
          </div>
        </section>

        {/* Reading Plans Card */}
        <section
          aria-label="Reading plans"
          className="rounded-2xl border border-line bg-surface p-5"
        >
          <h2 className="font-display text-lg font-semibold text-ink">
            Reading Plans ·{' '}
            <span lang="he" className="font-hebrew font-normal text-ink-muted">
              תוכנית קריאה
            </span>
          </h2>

          {!activePlan ? (
            <div className="mt-2 space-y-3">
              <p className="text-xs text-ink-muted">
                Follow a guided path — days complete automatically when chapters are marked read.
              </p>
              <div className="divide-y divide-divider">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {plan.name}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {plan.desc} · <span className="tabular-nums">{plan.days.length}</span> days
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartPlan(plan.id)}
                      className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-accent-fg transition-transform active:scale-95 hover:bg-accent-hover"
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
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span className="font-semibold text-ink">
                      {activePlan.name}
                    </span>
                    <span className="tabular-nums">
                      Day {idx + 1} of {activePlan.days.length} · {planPct}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${planPct}%` }}
                    />
                  </div>

                  <div className="rounded-xl border border-surface-muted bg-canvas p-3.5">
                    <p className="text-xs text-ink-muted">Today&apos;s reading</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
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
                          className="min-h-[44px] flex-1 rounded-xl bg-accent px-4 text-xs font-semibold text-accent-fg transition-transform active:scale-[0.98] hover:bg-accent-hover sm:flex-none"
                        >
                          Open today&apos;s reading
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onStopPlan}
                        className="flex min-h-[44px] items-center gap-1 rounded-xl border border-line bg-surface px-3.5 text-xs font-medium text-ink-muted transition-transform active:scale-95 hover:text-ink"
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
                              ? 'border-accent bg-accent/10 font-semibold text-accent'
                              : 'border-line bg-surface text-ink-muted hover:border-accent'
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
        className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Books of the Tanach
          </h2>

          <div
            role="tablist"
            aria-label="Filter books by section"
            className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-surface-muted p-1"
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
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-divider">
          {visibleBooks.map(({ book, done }) => {
            const p = book.chapters ? Math.round((done / book.chapters) * 100) : 0;
            return (
              <button
                key={book.bi}
                type="button"
                onClick={() => onOpenChapter(book.name, 1)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors active:bg-canvas hover:bg-canvas"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium text-ink">
                      {shortOf(book)}{' '}
                      <span
                        lang="he"
                        className="font-hebrew font-normal text-ink-muted"
                      >
                        · {book.hebrew}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 text-xs font-medium text-ink-muted">
                      {done}/{book.chapters}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-300"
                      style={{ width: `${p}%` }}
                    />
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-ink-subtle"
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
