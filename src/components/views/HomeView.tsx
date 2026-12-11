import {
  Plus,
  Check,
  Bell,
  Clock,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Timer,
  Play,
  Pause,
  StickyNote,
  Sparkles,
} from 'lucide-react';
import { PASTEL_PALETTE, PRIORITY_META } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { PhysicalStickyNote } from '../ui/PhysicalStickyNote';
import {
  buildMonthGrid,
  formatClockTime,
  formatFullDateLabel,
  formatRelativeTimestamp,
  getTimeGreeting,
  getTodayIso,
  isTodayTask,
} from '../../utils/dateUtils';

export function HomeView({ isDark }: { isDark: boolean }) {
  const settings = useNookStore((s) => s.settings);
  const notes = useNookStore((s) => s.notes);
  const tasks = useNookStore((s) => s.tasks);
  const reminders = useNookStore((s) => s.reminders);
  const focusSessions = useNookStore((s) => s.focusSessions);
  const focusSecondsRemaining = useNookStore((s) => s.focusSecondsRemaining);
  const focusRunning = useNookStore((s) => s.focusRunning);
  const focusMode = useNookStore((s) => s.focusMode);

  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const selectNote = useNookStore((s) => s.selectNote);
  const openFloatingNote = useNookStore((s) => s.openFloatingNote);
  const toggleTaskComplete = useNookStore((s) => s.toggleTaskComplete);
  const snoozeReminder = useNookStore((s) => s.snoozeReminder);
  const dismissReminder = useNookStore((s) => s.dismissReminder);
  const setFocusRunning = useNookStore((s) => s.setFocusRunning);
  const openQuickModal = useNookStore((s) => s.openQuickModal);

  const todayIso = getTodayIso();
  const todayTasks = tasks.filter((t) => isTodayTask(t, todayIso));
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const progressPct =
    todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0;

  const recentNotes = [...notes]
    .filter((n) => !n.archived)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  const activeReminders = reminders.filter((r) => !r.dismissed).slice(0, 3);

  const todayFocusMinutes = focusSessions
    .filter((fs) => fs.mode === 'focus' && fs.completedAt.slice(0, 10) === todayIso)
    .reduce((acc, fs) => acc + fs.durationMinutes, 0);

  const now = new Date();
  const miniMonthCells = buildMonthGrid(now.getFullYear(), now.getMonth()).slice(0, 35);
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const accent = PASTEL_PALETTE[settings.accentColor];

  const minsStr = String(Math.floor(focusSecondsRemaining / 60)).padStart(2, '0');
  const secsStr = String(focusSecondsRemaining % 60).padStart(2, '0');

  const compact = settings.compactLayout;

  return (
    <div className={compact ? 'space-y-5' : 'space-y-7'}>
      {/* Hero Greeting & Primary Actions */}
      <section className="flex flex-col gap-5 rounded-[22px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-6 lg:flex-row lg:items-center lg:justify-between nook-shadow-sm">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD]">
            {formatFullDateLabel(todayIso)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB] text-balance">
            {getTimeGreeting(settings.userName)}
          </h1>
          <p className="text-sm text-[#5B6172] dark:text-[#A2A9BD]">
            {todayTasks.length === 0
              ? 'Your day is open — add a task or pin a sticky note to get started.'
              : `${completedToday} of ${todayTasks.length} tasks done today · ${todayFocusMinutes}m focused`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openQuickModal('note')}
            style={{ backgroundColor: accent.hex, color: '#202432' }}
            className="inline-flex items-center gap-2 rounded-[14px] px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 shadow-2xs"
          >
            <Plus className="h-4 w-4" />
            Quick Note
          </button>
          <button
            type="button"
            onClick={() => openQuickModal('task')}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#202432] dark:bg-[#F5F2EB] px-4 py-2.5 text-sm font-semibold text-[#F8F5EF] dark:text-[#202432] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Quick Task
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('planner')}
            className="inline-flex items-center gap-1.5 rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-4 py-2.5 text-sm font-medium text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
          >
            Daily Planner
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Main 12-column Bento Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 8 Columns: Today's Checklist + Recently Edited Notes */}
        <div className="space-y-6 xl:col-span-8">
          {/* Today's Task Progress & Checklist */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-6 nook-shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  Today’s Checklist
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6172] dark:text-[#A2A9BD] tabular-nums">
                  {completedToday}/{todayTasks.length} completed · {progressPct}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('tasks')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB] whitespace-nowrap shrink-0"
              >
                Open Tasks →
              </button>
            </div>

            <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
              <div
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: accent.hex,
                }}
                className="h-full rounded-full transition-[width] duration-300"
              />
            </div>

            <div className="mt-4 divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {todayTasks.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-[#5B6172] dark:text-[#A2A9BD]">
                    No tasks scheduled for today yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => openQuickModal('task', todayIso)}
                    className="mt-3 text-xs font-semibold text-[#202432] dark:text-[#F6D88B] hover:underline"
                  >
                    + Add a task for today
                  </button>
                </div>
              ) : (
                todayTasks.map((task) => {
                  const priority = PRIORITY_META[task.priority];
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="flex items-center gap-3 text-left min-w-0 flex-1 group"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border transition-colors ${
                            task.completed
                              ? 'bg-[#202432] border-[#202432] text-[#F8F5EF] dark:bg-[#B8D9C5] dark:border-[#B8D9C5] dark:text-[#202432]'
                              : 'border-black/25 dark:border-white/25 group-hover:border-[#202432] dark:group-hover:border-[#F5F2EB]'
                          }`}
                        >
                          {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
                        </span>
                        <span
                          className={`truncate text-sm ${
                            task.completed
                              ? 'line-through text-[#5B6172]/70 dark:text-[#A2A9BD]/60'
                              : 'font-medium text-[#202432] dark:text-[#F5F2EB]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-2 text-xs text-[#5B6172] dark:text-[#A2A9BD] shrink-0">
                        <span>{task.category}</span>
                        {task.dueTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatClockTime(task.dueTime)}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${priority.textClass}`}>{priority.label}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Recently Edited Sticky Notes */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
                Recently Edited Notes
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection('notes')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB] whitespace-nowrap shrink-0"
              >
                View all notes →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
              {recentNotes.map((note) => (
                <PhysicalStickyNote
                  key={note.id}
                  noteStyle={note.style ?? 'pinned'}
                  color={note.color}
                  isDark={isDark}
                  compact
                  className="transition-transform duration-150 hover:-translate-y-0.5 min-h-[168px]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          selectNote(note.id);
                          setActiveSection('notes');
                        }}
                        className="text-left min-w-0 flex-1"
                      >
                        <h3 className="truncate text-sm font-semibold">{note.title}</h3>
                      </button>
                      <button
                        type="button"
                        onClick={() => openFloatingNote(note.id)}
                        title="Pop out as floating sticky note"
                        className="rounded-[6px] px-2 py-0.5 text-[11px] font-medium opacity-75 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
                      >
                        Pop out
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        selectNote(note.id);
                        setActiveSection('notes');
                      }}
                      className="mt-2 block w-full text-left"
                    >
                      <p className="line-clamp-3 text-xs leading-relaxed opacity-85">
                        {note.body ||
                          (note.checklistItems.length > 0
                            ? `${note.checklistItems.filter((c) => c.checked).length}/${note.checklistItems.length} checklist items complete`
                            : 'Empty sticky note')}
                      </p>
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] opacity-70">
                    <span>
                      {note.category} · {formatRelativeTimestamp(note.updatedAt)}
                    </span>
                    {note.isFloating && <span>Floating</span>}
                  </div>
                </PhysicalStickyNote>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Focus Shortcut, Upcoming Reminders, Small Calendar, Daily Summary */}
        <div className="space-y-6 xl:col-span-4">
          {/* Focus Timer Shortcut */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
                <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  Focus Timer
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('focus')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
              >
                Expand →
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-mono-tabular text-3xl font-semibold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
                  {minsStr}:{secsStr}
                </div>
                <p className="mt-0.5 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                  {focusMode === 'focus'
                    ? 'Focus session'
                    : focusMode === 'short_break'
                      ? 'Short break'
                      : 'Long break'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFocusRunning(!focusRunning)}
                style={{ backgroundColor: accent.hex, color: '#202432' }}
                className="inline-flex items-center gap-1.5 rounded-[14px] px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {focusRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Start
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Upcoming Reminders */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
                <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  Upcoming Reminders
                </h2>
              </div>
              <span className="tabular-nums text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                {activeReminders.length}
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {activeReminders.length === 0 ? (
                <p className="py-3 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                  All caught up — no active reminders.
                </p>
              ) : (
                activeReminders.map((rem) => {
                  const timePart = rem.remindAt.split('T')[1]?.slice(0, 5) ?? '';
                  return (
                    <div
                      key={rem.id}
                      className="rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-[#202432] dark:text-[#F5F2EB]">
                          {rem.title}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#5B6172] dark:text-[#A2A9BD] tabular-nums shrink-0">
                          <Clock className="h-3 w-3" />
                          {formatClockTime(timePart)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[11px]">
                        <button
                          type="button"
                          onClick={() => snoozeReminder(rem.id, 15)}
                          className="font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
                        >
                          Snooze 15m
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissReminder(rem.id)}
                          className="font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Small Calendar Preview */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
                <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  {monthLabel}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
              >
                Full view →
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#5B6172] dark:text-[#A2A9BD]">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="py-1">
                  {d}
                </div>
              ))}
              {miniMonthCells.map((cell) => {
                const hasTasks = tasks.some((t) => t.dueDate === cell.iso && !t.completed);
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setActiveSection('calendar')}
                    style={
                      cell.isToday
                        ? { backgroundColor: accent.hex, color: '#202432' }
                        : undefined
                    }
                    className={`relative flex h-7 items-center justify-center rounded-[8px] text-xs tabular-nums transition-colors ${
                      cell.isToday
                        ? 'font-bold'
                        : cell.inCurrentMonth
                          ? 'text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]'
                          : 'text-[#5B6172]/40 dark:text-[#A2A9BD]/35'
                    }`}
                  >
                    {cell.dayNumber}
                    {hasTasks && !cell.isToday && (
                      <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[#202432]/45 dark:bg-[#F6D88B]/70" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Daily Productivity Summary */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
              <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                Daily Summary
              </h2>
            </div>
            <div className="mt-3.5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] p-3">
                <div className="font-display text-lg font-bold tabular-nums text-[#202432] dark:text-[#F5F2EB]">
                  {completedToday}
                </div>
                <div className="mt-0.5 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                  Tasks done
                </div>
              </div>
              <div className="rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] p-3">
                <div className="font-display text-lg font-bold tabular-nums text-[#202432] dark:text-[#F5F2EB]">
                  {notes.filter((n) => !n.archived).length}
                </div>
                <div className="mt-0.5 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                  Active notes
                </div>
              </div>
              <div className="rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] p-3">
                <div className="font-display text-lg font-bold tabular-nums text-[#202432] dark:text-[#F5F2EB]">
                  {todayFocusMinutes}m
                </div>
                <div className="mt-0.5 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                  Focus time
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              <span className="inline-flex items-center gap-1.5">
                <StickyNote className="h-3.5 w-3.5" />
                {notes.filter((n) => n.isFloating).length} floating on desk
              </span>
              <button
                type="button"
                onClick={() => setActiveSection('planner')}
                className="font-medium text-[#202432] dark:text-[#F6D88B] hover:underline"
              >
                Plan day
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
