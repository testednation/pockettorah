import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const OFFLINE_CACHE_NAME = 'tanach-offline-pack-v1';

// Core metadata + search indexes + all 39 book files
function buildOfflineUrls(bookCount = 39): string[] {
  const urls = [
    '/data/meta.json',
    '/data/xrefs.json',
    '/data/search-torah.json',
    '/data/search-neviim.json',
    '/data/search-ketuvim.json',
  ];
  for (let i = 0; i < bookCount; i++) {
    urls.push(`/data/books/${i}.json`);
  }
  return urls;
}

export interface OfflinePWAState {
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  cacheSupported: boolean;
  cachedFiles: number;
  totalFiles: number;
  isDownloading: boolean;
  isFullyCached: boolean;
  downloadError: string | null;
  installApp: () => Promise<boolean>;
  downloadAllOffline: () => Promise<boolean>;
  clearOfflineCache: () => Promise<void>;
}

export function useOfflinePWA(bookCount = 39): OfflinePWAState {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  const totalFiles = 5 + bookCount;
  const cacheSupported =
    typeof window !== 'undefined' && 'caches' in window;

  const [cachedFiles, setCachedFiles] = useState<number>(0);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Online/offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Install prompt & standalone detection
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (ua.includes('mac') && 'ontouchend' in document);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Inspect existing offline cache count on mount
  const inspectCache = useCallback(async () => {
    if (!cacheSupported) return;
    try {
      const urls = buildOfflineUrls(bookCount);
      let count = 0;
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const keys = await cache.keys();
      const keyPaths = new Set(
        keys.map((req) => {
          try {
            return new URL(req.url).pathname;
          } catch {
            return req.url;
          }
        })
      );
      for (const u of urls) {
        if (keyPaths.has(u)) count++;
      }
      setCachedFiles(count);
    } catch {
      // ignore cache inspection errors in restricted contexts
    }
  }, [bookCount, cacheSupported]);

  useEffect(() => {
    inspectCache();
  }, [inspectCache]);

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  const downloadAllOffline = useCallback(async () => {
    if (!cacheSupported) {
      setDownloadError('Offline storage is unavailable in this browser mode.');
      return false;
    }
    if (!navigator.onLine) {
      setDownloadError('Connect to the internet once to download all 39 books.');
      return false;
    }

    setIsDownloading(true);
    setDownloadError(null);
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const urls = buildOfflineUrls(bookCount);

      // Fetch in small parallel batches so UI progress stays smooth
      let completed = 0;
      const batchSize = 6;
      for (let i = 0; i < urls.length; i += batchSize) {
        const batch = urls.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (url) => {
            const existing = await cache.match(url);
            if (!existing) {
              const res = await fetch(url, { cache: 'no-cache' });
              if (!res.ok) throw new Error(`Failed to cache ${url}`);
              await cache.put(url, res.clone());
            }
            completed++;
            setCachedFiles(completed);
          })
        );
      }

      // Also cache core app shell assets if not already cached by service worker
      try {
        const shellUrls = ['/', '/icon.svg', '/pwa-192x192.png', '/pwa-512x512.png'];
        await Promise.all(
          shellUrls.map(async (u) => {
            const r = await fetch(u);
            if (r.ok) await cache.put(u, r.clone());
          })
        );
      } catch {
        // non-fatal; VitePWA workbox precaches shell assets automatically
      }

      setCachedFiles(urls.length);
      return true;
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'Could not finish offline download. Please try again.'
      );
      return false;
    } finally {
      setIsDownloading(false);
    }
  }, [bookCount, cacheSupported]);

  const clearOfflineCache = useCallback(async () => {
    if (!cacheSupported) return;
    try {
      await caches.delete(OFFLINE_CACHE_NAME);
      setCachedFiles(0);
      setDownloadError(null);
    } catch {
      // ignore
    }
  }, [cacheSupported]);

  return {
    isOnline,
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    cacheSupported,
    cachedFiles,
    totalFiles,
    isDownloading,
    isFullyCached: cachedFiles >= totalFiles && totalFiles > 0,
    downloadError,
    installApp,
    downloadAllOffline,
    clearOfflineCache,
  };
}
