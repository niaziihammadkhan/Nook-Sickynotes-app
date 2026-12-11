import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Search,
  List as ListIcon,
  Columns3,
  Trash2,
  Repeat,
  Bell,
  CheckSquare,
  X,
} from 'lucide-react';
import { PASTEL_PALETTE, PRIORITY_META } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import {
  Task,
  TaskFilterView,
  TaskPriority,
  TaskRecurrence,
} from '../../types/nook';
import {
  formatClockTime,
  formatShortDate,
  getTodayIso,
  isOverdueTask,
  isTodayTask,
  isUpcomingTask,
} from '../../utils/dateUtils';
import { EmptyState } from '../ui/EmptyState';

const FILTER_TABS: { id: TaskFilterView; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

const PRIORITY_COLUMNS: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];

export function TasksView() {
  const tasks = useNookStore((s) => s.tasks);
  const taskFilterView = useNookStore((s) => s.taskFilterView);
  const taskLayoutMode = useNookStore((s) => s.taskLayoutMode);
  const taskCategoryFilter = useNookStore((s) => s.taskCategoryFilter);
  const taskSearch = useNookStore((s) => s.taskSearch);
  const selectedTaskId = useNookStore((s) => s.selectedTaskId);
  const settings = useNookStore((s) => s.settings);

  const setTaskFilterView = useNookStore((s) => s.setTaskFilterView);
  const setTaskLayoutMode = useNookStore((s) => s.setTaskLayoutMode);
  const setTaskCategoryFilter = useNookStore((s) => s.setTaskCategoryFilter);
  const setTaskSearch = useNookStore((s) => s.setTaskSearch);
  const selectTask = useNookStore((s) => s.selectTask);
  const createTask = useNookStore((s) => s.createTask);
  const updateTask = useNookStore((s) => s.updateTask);
  const toggleTaskComplete = useNookStore((s) => s.toggleTaskComplete);
  const deleteTask = useNookStore((s) => s.deleteTask);
  const showToast = useNookStore((s) => s.showToast);

  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');
  const [quickCategory, setQuickCategory] = useState('Work');

  const todayIso = getTodayIso();
  const accent = PASTEL_PALETTE[settings.accentColor];

  const categories = useMemo(() => {
    const set = new Set<string>(['All', 'Work', 'Personal', 'Finance', 'Routine']);
    tasks.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [tasks]);

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      today: tasks.filter((t) => isTodayTask(t, todayIso)).length,
      upcoming: tasks.filter((t) => isUpcomingTask(t, todayIso)).length,
      overdue: tasks.filter((t) => isOverdueTask(t, todayIso)).length,
      completed: tasks.filter((t) => t.completed).length,
    };
  }, [tasks, todayIso]);

  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (taskFilterView === 'today') return isTodayTask(t, todayIso);
        if (taskFilterView === 'upcoming') return isUpcomingTask(t, todayIso);
        if (taskFilterView === 'overdue') return isOverdueTask(t, todayIso);
        if (taskFilterView === 'completed') return t.completed;
        return true;
      })
      .filter((t) => taskCategoryFilter === 'All' || t.category === taskCategoryFilter)
      .filter((t) => {
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      });
  }, [tasks, taskFilterView, taskCategoryFilter, taskSearch, todayIso]);

  const activeTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const created = createTask({
      title: quickTitle.trim(),
      dueDate: taskFilterView === 'upcoming' ? todayIso : todayIso,
      priority: quickPriority,
      category: quickCategory,
    });
    setQuickTitle('');
    selectTask(created.id);
    showToast('Task created');
  };

  const renderTaskRow = (task: Task) => {
    const priority = PRIORITY_META[task.priority];
    const overdue = isOverdueTask(task, todayIso);
    const isSelected = activeTask?.id === task.id;

    return (
      <div
        key={task.id}
        className={`flex items-center justify-between gap-4 rounded-[16px] border px-4 py-3 transition-colors ${
          isSelected
            ? 'border-[#202432]/30 dark:border-[#F6D88B]/40 bg-[#FFFDF9] dark:bg-[#252A3A]'
            : 'border-black/[0.06] dark:border-white/[0.07] bg-[#FFFDF9] dark:bg-[#202432] hover:border-black/15 dark:hover:border-white/15'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => toggleTaskComplete(task.id)}
            aria-label={task.completed ? 'Mark task incomplete' : 'Complete task'}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border transition-colors ${
              task.completed
                ? 'bg-[#202432] border-[#202432] text-[#F8F5EF] dark:bg-[#B8D9C5] dark:border-[#B8D9C5] dark:text-[#202432]'
                : 'border-black/25 dark:border-white/25 hover:border-[#202432] dark:hover:border-[#F5F2EB]'
            }`}
          >
            {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.75} />}
          </button>

          <button
            type="button"
            onClick={() => selectTask(task.id)}
            className="min-w-0 flex-1 text-left"
          >
            <div
              className={`truncate text-sm ${
                task.completed
                  ? 'line-through text-[#5B6172]/70 dark:text-[#A2A9BD]/60'
                  : 'font-medium text-[#202432] dark:text-[#F5F2EB]'
              }`}
            >
              {task.title}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              <span>{task.category}</span>
              <span aria-hidden="true">·</span>
              <span className={overdue ? 'text-[#B91C1C] dark:text-[#F88E8E] font-medium' : ''}>
                {formatShortDate(task.dueDate)}
                {task.dueTime ? ` at ${formatClockTime(task.dueTime)}` : ''}
              </span>
              {task.recurrence !== 'none' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 capitalize">
                    <Repeat className="h-3 w-3" />
                    {task.recurrence}
                  </span>
                </>
              )}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className={`text-xs font-medium ${priority.textClass}`}>{priority.label}</span>
          <button
            type="button"
            onClick={() => {
              deleteTask(task.id);
              showToast('Task removed');
            }}
            aria-label="Delete task"
            className="rounded-[8px] p-1.5 text-[#5B6172] dark:text-[#A2A9BD] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-[#DC2626]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
            Tasks
          </h1>
          <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
            Organise daily priorities, recurring routines, and upcoming deadlines
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[12px] bg-[#F1ECE2] dark:bg-[#202432] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTaskLayoutMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              taskLayoutMode === 'list'
                ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                : 'text-[#5B6172] dark:text-[#A2A9BD]'
            }`}
          >
            <ListIcon className="h-3.5 w-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setTaskLayoutMode('board')}
            className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              taskLayoutMode === 'board'
                ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                : 'text-[#5B6172] dark:text-[#A2A9BD]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
        </div>
      </div>

      {/* Inline Quick Add Bar */}
      <form
        onSubmit={handleQuickAdd}
        className="flex flex-col gap-2.5 rounded-[18px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] p-3 sm:flex-row sm:items-center nook-shadow-sm"
      >
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add a task for today..."
          className="flex-1 bg-transparent px-2.5 py-1.5 text-sm text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value)}
            className="rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-xs text-[#202432] dark:text-[#F5F2EB]"
          >
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Finance">Finance</option>
            <option value="Routine">Routine</option>
          </select>
          <select
            value={quickPriority}
            onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
            className="rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-xs text-[#202432] dark:text-[#F5F2EB]"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <button
            type="submit"
            style={{ backgroundColor: accent.hex, color: '#202432' }}
            className="inline-flex items-center gap-1.5 rounded-[12px] px-4 py-1.5 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Task
          </button>
        </div>
      </form>

      {/* Filter Views & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-[14px] bg-[#F1ECE2] dark:bg-[#202432] p-1">
          {FILTER_TABS.map((tab) => {
            const active = taskFilterView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTaskFilterView(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs'
                    : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-70">{counts[tab.id]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={taskCategoryFilter}
            onChange={(e) => setTaskCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="h-9 rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] px-3 text-xs text-[#202432] dark:text-[#F5F2EB]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All categories' : c}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-52">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5B6172] dark:text-[#A2A9BD]" />
            <input
              type="search"
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
              placeholder="Search tasks..."
              className="h-9 w-full rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] pl-8 pr-3 text-xs text-[#202432] dark:text-[#F5F2EB] placeholder:text-[#5B6172]/60 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Content + Optional Detail Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className={activeTask ? 'xl:col-span-8' : 'xl:col-span-12'}>
          {filteredTasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="No tasks in this view"
              description="Everything here is clear. Add a new task above or switch filters to review upcoming work."
              actionLabel="Show all tasks"
              onAction={() => {
                setTaskFilterView('all');
                setTaskCategoryFilter('All');
                setTaskSearch('');
              }}
            />
          ) : taskLayoutMode === 'list' ? (
            <div className="space-y-2.5">{filteredTasks.map(renderTaskRow)}</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {PRIORITY_COLUMNS.map((prio) => {
                const meta = PRIORITY_META[prio];
                const colTasks = filteredTasks.filter((t) => t.priority === prio);
                return (
                  <div
                    key={prio}
                    className="rounded-[18px] border border-black/[0.07] dark:border-white/[0.08] bg-[#F1ECE2]/60 dark:bg-[#202432]/60 p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className={`text-xs font-semibold ${meta.textClass}`}>
                        {meta.label}
                      </span>
                      <span className="tabular-nums text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                        {colTasks.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {colTasks.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#5B6172]/70 dark:text-[#A2A9BD]/60">
                          No tasks
                        </p>
                      ) : (
                        colTasks.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => selectTask(task.id)}
                            className="cursor-pointer rounded-[14px] border border-black/[0.06] dark:border-white/[0.07] bg-[#FFFDF9] dark:bg-[#202432] p-3 nook-shadow-sm hover:border-black/15"
                          >
                            <div className="flex items-start gap-2.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleTaskComplete(task.id);
                                }}
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                                  task.completed
                                    ? 'bg-[#202432] border-[#202432] text-white dark:bg-[#B8D9C5] dark:border-[#B8D9C5] dark:text-[#202432]'
                                    : 'border-black/25 dark:border-white/25'
                                }`}
                              >
                                {task.completed && <Check className="h-3 w-3" strokeWidth={3} />}
                              </button>
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`text-xs font-medium ${
                                    task.completed
                                      ? 'line-through opacity-60'
                                      : 'text-[#202432] dark:text-[#F5F2EB]'
                                  }`}
                                >
                                  {task.title}
                                </div>
                                <div className="mt-1.5 text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                                  {task.category} · {formatShortDate(task.dueDate)}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Task Details Inspector */}
        {activeTask && (
          <aside className="xl:col-span-4 rounded-[20px] border border-black/[0.08] dark:border-white/[0.09] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-md h-fit space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5B6172] dark:text-[#A2A9BD]">
                Task Details
              </span>
              <button
                type="button"
                onClick={() => selectTask(null)}
                aria-label="Close task inspector"
                className="rounded-[8px] p-1 text-[#5B6172] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              value={activeTask.title}
              onChange={(e) => updateTask(activeTask.id, { title: e.target.value })}
              className="w-full bg-transparent font-display text-base font-bold text-[#202432] dark:text-[#F5F2EB] focus:outline-none"
            />

            <textarea
              rows={3}
              value={activeTask.description}
              onChange={(e) => updateTask(activeTask.id, { description: e.target.value })}
              placeholder="Add description or notes..."
              className="w-full resize-none rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] p-3 text-xs leading-relaxed text-[#202432] dark:text-[#F5F2EB] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">Due date</label>
                <input
                  type="date"
                  value={activeTask.dueDate ?? ''}
                  onChange={(e) =>
                    updateTask(activeTask.id, { dueDate: e.target.value || null })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">Due time</label>
                <input
                  type="time"
                  value={activeTask.dueTime ?? ''}
                  onChange={(e) =>
                    updateTask(activeTask.id, { dueTime: e.target.value || null })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">Priority</label>
                <select
                  value={activeTask.priority}
                  onChange={(e) =>
                    updateTask(activeTask.id, { priority: e.target.value as TaskPriority })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-[#202432] dark:text-[#F5F2EB]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">Repeat</label>
                <select
                  value={activeTask.recurrence}
                  onChange={(e) =>
                    updateTask(activeTask.id, { recurrence: e.target.value as TaskRecurrence })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-[#202432] dark:text-[#F5F2EB]"
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="flex items-center gap-1.5 text-[#5B6172] dark:text-[#A2A9BD] mb-1">
                <Bell className="h-3.5 w-3.5" />
                Reminder
              </label>
              <input
                type="datetime-local"
                value={activeTask.reminderAt ?? ''}
                onChange={(e) =>
                  updateTask(activeTask.id, { reminderAt: e.target.value || null })
                }
                className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 text-[#202432] dark:text-[#F5F2EB]"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
