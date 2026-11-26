import { useRef } from 'react';
import {
  CheckCircle2,
  Download,
  HardDriveDownload,
  Share,
  Smartphone,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import type { OfflinePWAState } from '../hooks/useOfflinePWA';

interface OfflineSheetProps {
  open: boolean;
  pwa: OfflinePWAState;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export function OfflineSheet({
  open,
  pwa,
  onClose,
  onShowToast,
}: OfflineSheetProps) {
  const dragStartY = useRef<number | null>(null);

  if (!open) return null;

  const pct =
    pwa.totalFiles > 0
      ? Math.min(100, Math.round((pwa.cachedFiles / pwa.totalFiles) * 100))
      : 0;

  const handleInstall = async () => {
    const accepted = await pwa.installApp();
    if (accepted) {
      onShowToast('Pocket Tanach installed · הותקן');
    }
  };

  const handleDownloadOffline = async () => {
    const ok = await pwa.downloadAllOffline();
    if (ok) {
      onShowToast('All 39 books saved for offline use · נשמר');
    }
  };

  const handleClearCache = async () => {
    await pwa.clearOfflineCache();
    onShowToast('Offline cache cleared');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Save webapp offline and install"
    >
      <div
        className="animate-sheet-up pb-safe flex max-h-[88vh] w-full flex-col rounded-t-3xl border border-[#E6E1D6] bg-[#FAF8F3] shadow-2xl sm:max-w-lg sm:rounded-2xl sm:pb-0 dark:border-[#332E24] dark:bg-[#14120E]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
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

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6E1D6] px-5 py-3.5 dark:border-[#332E24]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
              Save Offline &amp; Install
            </h2>
            <p className="text-xs text-[#645D52] dark:text-[#A99F8C]">
              Read all 39 books without an internet connection
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offline options"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#645D52] hover:bg-[#EFEAE0] dark:text-[#A99F8C] dark:hover:bg-[#252017]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Connection notice if currently offline */}
          {!pwa.isOnline && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-medium text-[#78350F] dark:border-[#D4AD63]/30 dark:bg-[#2A2213] dark:text-[#F3D99B]">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                You are currently offline. Cached chapters and saved data remain available.
              </span>
            </div>
          )}

          {/* 1. Offline Full Library Cache */}
          <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                  <HardDriveDownload className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                    Offline Tanach Library
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Save all 39 books, Rashi commentary, cross-references, and English/Hebrew
                    search indexes to your device.
                  </p>
                </div>
              </div>
            </div>

            {/* Progress / Status */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between text-xs text-[#645D52] dark:text-[#A99F8C]">
                <span>
                  {pwa.isFullyCached
                    ? 'Ready for offline reading'
                    : pwa.isDownloading
                    ? 'Saving library to device…'
                    : pwa.cachedFiles > 0
                    ? 'Partially cached'
                    : 'Not yet downloaded'}
                </span>
                <span className="tabular-nums font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  {pwa.cachedFiles} / {pwa.totalFiles} files ({pct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#ECE6DA] dark:bg-[#2C271E]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    pwa.isFullyCached
                      ? 'bg-[#2F6F4E] dark:bg-[#3E8E65]'
                      : 'bg-[#7A5622] dark:bg-[#D4AD63]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {pwa.downloadError && (
              <p className="mt-2 text-xs text-[#A33333] dark:text-[#E08080]">
                {pwa.downloadError}
              </p>
            )}

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={pwa.isDownloading || !pwa.cacheSupported}
                onClick={handleDownloadOffline}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#7A5622] px-4 text-xs font-semibold whitespace-nowrap text-white transition-all hover:bg-[#644519] active:scale-[0.98] disabled:opacity-50 dark:bg-[#D4AD63] dark:text-[#19140A] dark:hover:bg-[#E0BE7B]"
              >
                {pwa.isFullyCached ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>All 39 Books Saved</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {pwa.isDownloading ? 'Saving…' : 'Save Full Tanach Offline'}
                    </span>
                  </>
                )}
              </button>

              {pwa.cachedFiles > 0 && !pwa.isDownloading && (
                <button
                  type="button"
                  onClick={handleClearCache}
                  aria-label="Clear offline library cache"
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D6] bg-[#FAF8F3] px-3 text-xs font-medium whitespace-nowrap text-[#645D52] transition-colors hover:border-[#A33333] hover:text-[#A33333] dark:border-[#332E24] dark:bg-[#14120E] dark:text-[#A99F8C] dark:hover:border-[#E08080] dark:hover:text-[#E08080]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* 2. Install as App (Home Screen / Desktop App) */}
          <div className="rounded-2xl border border-[#E6E1D6] bg-white p-4 dark:border-[#332E24] dark:bg-[#1D1A14]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE4] text-[#7A5622] dark:bg-[#2A251B] dark:text-[#D4AD63]">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[#1C1915] dark:text-[#EFE9DC]">
                  Install App to Home Screen
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                  Launch Pocket Tanach full-screen like a native app without browser bars.
                </p>

                {pwa.isInstalled ? (
                  <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#2F6F4E] dark:text-[#6EE7B7]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Installed as standalone app</span>
                  </div>
                ) : pwa.isInstallable ? (
                  <button
                    type="button"
                    onClick={handleInstall}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#7A5622] bg-[#FAF8F3] px-4 text-xs font-semibold text-[#7A5622] transition-all hover:bg-[#7A5622] hover:text-white active:scale-[0.98] dark:border-[#D4AD63] dark:bg-[#14120E] dark:text-[#D4AD63] dark:hover:bg-[#D4AD63] dark:hover:text-[#19140A]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Install Pocket Tanach</span>
                  </button>
                ) : pwa.isIOS ? (
                  <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#464037] dark:text-[#CFC6B4]">
                    <li className="flex items-center gap-1.5">
                      <span className="font-semibold">1.</span>
                      <span>Tap the</span>
                      <Share className="inline h-3.5 w-3.5 text-[#7A5622] dark:text-[#D4AD63]" />
                      <span className="font-semibold">Share</span>
                      <span>button in Safari.</span>
                    </li>
                    <li>
                      <span className="font-semibold">2.</span> Scroll down and tap{' '}
                      <span className="font-semibold">Add to Home Screen</span>.
                    </li>
                  </ol>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[#645D52] dark:text-[#A99F8C]">
                    Open your browser menu (or click the install icon in the address bar) and
                    choose <span className="font-semibold text-[#1C1915] dark:text-[#EFE9DC]">Install app</span>{' '}
                    or <span className="font-semibold text-[#1C1915] dark:text-[#EFE9DC]">Add to Home Screen</span>.
                  </p>
                )}
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-[#645D52] dark:text-[#A99F8C]">
            Bookmarks, highlights, notes, and reading progress are always stored locally on your
            device.
          </p>
        </div>
      </div>
    </div>
  );
}

export function OfflineBanner({
  isOnline,
  isFullyCached,
}: {
  isOnline: boolean;
  isFullyCached: boolean;
}) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print border-b border-[#B45309]/25 bg-[#FEF3C7] px-4 py-2 text-center text-xs font-medium text-[#78350F] dark:border-[#D4AD63]/25 dark:bg-[#2A2213] dark:text-[#F3D99B]"
    >
      <span className="inline-flex items-center gap-1.5">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Offline mode —{' '}
          {isFullyCached
            ? 'All 39 books available from local cache.'
            : 'Using cached chapters and saved notes.'}
        </span>
      </span>
    </div>
  );
}
