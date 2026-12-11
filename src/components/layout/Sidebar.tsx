import {
  Home,
  StickyNote,
  CheckSquare,
  Calendar,
  Timer,
  LayoutGrid,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { NavSection } from '../../types/nook';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'notes', label: 'My Notes', icon: StickyNote },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const activeSection = useNookStore((s) => s.activeSection);
  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const sidebarCollapsed = useNookStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useNookStore((s) => s.toggleSidebar);
  const notes = useNookStore((s) => s.notes);
  const tasks = useNookStore((s) => s.tasks);
  const widgets = useNookStore((s) => s.widgets);
  const settings = useNookStore((s) => s.settings);

  const accent = PASTEL_PALETTE[settings.accentColor];
  const activeNotesCount = notes.filter((n) => !n.archived).length;
  const openTasksCount = tasks.filter((t) => !t.completed).length;
  const activeWidgetsCount = widgets.filter((w) => w.isOpen).length;

  const getCountFor = (id: NavSection): number | null => {
    if (id === 'notes') return activeNotesCount;
    if (id === 'tasks') return openTasksCount;
    if (id === 'widgets') return activeWidgetsCount;
    return null;
  };

  const compact = settings.compactLayout;

  return (
    <aside
      className={`flex shrink-0 flex-col justify-between border-r border-black/[0.07] dark:border-white/[0.08] bg-[#F8F5EF] dark:bg-[#161923] transition-[width] duration-200 ${
        sidebarCollapsed ? 'w-[68px]' : compact ? 'w-[208px]' : 'w-[236px]'
      }`}
    >
      <div className={compact ? 'p-2.5' : 'p-3.5'}>
        <div className="mb-3 flex items-center justify-between px-2">
          {!sidebarCollapsed && (
            <span className="text-[11px] font-medium tracking-wide text-[#5B6172] dark:text-[#A2A9BD]">
              Workspace
            </span>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-7 w-7 items-center justify-center rounded-[9px] text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeSection === item.id ||
              (item.id === 'home' && activeSection === 'planner');
            const count = getCountFor(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                style={
                  isActive
                    ? {
                        backgroundColor: accent.hex,
                        color: '#202432',
                      }
                    : undefined
                }
                className={`group flex w-full items-center justify-between rounded-[14px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#202432]/30 dark:focus-visible:ring-[#F6D88B]/40 ${
                  sidebarCollapsed ? 'justify-center px-2 py-2.5' : compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'font-semibold shadow-2xs'
                    : 'font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.045] dark:hover:bg-white/[0.06] hover:text-[#202432] dark:hover:text-[#F5F2EB]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="truncate text-sm whitespace-nowrap">{item.label}</span>
                  )}
                </span>
                {!sidebarCollapsed && count !== null && (
                  <span
                    className={`tabular-nums text-xs ${
                      isActive
                        ? 'text-[#202432]/75 font-semibold'
                        : 'text-[#5B6172]/75 dark:text-[#A2A9BD]/75'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {!sidebarCollapsed && (
        <div className="p-3.5 border-t border-black/[0.06] dark:border-white/[0.07]">
          <button
            type="button"
            onClick={() => setActiveSection('planner')}
            className="w-full rounded-[16px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-3.5 text-left transition-transform duration-150 hover:-translate-y-0.5 nook-shadow-sm"
          >
            <p className="text-xs font-semibold text-[#202432] dark:text-[#F5F2EB]">
              Daily Planner
            </p>
            <p className="mt-0.5 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              Plan today’s schedule & notes
            </p>
          </button>
        </div>
      )}
    </aside>
  );
}
