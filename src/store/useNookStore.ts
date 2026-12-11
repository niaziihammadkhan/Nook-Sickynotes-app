import { create } from 'zustand';
import {
  INITIAL_FOCUS_SESSIONS,
  INITIAL_NOTES,
  INITIAL_REMINDERS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
  INITIAL_WIDGETS,
} from '../data/mockData';
import {
  AppSettings,
  ChecklistItem,
  DesktopWidget,
  FocusMode,
  FocusSession,
  NavSection,
  Note,
  NoteMode,
  NoteStyle,
  PastelColorKey,
  Reminder,
  Task,
  TaskFilterView,
  TaskLayoutMode,
  TaskPriority,
  TaskRecurrence,
} from '../types/nook';
import { getTodayIso } from '../utils/dateUtils';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface QuickModalState {
  open: boolean;
  tab: 'note' | 'task';
  presetDate?: string | null;
}

export interface ToastNotice {
  id: string;
  message: string;
}

interface NookState {
  activeSection: NavSection;
  sidebarCollapsed: boolean;
  globalSearch: string;

  notes: Note[];
  selectedNoteId: string | null;
  noteSearch: string;
  noteCategoryFilter: string;
  showArchivedNotes: boolean;
  openFloatingNoteIds: string[];

  tasks: Task[];
  taskFilterView: TaskFilterView;
  taskLayoutMode: TaskLayoutMode;
  taskCategoryFilter: string;
  taskSearch: string;
  selectedTaskId: string | null;

  plannerQuickScratch: string;

  reminders: Reminder[];

  focusMode: FocusMode;
  focusSecondsRemaining: number;
  focusRunning: boolean;
  focusCycleCount: number;
  focusLinkedTaskId: string | null;
  focusSessions: FocusSession[];

  widgets: DesktopWidget[];
  settings: AppSettings;

  quickModal: QuickModalState;
  toast: ToastNotice | null;

  // Navigation & UI actions
  setActiveSection: (section: NavSection) => void;
  toggleSidebar: () => void;
  setGlobalSearch: (query: string) => void;
  openQuickModal: (tab: 'note' | 'task', presetDate?: string | null) => void;
  closeQuickModal: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;

  // Notes actions
  selectNote: (id: string | null) => void;
  setNoteSearch: (q: string) => void;
  setNoteCategoryFilter: (cat: string) => void;
  setShowArchivedNotes: (show: boolean) => void;
  createNote: (partial?: Partial<Note>) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  duplicateNote: (id: string) => Note | null;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
  toggleArchiveNote: (id: string) => void;
  toggleNoteChecklistItem: (noteId: string, itemId: string) => void;
  addNoteChecklistItem: (noteId: string, text: string) => void;
  removeNoteChecklistItem: (noteId: string, itemId: string) => void;
  openFloatingNote: (id: string) => void;
  closeFloatingNote: (id: string) => void;
  updateFloatingNoteBounds: (
    id: string,
    bounds: Partial<Pick<Note, 'floatingX' | 'floatingY' | 'width' | 'height' | 'alwaysOnTop'>>
  ) => void;

  // Tasks actions
  setTaskFilterView: (view: TaskFilterView) => void;
  setTaskLayoutMode: (mode: TaskLayoutMode) => void;
  setTaskCategoryFilter: (cat: string) => void;
  setTaskSearch: (q: string) => void;
  selectTask: (id: string | null) => void;
  createTask: (input: {
    title: string;
    description?: string;
    dueDate?: string | null;
    dueTime?: string | null;
    priority?: TaskPriority;
    category?: string;
    labels?: string[];
    recurrence?: TaskRecurrence;
    reminderAt?: string | null;
  }) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;

  // Planner actions
  setPlannerQuickScratch: (text: string) => void;

  // Reminders actions
  createReminder: (input: {
    title: string;
    targetType: Reminder['targetType'];
    targetId?: string | null;
    remindAt: string;
    recurrence?: TaskRecurrence;
  }) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  dismissReminder: (id: string) => void;

  // Focus timer actions
  setFocusMode: (mode: FocusMode) => void;
  setFocusRunning: (running: boolean) => void;
  tickFocusTimer: () => void;
  resetFocusTimer: () => void;
  setFocusLinkedTaskId: (taskId: string | null) => void;
  completeCurrentFocusSession: () => void;

  // Widgets actions
  toggleWidgetOpen: (id: string) => void;
  updateWidgetConfig: (id: string, patch: Partial<DesktopWidget>) => void;

  // Settings & data actions
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
  importWorkspaceSnapshot: (jsonRaw: string) => { ok: boolean; error?: string };
}

