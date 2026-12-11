import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Bell,
  Clock,
} from 'lucide-react';
import { PASTEL_PALETTE, PRIORITY_META } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { TaskPriority } from '../../types/nook';
import {
  addDaysIso,
  buildMonthGrid,
  buildWeekDates,
  formatClockTime,
  formatFullDateLabel,
  getTodayIso,
} from '../../utils/dateUtils';

export function CalendarView() {
  const tasks = useNookStore((s) => s.tasks);
  const reminders = useNookStore((s) => s.reminders);
  const settings = useNookStore((s) => s.settings);
  const createTask = useNookStore((s) => s.createTask);
  const toggleTaskComplete = useNookStore((s) => s.toggleTaskComplete);
  const showToast = useNookStore((s) => s.showToast);

  const todayIso = getTodayIso();
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [cursorYear, setCursorYear] = useState<number>(() => new Date().getFullYear());
  const [cursorMonth, setCursorMonth] = useState<number>(() => new Date().getMonth());

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('10:00');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');

  const accent = PASTEL_PALETTE[settings.accentColor];

  const monthLabel = useMemo(() => {
    const dt = new Date(cursorYear, cursorMonth, 1);
    return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [cursorYear, cursorMonth]);

  const cells = useMemo(() => {
    if (viewMode === 'month') {
      return buildMonthGrid(cursorYear, cursorMonth);
    }
    return buildWeekDates(selectedDate);
  }, [viewMode, cursorYear, cursorMonth, selectedDate]);

  const handlePrev = () => {
    if (viewMode === 'month') {
      const dt = new Date(cursorYear, cursorMonth - 1, 1);
      setCursorYear(dt.getFullYear());
      setCursorMonth(dt.getMonth());
    } else {
      const nextDate = addDaysIso(selectedDate, -7);
      setSelectedDate(nextDate);
      const [y, m] = nextDate.split('-').map(Number);
      setCursorYear(y);
      setCursorMonth(m - 1);
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      const dt = new Date(cursorYear, cursorMonth + 1, 1);
      setCursorYear(dt.getFullYear());
      setCursorMonth(dt.getMonth());
    } else {
      const nextDate = addDaysIso(selectedDate, 7);
      setSelectedDate(nextDate);
      const [y, m] = nextDate.split('-').map(Number);
      setCursorYear(y);
      setCursorMonth(m - 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setCursorYear(now.getFullYear());
    setCursorMonth(now.getMonth());
    setSelectedDate(todayIso);
  };

  const selectedDayTasks = tasks.filter((t) => t.dueDate === selectedDate);
  const selectedDayReminders = reminders.filter(
    (r) => !r.dismissed && r.remindAt.slice(0, 10) === selectedDate
  );

  const handleCreateOnDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createTask({
      title: newTitle.trim(),
      dueDate: selectedDate,
      dueTime: newTime || null,
      priority: newPriority,
      category: 'Work',
    });
    setNewTitle('');
    showToast(`Task scheduled for ${formatFullDateLabel(selectedDate)}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
            Calendar
          </h1>
          <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
            Local schedule of tasks and upcoming reminders
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-[12px] bg-[#F1ECE2] dark:bg-[#202432] p-1">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`rounded-[9px] px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === 'month'
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                  : 'text-[#5B6172] dark:text-[#A2A9BD]'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-[9px] px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                  : 'text-[#5B6172] dark:text-[#A2A9BD]'
              }`}
            >
              Week
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] p-1">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous period"
              className="rounded-[8px] p-1.5 text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-2.5 py-1 text-xs font-semibold text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] rounded-[8px] whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next period"
              className="rounded-[8px] p-1.5 text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar + Selected Date Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8 rounded-[22px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#202432] dark:text-[#F5F2EB]">
              {monthLabel}
            </h2>
            <span className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              Select any day to inspect or add tasks
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 pb-2 text-center text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell) => {
              const dayTasks = tasks.filter((t) => t.dueDate === cell.iso);
              const dayReminders = reminders.filter(
                (r) => !r.dismissed && r.remindAt.slice(0, 10) === cell.iso
              );
              const isSelected = cell.iso === selectedDate;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  style={
                    isSelected
                      ? { borderColor: '#202432', backgroundColor: accent.lightBg }
                      : undefined
                  }
                  className={`flex flex-col items-start justify-between rounded-[14px] border p-2 text-left transition-colors ${
                    viewMode === 'week' ? 'min-h-[168px]' : 'min-h-[92px]'
                  } ${
                    isSelected
                      ? 'dark:!bg-[#2C3144] dark:!border-[#F6D88B]'
                      : cell.inCurrentMonth
                        ? 'border-black/[0.06] dark:border-white/[0.07] bg-[#F8F5EF]/60 dark:bg-[#161923]/60 hover:border-black/15 dark:hover:border-white/20'
                        : 'border-transparent bg-transparent opacity-45 hover:opacity-75'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      style={
                        cell.isToday
                          ? { backgroundColor: accent.hex, color: '#202432' }
                          : undefined
                      }
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-[8px] text-xs tabular-nums ${
                        cell.isToday
                          ? 'font-bold'
                          : isSelected
                            ? 'font-semibold text-[#202432] dark:text-[#F5F2EB]'
                            : 'font-medium text-[#202432] dark:text-[#F5F2EB]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {dayReminders.length > 0 && (
                      <Bell className="h-3 w-3 text-[#5B6172] dark:text-[#A2A9BD]" />
                    )}
                  </div>

                  <div className="mt-1.5 w-full space-y-1">
                    {dayTasks.slice(0, viewMode === 'week' ? 5 : 2).map((t) => (
                      <div
                        key={t.id}
                        className={`truncate text-[11px] leading-tight ${
                          t.completed
                            ? 'line-through text-[#5B6172]/60 dark:text-[#A2A9BD]/50'
                            : 'text-[#202432] dark:text-[#F5F2EB]'
                        }`}
                      >
                        • {t.title}
                      </div>
                    ))}
                    {dayTasks.length > (viewMode === 'week' ? 5 : 2) && (
                      <div className="text-[10px] font-medium text-[#5B6172] dark:text-[#A2A9BD]">
                        +{dayTasks.length - (viewMode === 'week' ? 5 : 2)} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Agenda & Quick Creator */}
        <aside className="xl:col-span-4 rounded-[22px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm space-y-5 h-fit">
          <div>
            <p className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD]">
              Selected day
            </p>
            <h3 className="mt-0.5 font-display text-lg font-bold text-[#202432] dark:text-[#F5F2EB]">
              {formatFullDateLabel(selectedDate)}
            </h3>
          </div>

          {/* Add Task on Selected Date */}
          <form onSubmit={handleCreateOnDate} className="space-y-2.5 rounded-[16px] bg-[#F8F5EF] dark:bg-[#161923] p-3.5">
            <div className="text-xs font-semibold text-[#202432] dark:text-[#F5F2EB]">
              Schedule task on this date
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Task title..."
              className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-3 py-2 text-xs text-[#202432] dark:text-[#F5F2EB] focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="flex-1 rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-2.5 py-1.5 text-xs text-[#202432] dark:text-[#F5F2EB]"
              />
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                className="flex-1 rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-2.5 py-1.5 text-xs text-[#202432] dark:text-[#F5F2EB]"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <button
                type="submit"
                style={{ backgroundColor: accent.hex, color: '#202432' }}
                className="inline-flex items-center gap-1 rounded-[10px] px-3 py-1.5 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          {/* Scheduled Tasks List */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#5B6172] dark:text-[#A2A9BD]">
              Tasks ({selectedDayTasks.length})
            </div>
            {selectedDayTasks.length === 0 ? (
              <p className="py-3 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                No tasks scheduled for this date.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayTasks.map((t) => {
                  const prio = PRIORITY_META[t.priority];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTaskComplete(t.id)}
                      className="flex w-full items-start gap-2.5 rounded-[12px] bg-[#F8F5EF] dark:bg-[#161923] p-3 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                          t.completed
                            ? 'bg-[#202432] border-[#202432] text-white dark:bg-[#B8D9C5] dark:border-[#B8D9C5] dark:text-[#202432]'
                            : 'border-black/25 dark:border-white/25'
                        }`}
                      >
                        {t.completed && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs font-medium ${
                            t.completed
                              ? 'line-through opacity-60'
                              : 'text-[#202432] dark:text-[#F5F2EB]'
                          }`}
                        >
                          {t.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                          {t.dueTime && <span>{formatClockTime(t.dueTime)}</span>}
                          {t.dueTime && <span aria-hidden="true">·</span>}
                          <span className={prio.textClass}>{prio.label}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reminders on Selected Date */}
          {selectedDayReminders.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
              <div className="text-xs font-semibold text-[#5B6172] dark:text-[#A2A9BD]">
                Reminders ({selectedDayReminders.length})
              </div>
              {selectedDayReminders.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-[12px] bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-xs"
                >
                  <span className="font-medium text-[#202432] dark:text-[#F5F2EB]">
                    {r.title}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-[#5B6172] dark:text-[#A2A9BD]">
                    <Clock className="h-3 w-3" />
                    {formatClockTime(r.remindAt.split('T')[1]?.slice(0, 5) ?? '')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
