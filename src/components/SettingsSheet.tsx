import { useRef } from 'react';
import {
  CheckCircle2,
  Compass,
  Download,
  Minus,
  Moon,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import type { AppSettings, FontFamilyId } from '../types';

interface SettingsSheetProps {
  open: boolean;
  settings: AppSettings;
  isOfflineReady: boolean;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenTour: () => void;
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
        className="animate-sheet-up pb-safe flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-[#E6E1D6] bg-[#FAF8F3] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:pb-0 dark:border-[#332E24] dark:bg-[#14120E]"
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
          <div className="h-1.5 w-10 rounded-full bg-[#D8D1C3] dark:bg-[#3E382C]" />
        </div>
        <div className="flex items-center justify-between border-b border-[#E6E1D6] px-5 py-3.5 dark:border-[#332E24]">
          <h2 className="font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
            Reading &amp; Display
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#645D52] hover:bg-[#EFEAE0] dark:text-[#A99F8C] dark:hover:bg-[#252017]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Appearance & Text Size */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-3.5 dark:border-[#332E24] dark:bg-[#1D1A14]">
              <p className="text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                Theme
              </p>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    theme: settings.theme === 'dark' ? 'light' : 'dark',
                  })
                }
                className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] px-3 text-xs font-semibold text-[#1C1915] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC] dark:hover:border-[#D4AD63]"
              >
                {settings.theme === 'dark' ? (
                  <>
                    <Moon className="h-4 w-4 text-[#D4AD63]" />
                    <span>Night</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-4 w-4 text-[#7A5622]" />
                    <span>Parchment</span>
                  </>
                )}
              </button>
            </div>

            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-3.5 dark:border-[#332E24] dark:bg-[#1D1A14]">
              <p className="text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
                Text size · <span className="tabular-nums">{scalePct}%</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  disabled={settings.fontScale <= 0.85}
                  onClick={() =>
                    onUpdateSettings({
                      fontScale: Math.max(0.85, +(settings.fontScale - 0.1).toFixed(2)),
                    })
                  }
                  aria-label="Decrease text size"
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] text-[#1C1915] hover:border-[#7A5622] disabled:opacity-40 dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC]"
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
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] text-[#1C1915] hover:border-[#7A5622] disabled:opacity-40 dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Font Family */}
          <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
            <p className="mb-2.5 text-xs font-medium text-[#645D52] dark:text-[#A99F8C]">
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
                        ? 'border-[#7A5622] bg-[#7A5622] text-white dark:border-[#D4AD63] dark:bg-[#D4AD63] dark:text-[#19140A]'
                        : 'border-[#E6E1D6] bg-[#FAF8F3] text-[#1C1915] hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#EFE9DC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Study & Readability Toggles */}
          <div className="divide-y divide-[#F0ECE2] rounded-2xl border border-[#E6E1D6] bg-white px-4 dark:divide-[#2B261D] dark:border-[#332E24] dark:bg-[#1D1A14]">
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
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7A5622] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#644519] dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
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

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTour();
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E6E1D6] bg-white px-4 text-sm font-semibold text-[#7A5622] transition-colors hover:border-[#7A5622] dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#D4AD63] dark:hover:border-[#D4AD63]"
            >
              <Compass className="h-4 w-4" />
              <span>Open Interactive Tutorial</span>
            </button>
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
        <p className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
          {title}
        </p>
        <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">{subtitle}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          checked
            ? 'bg-[#7A5622] dark:bg-[#D4AD63]'
            : 'bg-[#D8D1C3] dark:bg-[#3A3429]'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform dark:bg-[#14120E] ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