export const useNookStore = create<NookState>((set, get) => ({
  activeSection: 'home',
  sidebarCollapsed: false,
  globalSearch: '',

  notes: INITIAL_NOTES,
  selectedNoteId: INITIAL_NOTES[0].id,
  noteSearch: '',
  noteCategoryFilter: 'All',
  showArchivedNotes: false,
  openFloatingNoteIds: ['note-studio-sprint'],

  tasks: INITIAL_TASKS,
  taskFilterView: 'today',
  taskLayoutMode: 'list',
  taskCategoryFilter: 'All',
  taskSearch: '',
  selectedTaskId: null,

  plannerQuickScratch:
    'Keep the afternoon block open for design polish. Step away for a 10-minute walk around 4 PM.',

  reminders: INITIAL_REMINDERS,

  focusMode: 'focus',
  focusSecondsRemaining: INITIAL_SETTINGS.focusMinutes * 60,
  focusRunning: false,
  focusCycleCount: 2,
  focusLinkedTaskId: 'task-1',
  focusSessions: INITIAL_FOCUS_SESSIONS,

  widgets: INITIAL_WIDGETS,
  settings: INITIAL_SETTINGS,

  quickModal: { open: false, tab: 'note', presetDate: null },
  toast: null,

  setActiveSection: (section) => set({ activeSection: section }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setGlobalSearch: (globalSearch) => set({ globalSearch }),
  openQuickModal: (tab, presetDate = null) =>
    set({ quickModal: { open: true, tab, presetDate } }),
  closeQuickModal: () =>
    set({ quickModal: { open: false, tab: 'note', presetDate: null } }),
  showToast: (message) => {
    const id = createId('toast');
    set({ toast: { id, message } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 2800);
  },
  clearToast: () => set({ toast: null }),

  selectNote: (selectedNoteId) => set({ selectedNoteId }),
  setNoteSearch: (noteSearch) => set({ noteSearch }),
  setNoteCategoryFilter: (noteCategoryFilter) => set({ noteCategoryFilter }),
  setShowArchivedNotes: (showArchivedNotes) => set({ showArchivedNotes }),

  createNote: (partial) => {
    const { settings } = get();
    const now = new Date().toISOString();
    const note: Note = {
      id: createId('note'),
      title: partial?.title ?? 'Untitled note',
      body: partial?.body ?? '',
      mode: (partial?.mode ?? 'text') as NoteMode,
      style: (partial?.style ?? settings.defaultNoteStyle) as NoteStyle,
      checklistItems: partial?.checklistItems ?? [],
      color: (partial?.color ?? settings.defaultNoteColor) as PastelColorKey,
      category: partial?.category ?? 'Personal',
      labels: partial?.labels ?? [],
      pinned: partial?.pinned ?? false,
      archived: false,
      isFloating: partial?.isFloating ?? false,
      alwaysOnTop: partial?.alwaysOnTop ?? settings.defaultAlwaysOnTop,
      width: partial?.width ?? 310,
      height: partial?.height ?? 300,
      floatingX: partial?.floatingX ?? 760,
      floatingY: partial?.floatingY ?? 130,
      reminderAt: partial?.reminderAt ?? null,
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({
      notes: [note, ...s.notes],
      selectedNoteId: note.id,
      showArchivedNotes: false,
    }));
    return note;
  },

  updateNote: (id, patch) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    })),

  duplicateNote: (id) => {
    const source = get().notes.find((n) => n.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: Note = {
      ...source,
      id: createId('note'),
      title: `${source.title} (Copy)`,
      pinned: false,
      isFloating: false,
      checklistItems: source.checklistItems.map((c) => ({ ...c, id: createId('chk') })),
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({
      notes: [copy, ...s.notes],
      selectedNoteId: copy.id,
    }));
    get().showToast('Note duplicated');
    return copy;
  },

  deleteNote: (id) =>
    set((s) => {
      const remaining = s.notes.filter((n) => n.id !== id);
      return {
        notes: remaining,
        openFloatingNoteIds: s.openFloatingNoteIds.filter((fid) => fid !== id),
        selectedNoteId:
          s.selectedNoteId === id ? (remaining[0]?.id ?? null) : s.selectedNoteId,
      };
    }),

  togglePinNote: (id) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n
      ),
    })),

  toggleArchiveNote: (id) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id
          ? {
              ...n,
              archived: !n.archived,
              pinned: !n.archived ? false : n.pinned,
              updatedAt: new Date().toISOString(),
            }
          : n
      ),
    })),

  toggleNoteChecklistItem: (noteId, itemId) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === noteId
          ? {
              ...n,
              updatedAt: new Date().toISOString(),
              checklistItems: n.checklistItems.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : n
      ),
    })),

  addNoteChecklistItem: (noteId, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const item: ChecklistItem = { id: createId('chk'), text: trimmed, checked: false };
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === noteId
          ? {
              ...n,
              updatedAt: new Date().toISOString(),
              checklistItems: [...n.checklistItems, item],
            }
          : n
      ),
    }));
  },

  removeNoteChecklistItem: (noteId, itemId) =>
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === noteId
          ? {
              ...n,
              updatedAt: new Date().toISOString(),
              checklistItems: n.checklistItems.filter((c) => c.id !== itemId),
            }
          : n
      ),
    })),

  openFloatingNote: (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.floatingNotes.open(id, {
        x: note.floatingX,
        y: note.floatingY,
        width: note.width,
        height: note.height,
        alwaysOnTop: note.alwaysOnTop,
      });
    }
    set((s) => ({
      openFloatingNoteIds: s.openFloatingNoteIds.includes(id)
        ? s.openFloatingNoteIds
        : [...s.openFloatingNoteIds, id],
      notes: s.notes.map((n) => (n.id === id ? { ...n, isFloating: true } : n)),
    }));
  },

  closeFloatingNote: (id) => {
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.floatingNotes.close(id);
    }
    set((s) => ({
      openFloatingNoteIds: s.openFloatingNoteIds.filter((fid) => fid !== id),
      notes: s.notes.map((n) => (n.id === id ? { ...n, isFloating: false } : n)),
    }));
  },

  updateFloatingNoteBounds: (id, bounds) =>
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, ...bounds } : n)),
    })),

  setTaskFilterView: (taskFilterView) => set({ taskFilterView }),
  setTaskLayoutMode: (taskLayoutMode) => set({ taskLayoutMode }),
  setTaskCategoryFilter: (taskCategoryFilter) => set({ taskCategoryFilter }),
  setTaskSearch: (taskSearch) => set({ taskSearch }),
  selectTask: (selectedTaskId) => set({ selectedTaskId }),

  createTask: (input) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: createId('task'),
      title: input.title.trim(),
      description: input.description?.trim() ?? '',
      dueDate: input.dueDate === undefined ? getTodayIso() : input.dueDate,
      dueTime: input.dueTime ?? null,
      priority: input.priority ?? 'medium',
      category: input.category ?? 'Work',
      labels: input.labels ?? [],
      completed: false,
      completedAt: null,
      recurrence: input.recurrence ?? 'none',
      reminderAt: input.reminderAt ?? null,
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({ tasks: [task, ...s.tasks] }));
    return task;
  },

  updateTask: (id, patch) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t
      ),
    })),

  toggleTaskComplete: (id) =>
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null,
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    })),

  deleteTask: (id) =>
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
    })),

  setPlannerQuickScratch: (plannerQuickScratch) => set({ plannerQuickScratch }),

  createReminder: (input) => {
    const rem: Reminder = {
      id: createId('rem'),
      title: input.title.trim(),
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      remindAt: input.remindAt,
      recurrence: input.recurrence ?? 'none',
      snoozedUntil: null,
      dismissed: false,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ reminders: [rem, ...s.reminders] }));
  },

  snoozeReminder: (id, minutes) => {
    const until = new Date(Date.now() + minutes * 60000).toISOString();
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, snoozedUntil: until } : r)),
    }));
    get().showToast(`Reminder snoozed for ${minutes} minutes`);
  },

  dismissReminder: (id) => {
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, dismissed: true } : r)),
    }));
    get().showToast('Reminder dismissed');
  },

  setFocusMode: (mode) => {
    const { settings } = get();
    const mins =
      mode === 'focus'
        ? settings.focusMinutes
        : mode === 'short_break'
          ? settings.shortBreakMinutes
          : settings.longBreakMinutes;
    set({
      focusMode: mode,
      focusSecondsRemaining: mins * 60,
      focusRunning: false,
    });
  },

  setFocusRunning: (focusRunning) => set({ focusRunning }),

  tickFocusTimer: () => {
    const { focusRunning, focusSecondsRemaining } = get();
    if (!focusRunning) return;
    if (focusSecondsRemaining <= 1) {
      get().completeCurrentFocusSession();
      return;
    }
    set({ focusSecondsRemaining: focusSecondsRemaining - 1 });
  },

  resetFocusTimer: () => {
    const { focusMode, settings } = get();
    const mins =
      focusMode === 'focus'
        ? settings.focusMinutes
        : focusMode === 'short_break'
          ? settings.shortBreakMinutes
          : settings.longBreakMinutes;
    set({ focusSecondsRemaining: mins * 60, focusRunning: false });
  },

  setFocusLinkedTaskId: (focusLinkedTaskId) => set({ focusLinkedTaskId }),

  completeCurrentFocusSession: () => {
    const { focusMode, settings, focusCycleCount, focusLinkedTaskId, tasks } = get();
    const durationMinutes =
      focusMode === 'focus'
        ? settings.focusMinutes
        : focusMode === 'short_break'
          ? settings.shortBreakMinutes
          : settings.longBreakMinutes;
    const linkedTask = tasks.find((t) => t.id === focusLinkedTaskId);
    const session: FocusSession = {
      id: createId('fs'),
      mode: focusMode,
      durationMinutes,
      label:
        focusMode === 'focus'
          ? linkedTask?.title ?? 'Deep work session'
          : focusMode === 'short_break'
            ? 'Short rest'
            : 'Long recharge break',
      linkedTaskId: focusLinkedTaskId,
      completedAt: new Date().toISOString(),
    };

    const nextCycle = focusMode === 'focus' ? focusCycleCount + 1 : focusCycleCount;
    const nextMode: FocusMode =
      focusMode === 'focus'
        ? nextCycle % 4 === 0
          ? 'long_break'
          : 'short_break'
        : 'focus';
    const nextMins =
      nextMode === 'focus'
        ? settings.focusMinutes
        : nextMode === 'short_break'
          ? settings.shortBreakMinutes
          : settings.longBreakMinutes;

    set((s) => ({
      focusSessions: [session, ...s.focusSessions],
      focusCycleCount: nextCycle,
      focusMode: nextMode,
      focusSecondsRemaining: nextMins * 60,
      focusRunning: false,
    }));
    get().showToast(
      focusMode === 'focus'
        ? 'Focus session complete — time for a break'
        : 'Break complete — ready for your next focus block'
    );
  },

  toggleWidgetOpen: (id) => {
    const widget = get().widgets.find((w) => w.id === id);
    if (!widget) return;
    const nextOpen = !widget.isOpen;
    if (window.nookAPI?.isElectron) {
      if (nextOpen) {
        void window.nookAPI.widgets.open(id);
      } else {
        void window.nookAPI.widgets.close(id);
      }
    }
    set((s) => ({
      widgets: s.widgets.map((w) => (w.id === id ? { ...w, isOpen: nextOpen } : w)),
    }));
  },

  updateWidgetConfig: (id, patch) =>
    set((s) => ({
      widgets: s.widgets.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    })),

  updateSettings: (patch) =>
    set((s) => {
      const next = { ...s.settings, ...patch };
      const nextFocusSeconds =
        !s.focusRunning &&
        (patch.focusMinutes !== undefined ||
          patch.shortBreakMinutes !== undefined ||
          patch.longBreakMinutes !== undefined)
          ? (s.focusMode === 'focus'
              ? next.focusMinutes
              : s.focusMode === 'short_break'
                ? next.shortBreakMinutes
                : next.longBreakMinutes) * 60
          : s.focusSecondsRemaining;
      return {
        settings: next,
        focusSecondsRemaining: nextFocusSeconds,
      };
    }),

  resetDemoData: () => {
    set({
      notes: INITIAL_NOTES,
      selectedNoteId: INITIAL_NOTES[0].id,
      tasks: INITIAL_TASKS,
      reminders: INITIAL_REMINDERS,
      focusSessions: INITIAL_FOCUS_SESSIONS,
      widgets: INITIAL_WIDGETS,
      settings: INITIAL_SETTINGS,
      openFloatingNoteIds: ['note-studio-sprint'],
    });
    get().showToast('Workspace restored to sample data');
  },

  clearAllData: () => {
    set({
      notes: [],
      selectedNoteId: null,
      tasks: [],
      reminders: [],
      focusSessions: [],
      openFloatingNoteIds: [],
      plannerQuickScratch: '',
    });
    get().showToast('All notes, tasks, and history cleared');
  },

  importWorkspaceSnapshot: (jsonRaw) => {
    try {
      const parsed = JSON.parse(jsonRaw) as Partial<{
        notes: Note[];
        tasks: Task[];
        reminders: Reminder[];
        settings: AppSettings;
      }>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid backup JSON structure.' };
      }
      set((s) => ({
        notes: Array.isArray(parsed.notes) ? parsed.notes : s.notes,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : s.tasks,
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : s.reminders,
        settings: parsed.settings ? { ...s.settings, ...parsed.settings } : s.settings,
      }));
      get().showToast('Workspace backup imported');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  },
}));
