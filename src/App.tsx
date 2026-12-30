import { useEffect, useState } from 'react';
import { ArrowUp, Minimize2, SlidersHorizontal } from 'lucide-react';
import type { BookMeta, ColorSchemeId, Verse } from './types';
import { getColorScheme } from './data/colorSchemes';
import { findBook, shortOf } from './data/glossary';
import { exportVerseAsPng } from './data/tanachStore';
import { useTanachApp } from './hooks/useTanachApp';
import { useOfflinePWA } from './hooks/useOfflinePWA';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { SearchView } from './components/SearchView';
import { ReadView } from './components/ReadView';
import { SavedView } from './components/SavedView';
import { ProgressView } from './components/ProgressView';
import { SettingsSheet } from './components/SettingsSheet';
import { GlossaryModal } from './components/GlossaryModal';
import { OnboardingTour } from './components/OnboardingTour';
import { BeginnerTour } from './components/BeginnerTour';
import { OfflineBanner, OfflineSheet } from './components/OfflineSheet';

export default function App() {
  const app = useTanachApp();
  const pwa = useOfflinePWA(app.meta?.books.length || 39);
  const [showToTop, setShowToTop] = useState(false);
  const [offlineOpen, setOfflineOpen] = useState(false);
  const [tutorialModalOpen, setTutorialModalOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowToTop(window.scrollY > 550);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const savedCount = new Set([
    ...Object.keys(app.bookmarks),
    ...Object.keys(app.notes),
  ]).size;

  const handleCopyVerse = async (book: BookMeta, verse: Verse) => {
    const lines = [`${shortOf(book)} ${verse.ch}:${verse.vs}`, verse.en, verse.he];
    if (app.settings.rashi && !app.settings.simpleMode) {
      if (verse.re) lines.push(`Rashi: ${verse.re}`);
      if (verse.rh) lines.push(verse.rh);
    }
    const text = lines.filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      app.showToast('Copied · הועתק');
    } catch {
      app.showToast('Copy failed in this browser');
    }
  };

  const handleShareImage = (book: BookMeta, verse: Verse) => {
    exportVerseAsPng(
      book,
      verse,
      (ok) => {
        app.showToast(ok ? 'Image saved · נשמר' : 'Could not generate image');
      },
      app.settings.colorScheme
    );
  };

  const handleChangeColorScheme = (colorScheme: ColorSchemeId) => {
    app.updateSettings({ colorScheme });
    const scheme = getColorScheme(colorScheme);
    app.showToast(`Theme: ${scheme.name} · ${scheme.hebrew}`);
  };

  const handleShareChapter = async () => {
    const link = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${app.readBookName} ${app.readChapter} · Pocket Tanach`,
          url: link,
        });
        return;
      }
      await navigator.clipboard.writeText(link);
      app.showToast('Chapter link copied · הועתק');
    } catch {
      app.showToast('Link ready in address bar');
    }
  };

  const activeReadBook = app.meta
    ? findBook(app.meta.books, app.readBookName)
    : undefined;
  const mobileContextTitle = `${
    activeReadBook ? shortOf(activeReadBook) : app.readBookName.split(' (')[0]
  } ${app.readChapter}`;

  const isFocusReading = app.view === 'read' && app.settings.focusMode;

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink transition-colors">
      {!isFocusReading && (
        <>
          <TopBar
            view={app.view}
            savedCount={savedCount}
            mobileContextTitle={mobileContextTitle}
            isOfflineReady={pwa.isFullyCached}
            colorScheme={app.settings.colorScheme}
            onChangeColorScheme={handleChangeColorScheme}
            onSelectTab={app.switchTab}
            onOpenSettings={() => app.setSettingsOpen(true)}
            onOpenTour={() => app.setTourOpen(true)}
            onOpenOffline={() => setOfflineOpen(true)}
          />

          <OfflineBanner isOnline={pwa.isOnline} isFullyCached={pwa.isFullyCached} />
        </>
      )}

      <main
        className={`mx-auto px-3.5 sm:px-4 md:px-6 ${
          isFocusReading
            ? 'max-w-4xl pt-5 pb-20 md:pt-8 md:pb-16'
            : 'max-w-6xl pt-4 pb-28 sm:pt-5 md:pt-7 md:pb-14'
        }`}
      >
        {app.metaError ? (
          <div className="rounded-2xl border border-[#A33333]/30 bg-surface p-6 text-center">
            <p className="font-display text-lg font-semibold text-[#A33333] dark:text-[#E08080]">
              Unable to load Tanach data
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {app.metaError}
            </p>
          </div>
        ) : (
          <>
            {app.view === 'search' && (
              <SearchView
                meta={app.meta}
                dailyVerse={app.dailyVerse}
                xrefs={app.xrefs}
                settings={app.settings}
                bookmarks={app.bookmarks}
                highlights={app.highlights}
                notes={app.notes}
                recentReads={app.recentReads}
                onClearRecentReads={app.clearRecentReads}
                searchHistory={app.searchHistory}
                onRecordSearchHistory={app.recordSearchHistory}
                onRemoveSearchHistoryItem={app.removeSearchHistoryItem}
                onClearSearchHistory={app.clearSearchHistory}
                onUpdateSettings={app.updateSettings}
                onToggleBookmark={app.toggleBookmark}
                onSetHighlight={app.setVerseHighlight}
                onSaveNote={app.saveVerseNote}
                onCopyVerse={handleCopyVerse}
                onShareImage={handleShareImage}
                onOpenChapter={app.openChapter}
                onSelectGlossaryTerm={app.setGlossaryTerm}
                onOpenTour={() => app.setTourOpen(true)}
                onShowToast={app.showToast}
              />
            )}

            {app.view === 'read' && (
              <ReadView
                meta={app.meta}
                bookName={app.readBookName}
                chapter={app.readChapter}
                verses={app.chapterVerses}
                loading={app.chapterLoading}
                scrollTargetVerse={app.scrollTargetVerse}
                onClearScrollTarget={() => app.setScrollTargetVerse(null)}
                xrefs={app.xrefs}
                settings={app.settings}
                bookmarks={app.bookmarks}
                highlights={app.highlights}
                notes={app.notes}
                progress={app.progress}
                recentReads={app.recentReads}
                audioPlaying={app.audioPlaying}
                speakingVerse={app.speakingVerse}
                onUpdateSettings={app.updateSettings}
                onOpenChapter={app.openChapter}
                onToggleBookmark={app.toggleBookmark}
                onSetHighlight={app.setVerseHighlight}
                onSaveNote={app.saveVerseNote}
                onCopyVerse={handleCopyVerse}
                onShareImage={handleShareImage}
                onToggleChapterDone={app.toggleChapterDone}
                onToggleAudio={app.toggleAudio}
                onStopAudio={app.stopAudio}
                onShareChapter={handleShareChapter}
                onSelectGlossaryTerm={app.setGlossaryTerm}
              />
            )}

            {app.view === 'saved' && (
              <SavedView
                meta={app.meta}
                bookmarks={app.bookmarks}
                highlights={app.highlights}
                notes={app.notes}
                xrefs={app.xrefs}
                settings={app.settings}
                onToggleBookmark={app.toggleBookmark}
                onSetHighlight={app.setVerseHighlight}
                onSaveNote={app.saveVerseNote}
                onClearAll={app.clearAllBookmarks}
                onClearAllNotes={app.clearAllNotes}
                onImportBookmarks={app.importBookmarksJson}
                onImportNotes={app.importNotesJson}
                onCopyVerse={handleCopyVerse}
                onShareImage={handleShareImage}
                onOpenChapter={app.openChapter}
                onSelectGlossaryTerm={app.setGlossaryTerm}
                onShowToast={app.showToast}
              />
            )}

            {app.view === 'progress' && (
              <ProgressView
                meta={app.meta}
                progress={app.progress}
                activePlanId={app.activePlanId}
                planStart={app.planStart}
                onStartPlan={app.startPlan}
                onStopPlan={app.stopPlan}
                onOpenChapter={app.openChapter}
              />
            )}
          </>
        )}

        <footer className="no-print mt-12 border-t border-line pt-6 text-center text-xs text-ink-muted">
          {app.meta && <p>{app.meta.source}</p>}
          <p className="mt-1">
            Glossary definitions adapted from the{' '}
            <a
              href="https://www.chabad.org/search/glossary.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted underline-offset-4 hover:text-ink"
            >
              Chabad.org Glossary · Jewish Knowledge Base
            </a>
          </p>
        </footer>
      </main>

      {!isFocusReading && (
        <BottomNav
          view={app.view}
          savedCount={savedCount}
          onSelectTab={app.switchTab}
        />
      )}

      {/* Compact Focus Mode Controls (exit focus or open Display settings) */}
      {isFocusReading && (
        <div className="no-print fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-4 z-30 flex items-center gap-1.5 md:bottom-6">
          <button
            type="button"
            onClick={() => {
              app.updateSettings({ focusMode: false });
              app.showToast('Focus Mode off');
            }}
            aria-label="Exit Focus Mode"
            className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-line bg-surface/92 px-3.5 text-xs font-semibold whitespace-nowrap text-ink shadow-md backdrop-blur-md transition-all hover:border-accent active:scale-95"
          >
            <Minimize2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Exit focus</span>
          </button>
          <button
            type="button"
            onClick={() => app.setSettingsOpen(true)}
            aria-label="Reading and display settings"
            title="Reading & display settings"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-line bg-surface/92 text-ink shadow-md backdrop-blur-md transition-all hover:border-accent active:scale-95"
          >
            <SlidersHorizontal className="h-4 w-4 text-accent" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Back to top floating button (positioned cleanly above BottomNav on mobile) */}
      {showToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className={`no-print fixed right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-md transition-transform hover:scale-105 active:scale-95 md:bottom-6 ${
            isFocusReading
              ? 'bottom-[calc(1rem+env(safe-area-inset-bottom,0px))]'
              : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Toast Notification */}
      {app.toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium whitespace-nowrap text-canvas shadow-lg md:bottom-6 ${
            isFocusReading
              ? 'bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))]'
              : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          {app.toastMsg}
        </div>
      )}

      <SettingsSheet
        open={app.settingsOpen}
        settings={app.settings}
        isOfflineReady={pwa.isFullyCached}
        onClose={() => app.setSettingsOpen(false)}
        onUpdateSettings={app.updateSettings}
        onOpenTour={() => app.setTourOpen(true)}
        onOpenTutorial={() => setTutorialModalOpen(true)}
        onOpenOffline={() => setOfflineOpen(true)}
      />

      <OfflineSheet
        open={offlineOpen}
        pwa={pwa}
        onClose={() => setOfflineOpen(false)}
        onShowToast={app.showToast}
      />

      <GlossaryModal
        term={app.glossaryTerm}
        onClose={() => app.setGlossaryTerm(null)}
      />

      <BeginnerTour
        open={app.tourOpen}
        currentView={app.view}
        settings={app.settings}
        onUpdateSettings={app.updateSettings}
        onSelectTab={app.switchTab}
        onOpenChapter={app.openChapter}
        onStartPlan={app.startPlan}
        onClose={() => app.setTourOpen(false)}
        onShowToast={app.showToast}
      />

      <OnboardingTour
        open={tutorialModalOpen}
        settings={app.settings}
        pwa={pwa}
        onUpdateSettings={app.updateSettings}
        onClose={() => setTutorialModalOpen(false)}
        onOpenChapter={app.openChapter}
        onStartPlan={app.startPlan}
        onSelectTab={app.switchTab}
        onOpenOffline={() => setOfflineOpen(true)}
      />
    </div>
  );
}
