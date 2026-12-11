import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar as CalendarIcon,
  Check,
  Clock,
  Plus,
  Timer,
} from 'lucide-react';
import { PASTEL_PALETTE, PRIORITY_META } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { TaskPriority } from '../../types/nook';
import { PhysicalStickyNote } from '../ui/PhysicalStickyNote';
import {
  buildWeekDates,
  formatClockTime,
  formatFullDateLabel,
  getTodayIso,
  isTodayTask,
} from '../../utils/dateUtils';

export function DailyPlannerView({ isDark }: { isDark: boolean }) {
  const tasks = useNookStore((s) => s.tasks);
  const reminders = useNookStore((s) => s.reminders);
  const focusSessions = useNookStore((s) => s.focusSessions);
  const plannerQuickScratch = useNookStore((s) => s.plannerQuickScratch);
  const settings = useNookStore((s) => s.settings);

  const setActiveSection = useNookStore((s) => s.setActiveSection);
  const toggleTaskComplete = useNookStore((s) => s.toggleTaskComplete);
  const createTask = useNookStore((s) => s.createTask);
  const setPlannerQuickScratch = useNookStore((s) => s.setPlannerQuickScratch);
  const snoozeReminder = useNookStore((s) => s.snoozeReminder);
  const dismissReminder = useNookStore((s) => s.dismissReminder);
  const showToast = useNookStore((s) => s.showToast);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('15:00');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('medium');

  const todayIso = getTodayIso();
  const accent = PASTEL_PALETTE[settings.accentColor];
  const todayTasks = [...tasks]
    .filter((t) => isTodayTask(t, todayIso))
    .sort((a, b) => (a.dueTime ?? '99:99').localeCompare(b.dueTime ?? '99:99'));
  const doneCount = todayTasks.filter((t) => t.completed).length;
  const pct = todayTasks.length > 0 ? Math.round((doneCount / todayTasks.length) * 100) : 0;

  const activeReminders = reminders.filter((r) => !r.dismissed);
  const todayFocus = focusSessions.filter(
    (s) => s.mode === 'focus' && s.completedAt.slice(0, 10) === todayIso
  );
  const focusMins = todayFocus.reduce((acc, s) => acc + s.durationMinutes, 0);
  const weekDays = buildWeekDates(todayIso);

  const handleAddPlannerTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createTask({
      title: newTaskTitle.trim(),
      dueDate: todayIso,
      dueTime: newTaskTime || null,
      priority: newTaskPriority,
      category: 'Work',
    });
    setNewTaskTitle('');
    showToast('Added to today’s plan');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => setActiveSection('home')}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
            Daily Planner
          </h1>
          <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
            {formatFullDateLabel(todayIso)}
          </p>
        </div>

        <div className="rounded-[16px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] px-4 py-3 flex items-center gap-4">
          <div>
            <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">Daily progress</div>
            <div className="font-display text-lg font-bold tabular-nums text-[#202432] dark:text-[#F5F2EB]">
              {doneCount} of {todayTasks.length} ({pct}%)
            </div>
          </div>
          <div className="h-2.5 w-24 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.08]">
            <div
              style={{ width: `${pct}%`, backgroundColor: accent.hex }}
              className="h-full rounded-full transition-[width] duration-300"
            />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left 8 Cols: Daily Schedule & Task Creation */}
        <div className="space-y-6 xl:col-span-8">
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-6 nook-shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
              Today’s Schedule & Tasks
            </h2>

            <form
              onSubmit={handleAddPlannerTask}
              className="flex flex-col gap-2.5 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] p-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a task directly to today’s plan..."
                className="flex-1 bg-transparent px-2 py-1 text-sm text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none"
              />
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="time"
                  value={newTaskTime}
                  onChange={(e) => setNewTaskTime(e.target.value)}
                  className="rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-2.5 py-1 text-xs text-[#202432] dark:text-[#F5F2EB]"
                />
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                  className="rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-2.5 py-1 text-xs text-[#202432] dark:text-[#F5F2EB]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <button
                  type="submit"
                  style={{ backgroundColor: accent.hex, color: '#202432' }}
                  className="inline-flex items-center gap-1 rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </form>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {todayTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5B6172] dark:text-[#A2A9BD]">
                  No tasks planned for today yet. Add your top priority above.
                </p>
              ) : (
                todayTasks.map((task) => {
                  const prio = PRIORITY_META[task.priority];
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id)}
                        className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border ${
                            task.completed
                              ? 'bg-[#202432] border-[#202432] text-[#F8F5EF] dark:bg-[#B8D9C5] dark:border-[#B8D9C5] dark:text-[#202432]'
                              : 'border-black/25 dark:border-white/25'
                          }`}
                        >
                          {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`truncate text-sm ${
                              task.completed
                                ? 'line-through opacity-60'
                                : 'font-medium text-[#202432] dark:text-[#F5F2EB]'
                            }`}
                          >
                            {task.title}
                          </div>
                          {task.description && (
                            <p className="truncate text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                              {task.description}
                            </p>
                          )}
                        </div>
                      </button>
                      <div className="flex items-center gap-2.5 text-xs shrink-0">
                        {task.dueTime && (
                          <span className="tabular-nums text-[#5B6172] dark:text-[#A2A9BD]">
                            {formatClockTime(task.dueTime)}
                          </span>
                        )}
                        <span className={`font-medium ${prio.textClass}`}>{prio.label}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Daily Quick Notes Scratchpad */}
          <div className="pt-2">
            <PhysicalStickyNote
              noteStyle="taped"
              color="butter"
              isDark={isDark}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Daily Scratchpad</h2>
                <span className="text-xs opacity-70">Auto-saved</span>
              </div>
              <textarea
                rows={5}
                value={plannerQuickScratch}
                onChange={(e) => setPlannerQuickScratch(e.target.value)}
                placeholder="Jot down quick thoughts, call notes, or reflections for today..."
                className="mt-3 w-full resize-none bg-transparent text-sm leading-relaxed placeholder:opacity-50 focus:outline-none"
              />
            </PhysicalStickyNote>
          </div>
        </div>

        {/* Right 4 Cols: Week Preview, Reminders, Focus Summary */}
        <div className="space-y-6 xl:col-span-4">
          {/* Week Strip Calendar Preview */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
                <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  This Week
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('calendar')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
              >
                Calendar →
              </button>
            </div>
            <div className="mt-3.5 grid grid-cols-7 gap-1.5 text-center">
              {weekDays.map((cell, idx) => {
                const dayName = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][idx];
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
                    className={`rounded-[12px] py-2 text-xs transition-colors ${
                      cell.isToday
                        ? 'font-bold'
                        : 'bg-[#F8F5EF] dark:bg-[#161923] text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.05]'
                    }`}
                  >
                    <div className="text-[10px] opacity-65">{dayName}</div>
                    <div className="mt-0.5 tabular-nums">{cell.dayNumber}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reminders */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
              <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                Reminders
              </h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {activeReminders.length === 0 ? (
                <p className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">No pending reminders.</p>
              ) : (
                activeReminders.map((rem) => {
                  const time = rem.remindAt.split('T')[1]?.slice(0, 5) ?? '';
                  return (
                    <div
                      key={rem.id}
                      className="rounded-[12px] bg-[#F8F5EF] dark:bg-[#161923] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#202432] dark:text-[#F5F2EB]">
                          {rem.title}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums text-[#5B6172] dark:text-[#A2A9BD]">
                          <Clock className="h-3 w-3" />
                          {formatClockTime(time)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                        <button
                          type="button"
                          onClick={() => snoozeReminder(rem.id, 15)}
                          className="hover:text-[#202432] dark:hover:text-[#F5F2EB]"
                        >
                          Snooze 15m
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissReminder(rem.id)}
                          className="hover:text-[#202432] dark:hover:text-[#F5F2EB]"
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

          {/* Focus Session Summary */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[#5B6172] dark:text-[#A2A9BD]" />
                <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  Focus Summary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('focus')}
                className="text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-[#F5F2EB]"
              >
                Start timer →
              </button>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold tabular-nums text-[#202432] dark:text-[#F5F2EB]">
                {focusMins} min
              </span>
              <span className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                across {todayFocus.length} completed sessions
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
