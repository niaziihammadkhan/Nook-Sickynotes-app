import React, { useState } from 'react';
import {
  Pin,
  PinOff,
  Eye,
  EyeOff,
  GripHorizontal,
  Check,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  Timer,
  StickyNote,
  CheckSquare,
  TrendingUp,
} from 'lucide-react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { DesktopWidget, WidgetType } from '../../types/nook';
import { getTodayIso, isTodayTask } from '../../utils/dateUtils';
import { ColorSwatchPicker } from '../ui/ColorSwatchPicker';

const WIDGET_ICONS: Record<WidgetType, React.ComponentType<{ className?: string }>> = {
  quick_note: StickyNote,
  task_checklist: CheckSquare,
  clock: ClockIcon,
  calendar: CalendarIcon,
  focus_timer: Timer,
  daily_progress: TrendingUp,
};

export function WidgetsView({ isDark }: { isDark: boolean }) {
  const widgets = useNookStore((s) => s.widgets);
  const notes = useNookStore((s) => s.notes);
  const tasks = useNookStore((s) => s.tasks);
  const focusSecondsRemaining = useNookStore((s) => s.focusSecondsRemaining);
  const toggleWidgetOpen = useNookStore((s) => s.toggleWidgetOpen);
  const updateWidgetConfig = useNookStore((s) => s.updateWidgetConfig);
  const toggleTaskComplete = useNookStore((s) => s.toggleTaskComplete);
  const updateNote = useNookStore((s) => s.updateNote);
  const showToast = useNookStore((s) => s.showToast);

  const [selectedWidgetId, setSelectedWidgetId] = useState<string>(widgets[0]?.id ?? '');

  const activeWidget = widgets.find((w) => w.id === selectedWidgetId) ?? widgets[0];
  const openWidgets = widgets.filter((w) => w.isOpen);

  const todayIso = getTodayIso();
  const todayTasks = tasks.filter((t) => isTodayTask(t, todayIso));
  const doneToday = todayTasks.filter((t) => t.completed).length;
  const pct = todayTasks.length > 0 ? Math.round((doneToday / todayTasks.length) * 100) : 0;

  const mins = String(Math.floor(focusSecondsRemaining / 60)).padStart(2, '0');
  const secs = String(focusSecondsRemaining % 60).padStart(2, '0');

  const renderWidgetPreviewContent = (w: DesktopWidget) => {
    if (w.type === 'quick_note') {
      const linked = notes.find((n) => n.id === w.linkedNoteId) ?? notes[0];
      return linked ? (
        <textarea
          rows={4}
          value={linked.body}
          onChange={(e) => updateNote(linked.id, { body: e.target.value })}
          className="w-full resize-none bg-transparent text-xs leading-relaxed focus:outline-none"
        />
      ) : (
        <p className="text-xs opacity-70">No note linked</p>
      );
    }

    if (w.type === 'task_checklist') {
      return (
        <div className="space-y-1.5">
          {todayTasks.slice(0, 4).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => toggleTaskComplete(t.id)}
              className="flex w-full items-center gap-2 text-left text-xs"
            >
              <span
                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border ${
                  t.completed
                    ? 'bg-[#202432] border-[#202432] text-white dark:bg-[#F5F2EB] dark:text-[#202432]'
                    : 'border-current opacity-60'
                }`}
              >
                {t.completed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
              </span>
              <span className={`truncate ${t.completed ? 'line-through opacity-55' : ''}`}>
                {t.title}
              </span>
            </button>
          ))}
        </div>
      );
    }

    if (w.type === 'clock') {
      const now = new Date();
      return (
        <div className="py-2 text-center">
          <div className="font-mono-tabular text-3xl font-semibold">
            {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="mt-1 text-xs opacity-75">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      );
    }

    if (w.type === 'calendar') {
      const now = new Date();
      return (
        <div className="text-center py-1">
          <div className="text-xs font-semibold">
            {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
          <div className="mt-1 font-display text-3xl font-bold tabular-nums">
            {now.getDate()}
          </div>
          <div className="mt-1 text-xs opacity-75">
            {todayTasks.length} tasks today
          </div>
        </div>
      );
    }

    if (w.type === 'focus_timer') {
      return (
        <div className="py-2 text-center">
          <div className="font-mono-tabular text-3xl font-semibold">
            {mins}:{secs}
          </div>
          <div className="mt-1 text-xs opacity-75">Pomodoro interval</div>
        </div>
      );
    }

    return (
      <div className="py-2">
        <div className="flex items-baseline justify-between">
          <span className="font-display text-2xl font-bold tabular-nums">{pct}%</span>
          <span className="text-xs opacity-75 tabular-nums">
            {doneToday}/{todayTasks.length} done
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <div
            style={{ width: `${pct}%` }}
            className="h-full rounded-full bg-[#202432] dark:bg-[#F5F2EB]"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
          Desktop Widgets
        </h1>
        <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
          Launch independent desktop windows for quick notes, checklists, clock, calendar, and focus
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Widget Catalogue & Controls */}
        <div className="xl:col-span-5 space-y-3">
          {widgets.map((w) => {
            const Icon = WIDGET_ICONS[w.type];
            const swatch = PASTEL_PALETTE[w.accentColor];
            const isSelected = activeWidget?.id === w.id;

            return (
              <div
                key={w.id}
                onClick={() => setSelectedWidgetId(w.id)}
                className={`cursor-pointer rounded-[18px] border p-4 transition-colors ${
                  isSelected
                    ? 'border-[#202432]/30 dark:border-[#F6D88B]/40 bg-[#FFFDF9] dark:bg-[#252A3A]'
                    : 'border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      style={{ backgroundColor: swatch.hex }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-[#202432]"
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                        {w.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                        {w.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWidgetOpen(w.id);
                      showToast(w.isOpen ? `${w.title} widget closed` : `${w.title} widget opened`);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-[11px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      w.isOpen
                        ? 'bg-[#202432] dark:bg-[#F6D88B] text-[#F8F5EF] dark:text-[#202432]'
                        : 'border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] text-[#202432] dark:text-[#F5F2EB]'
                    }`}
                  >
                    {w.isOpen ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Launch
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right 7 Columns: Live Desktop Widget Stage + Customizer */}
        <div className="xl:col-span-7 space-y-5">
          {activeWidget && (
            <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
                  Customize “{activeWidget.title}”
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateWidgetConfig(activeWidget.id, {
                      alwaysOnTop: !activeWidget.alwaysOnTop,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/10 px-3 py-1.5 text-xs font-medium text-[#202432] dark:text-[#F5F2EB]"
                >
                  {activeWidget.alwaysOnTop ? (
                    <>
                      <Pin className="h-3.5 w-3.5" />
                      Always on top
                    </>
                  ) : (
                    <>
                      <PinOff className="h-3.5 w-3.5 opacity-60" />
                      Normal layer
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-2">
                    Widget surface shade
                  </span>
                  <ColorSwatchPicker
                    value={activeWidget.accentColor}
                    onChange={(accentColor) =>
                      updateWidgetConfig(activeWidget.id, { accentColor })
                    }
                    size="sm"
                  />
                </div>

                <div className="w-48">
                  <div className="flex items-center justify-between text-xs text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                    <span>Opacity</span>
                    <span className="tabular-nums">{activeWidget.opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={65}
                    max={100}
                    value={activeWidget.opacity}
                    onChange={(e) =>
                      updateWidgetConfig(activeWidget.id, { opacity: Number(e.target.value) })
                    }
                    className="w-full accent-[#202432] dark:accent-[#F6D88B]"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Simulated Desktop Stage showing Active Floating Widget Windows */}
          <section className="rounded-[22px] border border-black/[0.08] dark:border-white/[0.09] bg-[#EFE9DD] dark:bg-[#131620] p-6 min-h-[360px]">
            <div className="mb-4 flex items-center justify-between text-xs text-[#5B6172] dark:text-[#A2A9BD]">
              <span>Active Desktop Widgets ({openWidgets.length})</span>
              <span>Independent frameless windows on Windows</span>
            </div>

            {openWidgets.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-sm text-[#5B6172] dark:text-[#A2A9BD]">
                Toggle any widget on the left to preview it on your desktop canvas.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {openWidgets.map((w) => {
                  const swatch = PASTEL_PALETTE[w.accentColor];
                  const bg = isDark ? swatch.darkBg : swatch.lightBg;
                  const border = isDark ? swatch.darkBorder : swatch.lightBorder;
                  const ink = isDark ? swatch.darkInk : swatch.lightInk;

                  return (
                    <div
                      key={w.id}
                      style={{
                        backgroundColor: bg,
                        borderColor: border,
                        color: ink,
                        opacity: w.opacity / 100,
                      }}
                      className="rounded-[18px] border p-4 nook-shadow-md"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 pb-2 border-b border-black/10 dark:border-white/10">
                        <div className="flex items-center gap-1.5">
                          <GripHorizontal className="h-3.5 w-3.5 opacity-55" />
                          <span className="text-xs font-semibold">{w.title}</span>
                        </div>
                        <span className="text-[10px] opacity-65">
                          {w.alwaysOnTop ? 'On top' : 'Desktop'}
                        </span>
                      </div>
                      {renderWidgetPreviewContent(w)}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
