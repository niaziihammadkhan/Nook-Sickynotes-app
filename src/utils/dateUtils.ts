import { Task } from '../types/nook';

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso(): string {
  return toIsoDate(new Date());
}

export function addDaysIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toIsoDate(dt);
}

export function getTimeGreeting(name: string): string {
  const hour = new Date().getHours();
  const cleanName = name.trim() || 'there';
  if (hour < 12) return `Good morning, ${cleanName}`;
  if (hour < 17) return `Good afternoon, ${cleanName}`;
  return `Good evening, ${cleanName}`;
}

export function formatFullDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(isoDate: string | null): string {
  if (!isoDate) return 'No date';
  const today = getTodayIso();
  if (isoDate === today) return 'Today';
  if (isoDate === addDaysIso(today, 1)) return 'Tomorrow';
  if (isoDate === addDaysIso(today, -1)) return 'Yesterday';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatRelativeTimestamp(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(isoTimestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatClockTime(time24: string | null): string {
  if (!time24) return '';
  const [hh, mm] = time24.split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return time24;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${String(mm).padStart(2, '0')} ${suffix}`;
}

export function isOverdueTask(task: Task, todayIso = getTodayIso()): boolean {
  return !task.completed && Boolean(task.dueDate) && task.dueDate! < todayIso;
}

export function isTodayTask(task: Task, todayIso = getTodayIso()): boolean {
  return task.dueDate === todayIso;
}

export function isUpcomingTask(task: Task, todayIso = getTodayIso()): boolean {
  return !task.completed && Boolean(task.dueDate) && task.dueDate! > todayIso;
}

export interface CalendarCell {
  iso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstOfMonth.getDay(); // 0 = Sun
  const startDate = new Date(year, monthIndex, 1 - startDayOfWeek);
  const todayIso = getTodayIso();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(startDate);
    cellDate.setDate(startDate.getDate() + i);
    const iso = toIsoDate(cellDate);
    cells.push({
      iso,
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
      isToday: iso === todayIso,
    });
  }
  return cells;
}

export function buildWeekDates(anchorIso: string): CalendarCell[] {
  const [y, m, d] = anchorIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayOfWeek = dt.getDay();
  const sunday = new Date(y, m - 1, d - dayOfWeek);
  const todayIso = getTodayIso();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 7; i++) {
    const curr = new Date(sunday);
    curr.setDate(sunday.getDate() + i);
    const iso = toIsoDate(curr);
    cells.push({
      iso,
      dayNumber: curr.getDate(),
      inCurrentMonth: curr.getMonth() === dt.getMonth(),
      isToday: iso === todayIso,
    });
  }
  return cells;
}
