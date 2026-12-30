import { useRef } from 'react';
import {
  Check,
  CheckCircle2,
  Compass,
  Download,
  Minus,
  Palette,
  Plus,
  X,
} from 'lucide-react';
import type { AppSettings, FontFamilyId } from '../types';
import { COLOR_SCHEMES } from '../data/colorSchemes';

interface SettingsSheetProps {
  open: boolean;
  settings: AppSettings;
  isOfflineReady: boolean;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenTour: () => void;
  onOpenTutorial: () => void;
  onOpenOffline: () => void;
}

const FONT_OPTIONS: { id: FontFamilyId; label: string }[] = [
  { id: 'serif', label: 'Book Serif' },
  { id: 'sans', label: 'Clean Sans' },
  { id: 'hebrew', label: 'Hebrew Classic' },
  { id: 'mono', label: 'Monospace' },
];

export function SettingsSheet({
  open,
  settings,
  isOfflineReady,
  onClose,
  onUpdateSettings,
  onOpenTour,
  onOpenTutorial,
  onOpenOffline,
}: SettingsSheetProps) {
  const dragStartY = useRef<number | null>(null);

  if (!open) return null;

  const scalePct = Math.round(settings.fontScale * 100);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Reading and display settings"
    >
      <div
        className="animate-sheet-up pb-safe flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-line bg-canvas shadow-2xl sm:max-w-lg sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex justify-center pt-3 pb-1 sm:hidden"
          onTouchStart={(e) => {
            dragStartY.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            if (dragStartY.current == null) return;
            const dy = e.changedTouches[0].clientY - dragStartY.current;
            dragStartY.current = null;
            if (dy > 55) onClose();
          }}
        >
          <div className="h-1.5 w-10 rounded-full bg-line-strong" />
        </div>
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="font-display text-lg font-semibold text-ink">
            Reading &amp; Display
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-hover"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Color Scheme Changer */}
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Palette className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Color Scheme</span>
                <span lang="he" className="font-hebrew font-normal text-ink-muted">
                  · ערכת צבעים
                </span>
              </p>
              <span className="text-[11px] text-ink-muted">3 Light · 3 Night</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {COLOR_SCHEMES.map((scheme) => {
                const active = settings.colorScheme === scheme.id;
                return (
                  <button
                    key={scheme.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateSettings({ colorScheme: scheme.id })}
                    className={`flex min-h-[60px] flex-col justify-between rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                      active
                        ? 'border-accent bg-surface-alt ring-2 ring-accent/25'
                        : 'border-line bg-canvas hover:border-accent'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span
                          className="h-4 w-4 rounded-full border border-black/15"
                          style={{ backgroundColor: scheme.swatches.bg }}
                        />
                        <span
                          className="h-4 w-4 -ml-1.5 rounded-full border border-black/15"
                          style={{ backgroundColor: scheme.swatches.surface }}
                        />
                        <span
                          className="h-4 w-4 -ml-1.5 rounded-full border border-black/15"
                          style={{ backgroundColor: scheme.swatches.accent }}
                        />
                      </span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      ) : (
                        <span className="text-[10px] font-medium text-ink-subtle">
                          {scheme.mode === 'dark' ? 'Night' : 'Day'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5">
                      <p className="truncate text-xs font-semibold text-ink">
                        {scheme.name}
                      </p>
                      <p
                        lang="he"
                        className="font-hebrew truncate text-[11px] text-ink-muted"
                      >
                        {scheme.hebrew}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Size & English Typeface */}
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-ink-muted">
                Text size · <span className="tabular-nums font-semibold text-ink">{scalePct}%</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={settings.fontScale <= 0.85}
                  onClick={() =>
                    onUpdateSettings({
                      fontScale: Math.max(0.85, +(settings.fontScale - 0.1).toFixed(2)),
                    })
                  }
                  aria-label="Decrease text size"
                  className="flex min-h-[42px] min-w-[48px] items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-accent disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={settings.fontScale >= 1.45}
                  onClick={() =>
                    onUpdateSettings({
                      fontScale: Math.min(1.45, +(settings.fontScale + 0.1).toFixed(2)),
                    })
                  }
                  aria-label="Increase text size"
                  className="flex min-h-[42px] min-w-[48px] items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-accent disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 border-t border-divider pt-3.5">
              <p className="mb-2.5 text-xs font-medium text-ink-muted">
                English typeface
              </p>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((opt) => {
                  const active = settings.fontFamily === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ fontFamily: opt.id })}
                      className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-accent bg-accent text-accent-fg'
                          : 'border-line bg-canvas text-ink hover:border-accent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Study & Readability Toggles */}
          <div className="divide-y divide-divider rounded-2xl border border-line bg-surface px-4">
            <ToggleRow
              title="Focus Mode"
              subtitle="Hide top bar & bottom navigation while reading"
              checked={settings.focusMode}
              onChange={(val) => onUpdateSettings({ focusMode: val })}
            />
            <ToggleRow
              title="Simple Mode"
              subtitle="Larger text, hides Rashi & cross-references"
              checked={settings.simpleMode}
              onChange={(val) => onUpdateSettings({ simpleMode: val })}
            />
            <ToggleRow
              title="Rashi Commentary · רש״י"
              subtitle="Show medieval Torah & Tanach commentary"
              checked={settings.rashi}
              disabled={settings.simpleMode}
              onChange={(val) => onUpdateSettings({ rashi: val })}
            />
            <ToggleRow
              title="Pronunciation · ABC עברי"
              subtitle="Show phonetic transliteration under Hebrew"
              checked={settings.translit}
              onChange={(val) => onUpdateSettings({ translit: val })}
            />
            <ToggleRow
              title="Cantillation Marks · טעמים"
              subtitle="Show traditional Biblical chanting marks on Hebrew"
              checked={settings.cantillation}
              onChange={(val) => onUpdateSettings({ cantillation: val })}
            />
            <ToggleRow
              title="Easy Read"
              subtitle="Break long verses into short bulleted clauses"
              checked={settings.easyRead}
              onChange={(val) => onUpdateSettings({ easyRead: val })}
            />
            <ToggleRow
              title="Beginner Welcome Guide"
              subtitle="Show the 3-part Tanach intro banner on the home screen"
              checked={!settings.introDismissed}
              onChange={(val) => onUpdateSettings({ introDismissed: !val })}
            />
            <ToggleRow
              title="Israel Parasha Schedule"
              subtitle={
                settings.israelSchedule
                  ? 'Following Israel calendar (ישראל)'
                  : 'Following Diaspora calendar (חו״ל)'
              }
              checked={settings.israelSchedule}
              onChange={(val) => onUpdateSettings({ israelSchedule: val })}
            />
          </div>

          {/* Offline Access & Interactive Tutorial */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOffline();
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
            >
              {isOfflineReady ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Offline Access · All 39 Books Saved</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Save Webapp Offline &amp; Install</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTour();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-semibold text-accent transition-colors hover:border-accent"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span>Beginner Guided Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTutorial();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 text-sm font-medium text-ink-2 transition-colors hover:border-accent hover:text-ink"
              >
                <span>Interactive Tutorial</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  title,
  subtitle,
  checked,
  disabled = false,
  onChange,
}: {
  title: string;
  subtitle: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 py-3.5 ${
        disabled ? 'opacity-45' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-ink-muted">{subtitle}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-accent' : 'bg-line-strong'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-accent-fg shadow-xs transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
