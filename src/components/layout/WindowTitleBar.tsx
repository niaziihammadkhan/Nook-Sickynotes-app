import {
  Minus,
  Maximize2,
  X,
  Search,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { NavSection } from '../../types/nook';

const SECTION_LABELS: Record<NavSection, string> = {
  home: 'Home',
  notes: 'My Notes',
  tasks: 'Tasks',
  planner: 'Daily Planner',
  calendar: 'Calendar',
  focus: 'Focus',
  widgets: 'Widgets',
  settings: 'Settings',
};

export function WindowTitleBar({ isDark }: { isDark: boolean }) {
  const activeSection = useNookStore((s) => s.activeSection);
  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const globalSearch = useNookStore((s) => s.globalSearch);
  const setGlobalSearch = useNookStore((s) => s.setGlobalSearch);
  const setNoteSearch = useNookStore((s) => s.setNoteSearch);
  const setTaskSearch = useNookStore((s) => s.setTaskSearch);
  const openQuickModal = useNookStore((s) => s.openQuickModal);
  const settings = useNookStore((s) => s.settings);
  const updateSettings = useNookStore((s) => s.updateSettings);
  const showToast = useNookStore((s) => s.showToast);

  const accentSwatch = PASTEL_PALETTE[settings.accentColor];

  const handleSearchChange = (value: string) => {
    setGlobalSearch(value);
    setNoteSearch(value);
    setTaskSearch(value);
  };

  const handleToggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const handleMinimize = () => {
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.windowControls.minimize();
    } else {
      showToast('Window minimize connects to native Electron frame on Windows');
    }
  };

  const handleMaximize = () => {
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.windowControls.maximizeToggle();
    } else {
      showToast('Window maximize connects to native Electron frame on Windows');
    }
  };

  const handleClose = () => {
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.windowControls.close();
    } else {
      showToast(
        settings.minimizeToTray
          ? 'Minimized to Windows system tray (preview mode)'
          : 'Close action connects to Electron window'
      );
    }
  };

  return (
    <header
      className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-black/[0.07] dark:border-white/[0.08] bg-[#F8F5EF]/90 dark:bg-[#161923]/95 px-4 select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* Left: Nook wordmark + active section breadcrumb */}
      <div
        className="flex items-center gap-3 min-w-0"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={() => setActiveSection('home')}
          className="flex items-center gap-2.5 rounded-[10px] py-1 pr-2 text-left transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
        >
          <span
            style={{ backgroundColor: accentSwatch.hex }}
            className="flex h-6 w-6 items-center justify-center rounded-[8px] border border-black/10 text-xs font-bold text-[#202432] shadow-2xs"
          >
            N
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
            Nook
          </span>
        </button>
        <span className="text-xs text-[#5B6172]/50 dark:text-[#A2A9BD]/40" aria-hidden="true">
          /
        </span>
        <span className="truncate text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD]">
          {SECTION_LABELS[activeSection]}
        </span>
      </div>

      {/* Center: Global search across notes and tasks */}
      <div
        className="hidden sm:flex flex-1 max-w-md items-center"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5B6172] dark:text-[#A2A9BD]" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search notes or tasks..."
            aria-label="Search notes or tasks"
            className="h-8 w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] pl-8 pr-3 text-xs text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/65 dark:placeholder:text-[#A2A9BD]/60 focus:outline-none focus:ring-2 focus:ring-[#202432]/15 dark:focus:ring-[#F6D88B]/30"
          />
        </div>
      </div>

      {/* Right: Quick add, Theme switch, Windows frame buttons */}
      <div
        className="flex items-center gap-1.5 shrink-0"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={() => openQuickModal('note')}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#202432] dark:bg-[#F6D88B] px-3 py-1.5 text-xs font-medium text-[#F8F5EF] dark:text-[#202432] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          New
        </button>

        <button
          type="button"
          onClick={handleToggleTheme}
          title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
          aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
          className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="ml-1 hidden md:flex items-center border-l border-black/[0.08] dark:border-white/[0.08] pl-1.5">
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize window"
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleMaximize}
            aria-label="Maximize window"
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close window"
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-[#DC2626]/15 hover:text-[#DC2626]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
