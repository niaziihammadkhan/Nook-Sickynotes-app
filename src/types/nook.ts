export type NavSection =
  | 'home'
  | 'notes'
  | 'tasks'
  | 'planner'
  | 'calendar'
  | 'focus'
  | 'widgets'
  | 'settings';

export type PastelColorKey =
  | 'butter'
  | 'blush'
  | 'sage'
  | 'lavender'
  | 'sky'
  | 'peach'
  | 'cream';

export type NoteStyle = 'pinned' | 'paper' | 'taped' | 'paperclip';

export type NoteMode = 'text' | 'checklist' | 'bullets' | 'numbered';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  mode: NoteMode;
  style: NoteStyle;
  checklistItems: ChecklistItem[];
  color: PastelColorKey;
  category: string;
  labels: string[];
  pinned: boolean;
  archived: boolean;
  isFloating: boolean;
  alwaysOnTop: boolean;
  width: number;
  height: number;
  floatingX: number;
  floatingY: number;
  reminderAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';
export type TaskFilterView = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed';
export type TaskLayoutMode = 'list' | 'board';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null; // YYYY-MM-DD
  dueTime: string | null; // HH:mm
  priority: TaskPriority;
  category: string;
  labels: string[];
  completed: boolean;
  completedAt: string | null;
  recurrence: TaskRecurrence;
  reminderAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  targetType: 'task' | 'note' | 'custom';
  targetId: string | null;
  remindAt: string;
  recurrence: TaskRecurrence;
  snoozedUntil: string | null;
  dismissed: boolean;
  createdAt: string;
}

export type FocusMode = 'focus' | 'short_break' | 'long_break';

export interface FocusSession {
  id: string;
  mode: FocusMode;
  durationMinutes: number;
  label: string;
  linkedTaskId: string | null;
  completedAt: string;
}

export type WidgetType =
  | 'quick_note'
  | 'task_checklist'
  | 'clock'
  | 'calendar'
  | 'focus_timer'
  | 'daily_progress';

export interface DesktopWidget {
  id: string;
  type: WidgetType;
  title: string;
  description: string;
  isOpen: boolean;
  alwaysOnTop: boolean;
  accentColor: PastelColorKey;
  opacity: number;
  x: number;
  y: number;
  width: number;
  height: number;
  linkedNoteId?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type FontChoice = 'plus-jakarta' | 'dm-sans' | 'system';
export type AnimationIntensity = 'full' | 'reduced' | 'none';

export interface AppSettings {
  userName: string;
  theme: ThemeMode;
  accentColor: PastelColorKey;
  defaultNoteColor: PastelColorKey;
  defaultNoteStyle: NoteStyle;
  fontFamily: FontChoice;
  windowTransparency: number;
  animationIntensity: AnimationIntensity;
  compactLayout: boolean;
  launchOnStartup: boolean;
  minimizeToTray: boolean;
  startMinimized: boolean;
  defaultAlwaysOnTop: boolean;
  notificationsEnabled: boolean;
  notificationSound: boolean;
  reminderLeadMinutes: number;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  shortcuts: {
    quickNote: string;
    quickTask: string;
    toggleDashboard: string;
    openTasks: string;
  };
}

export interface NookDesktopBridge {
  isElectron: boolean;
  platform: string;
  getAppVersion: () => Promise<string>;
  windowControls: {
    minimize: () => Promise<void>;
    maximizeToggle: () => Promise<void>;
    close: () => Promise<void>;
  };
  floatingNotes: {
    open: (noteId: string, bounds: { x: number; y: number; width: number; height: number; alwaysOnTop: boolean }) => Promise<void>;
    close: (noteId: string) => Promise<void>;
    setAlwaysOnTop: (noteId: string, alwaysOnTop: boolean) => Promise<void>;
  };
  widgets: {
    open: (widgetId: string) => Promise<void>;
    close: (widgetId: string) => Promise<void>;
  };
  notifications: {
    sendTest: (title: string, body: string) => Promise<void>;
  };
}

declare global {
  interface Window {
    nookAPI?: NookDesktopBridge;
  }
}
