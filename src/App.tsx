import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sidebar } from './components/layout/Sidebar';
import { WindowTitleBar } from './components/layout/WindowTitleBar';
import { CommandQuickModal } from './components/ui/CommandQuickModal';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { FloatingNotePreview, FloatingNoteWindow } from './components/ui/FloatingNotePreview';
import { CalendarView } from './components/views/CalendarView';
import { DailyPlannerView } from './components/views/DailyPlannerView';
import { FocusView } from './components/views/FocusView';
import { HomeView } from './components/views/HomeView';
import { NotesLibraryView } from './components/views/NotesLibraryView';
import { SettingsView } from './components/views/SettingsView';
import { TasksView } from './components/views/TasksView';
import { WidgetsView } from './components/views/WidgetsView';
import { useNookStore } from './store/useNookStore';

export default function App() {
  const activeSection = useNookStore((s) => s.activeSection);
  const settings = useNookStore((s) => s.settings);
  const focusRunning = useNookStore((s) => s.focusRunning);
  const tickFocusTimer = useNookStore((s) => s.tickFocusTimer);
  const openQuickModal = useNookStore((s) => s.openQuickModal);
  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const notes = useNookStore((s) => s.notes);
  const toast = useNookStore((s) => s.toast);

  const [hashRoute, setHashRoute] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash : ''
  );

  useEffect(() => {
    const onHashChange = () => setHashRoute(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const floatingNoteMatch = hashRoute.match(/^#\/floating-note\/([^/?#]+)/);
  const standaloneNoteId = floatingNoteMatch ? decodeURIComponent(floatingNoteMatch[1]) : null;
  const standaloneNote = standaloneNoteId
    ? notes.find((n) => n.id === standaloneNoteId) ?? null
    : null;

  useEffect(() => {
    if (standaloneNoteId) {
      document.documentElement.style.backgroundColor = 'transparent';
      document.body.style.backgroundColor = 'transparent';
    } else {
      document.documentElement.style.backgroundColor = '';
      document.body.style.backgroundColor = '';
    }
  }, [standaloneNoteId]);

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDark =
    settings.theme === 'dark' || (settings.theme === 'system' && systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Apply chosen font family cleanly on root
  useEffect(() => {
    const body = document.body;
    if (settings.fontFamily === 'dm-sans') {
      body.style.fontFamily = '"DM Sans", system-ui, sans-serif';
    } else if (settings.fontFamily === 'system') {
      body.style.fontFamily = '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
    } else {
      body.style.fontFamily = '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    }
  }, [settings.fontFamily]);

  // Global Pomodoro interval ticker
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      tickFocusTimer();
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, tickFocusTimer]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openQuickModal('note');
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        openQuickModal('task');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '3') {
        e.preventDefault();
        setActiveSection('tasks');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openQuickModal, setActiveSection]);

  const transitionDuration =
    settings.animationIntensity === 'none'
      ? 0
      : settings.animationIntensity === 'reduced'
        ? 0.08
        : 0.16;

  if (standaloneNote) {
    return (
      <div className="h-screen w-screen overflow-visible bg-transparent">
        <FloatingNoteWindow note={standaloneNote} isDark={isDark} standalone />
      </div>
    );
  }

  const renderView = () => {
    switch (activeSection) {
      case 'home':
        return <HomeView isDark={isDark} />;
      case 'notes':
        return <NotesLibraryView isDark={isDark} />;
      case 'tasks':
        return <TasksView />;
      case 'planner':
        return <DailyPlannerView isDark={isDark} />;
      case 'calendar':
        return <CalendarView />;
      case 'focus':
        return <FocusView />;
      case 'widgets':
        return <WidgetsView isDark={isDark} />;
      case 'settings':
        return <SettingsView isDark={isDark} />;
      default:
        return <HomeView isDark={isDark} />;
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F8F5EF] dark:bg-[#161923] text-[#202432] dark:text-[#F5F2EB]">
      <WindowTitleBar isDark={isDark} />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto nook-scrollbar">
          <div
            className={`mx-auto max-w-[1260px] ${
              settings.compactLayout ? 'p-4 sm:p-5' : 'p-5 sm:p-8'
            }`}
          >
            <ErrorBoundary>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, y: transitionDuration === 0 ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: transitionDuration }}
                >
                  {renderView()}
                </motion.div>
              </AnimatePresence>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <CommandQuickModal isDark={isDark} />
      <FloatingNotePreview isDark={isDark} />

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="fixed bottom-5 right-5 z-50 rounded-[14px] border border-black/10 dark:border-white/10 bg-[#202432] dark:bg-[#F5F2EB] px-4 py-2.5 text-xs font-medium text-[#F8F5EF] dark:text-[#202432] nook-shadow-float"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
