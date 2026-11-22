import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { BookMeta, Verse } from './types';
import { findBook, shortOf } from './data/glossary';
import { exportVerseAsPng } from './data/tanachStore';
import { useTanachApp } from './hooks/useTanachApp';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { SearchView } from './components/SearchView';
import { ReadView } from './components/ReadView';
import { SavedView } from './components/SavedView';
import { ProgressView } from './components/ProgressView';
import { SettingsSheet } from './components/SettingsSheet';
import { GlossaryModal } from './components/GlossaryModal';
import { OnboardingTour } from './components/OnboardingTour';

export default function App() {
  const app = useTanachApp();
  const [showToTop, setShowToTop] = useState(false);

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
    exportVerseAsPng(book, verse, (ok) => {
      app.showToast(ok ? 'Image saved · נשמר' : 'Could not generate image');
    });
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

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF8F3] text-[#1C1915] transition-colors dark:bg-[#14120E] dark:text-[#EFE9DC]">
      <TopBar
        view={app.view}
        savedCount={savedCount}
        mobileContextTitle={mobileContextTitle}
        onSelectTab={app.switchTab}
        onOpenSettings={() => app.setSettingsOpen(true)}
        onOpenTour={() => app.setTourOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-3.5 pt-4 pb-28 sm:px-4 sm:pt-5 md:px-6 md:pt-7 md:pb-14">
        {app.metaError ? (
          <div className="rounded-2xl border border-[#A33333]/30 bg-white p-6 text-center dark:bg-[#1D1A14]">
            <p className="font-display text-lg font-semibold text-[#A33333] dark:text-[#E08080]">
              Unable to load Tanach data
            </p>
            <p className="mt-1 text-sm text-[#645D52] dark:text-[#A99F8C]">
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

        <footer className="no-print mt-12 border-t border-[#E6E1D6] pt-6 text-center text-xs text-[#645D52] dark:border-[#332E24] dark:text-[#A99F8C]">
          {app.meta && <p>{app.meta.source}</p>}
          <p className="mt-1">
            Glossary definitions adapted from the{' '}
            <a
              href="https://www.chabad.org/search/glossary.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted underline-offset-4 hover:text-[#1C1915] dark:hover:text-[#EFE9DC]"
            >
              Chabad.org Glossary · Jewish Knowledge Base
            </a>
          </p>
        </footer>
      </main>

      <BottomNav
        view={app.view}
        savedCount={savedCount}
        onSelectTab={app.switchTab}
      />

      {/* Back to top floating button (positioned cleanly above BottomNav on mobile) */}
      {showToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="no-print fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6E1D6] bg-white text-[#1C1915] shadow-md transition-transform hover:scale-105 active:scale-95 md:bottom-6 dark:border-[#332E24] dark:bg-[#1D1A14] dark:text-[#EFE9DC]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Toast Notification */}
      {app.toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1C1915] px-4 py-2 text-xs font-medium whitespace-nowrap text-[#FAF8F3] shadow-lg md:bottom-6 dark:bg-[#EFE9DC] dark:text-[#14120E]"
        >
          {app.toastMsg}
        </div>
      )}

      <SettingsSheet
        open={app.settingsOpen}
        settings={app.settings}
        onClose={() => app.setSettingsOpen(false)}
        onUpdateSettings={app.updateSettings}
        onOpenTour={() => app.setTourOpen(true)}
      />

      <GlossaryModal
        term={app.glossaryTerm}
        onClose={() => app.setGlossaryTerm(null)}
      />

      <OnboardingTour
        open={app.tourOpen}
        settings={app.settings}
        onUpdateSettings={app.updateSettings}
        onClose={() => app.setTourOpen(false)}
        onOpenChapter={app.openChapter}
        onStartPlan={app.startPlan}
        onSelectTab={app.switchTab}
      />
    </div>
  );
}
