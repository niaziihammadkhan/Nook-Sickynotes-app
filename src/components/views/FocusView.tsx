import { Play, Pause, RotateCcw, SkipForward, Bell, CheckCircle2 } from 'lucide-react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { useNookStore } from '../../store/useNookStore';
import { FocusMode } from '../../types/nook';
import { formatRelativeTimestamp } from '../../utils/dateUtils';

export function FocusView() {
  const focusMode = useNookStore((s) => s.focusMode);
  const focusSecondsRemaining = useNookStore((s) => s.focusSecondsRemaining);
  const focusRunning = useNookStore((s) => s.focusRunning);
  const focusCycleCount = useNookStore((s) => s.focusCycleCount);
  const focusLinkedTaskId = useNookStore((s) => s.focusLinkedTaskId);
  const focusSessions = useNookStore((s) => s.focusSessions);
  const tasks = useNookStore((s) => s.tasks);
  const settings = useNookStore((s) => s.settings);

  const setFocusMode = useNookStore((s) => s.setFocusMode);
  const setFocusRunning = useNookStore((s) => s.setFocusRunning);
  const resetFocusTimer = useNookStore((s) => s.resetFocusTimer);
  const setFocusLinkedTaskId = useNookStore((s) => s.setFocusLinkedTaskId);
  const completeCurrentFocusSession = useNookStore((s) => s.completeCurrentFocusSession);
  const updateSettings = useNookStore((s) => s.updateSettings);

  const totalSeconds =
    (focusMode === 'focus'
      ? settings.focusMinutes
      : focusMode === 'short_break'
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes) * 60;

  const progress = totalSeconds > 0 ? (totalSeconds - focusSecondsRemaining) / totalSeconds : 0;
  const radius = 116;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mins = String(Math.floor(focusSecondsRemaining / 60)).padStart(2, '0');
  const secs = String(focusSecondsRemaining % 60).padStart(2, '0');

  const accent = PASTEL_PALETTE[settings.accentColor];
  const openTasks = tasks.filter((t) => !t.completed);
  const cyclePosition = focusCycleCount % 4;

  const modes: { id: FocusMode; label: string; mins: number }[] = [
    { id: 'focus', label: 'Focus', mins: settings.focusMinutes },
    { id: 'short_break', label: 'Short Break', mins: settings.shortBreakMinutes },
    { id: 'long_break', label: 'Long Break', mins: settings.longBreakMinutes },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
          Focus
        </h1>
        <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
          Gentle Pomodoro intervals with custom durations and session log
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Main Timer Stage */}
        <section className="xl:col-span-7 rounded-[22px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-7 nook-shadow-sm flex flex-col items-center justify-between">
          {/* Mode Segmented Control */}
          <div className="flex items-center gap-1 rounded-[14px] bg-[#F1ECE2] dark:bg-[#161923] p-1">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFocusMode(m.id)}
                className={`rounded-[10px] px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  focusMode === m.id
                    ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs font-semibold'
                    : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
                }`}
              >
                {m.label} · {m.mins}m
              </button>
            ))}
          </div>

          {/* Circular Progress Dial */}
          <div className="relative my-8 flex h-[270px] w-[270px] items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 264 264">
              <circle
                cx="132"
                cy="132"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-black/[0.06] dark:text-white/[0.07]"
              />
              <circle
                cx="132"
                cy="132"
                r={radius}
                fill="none"
                stroke={accent.hex}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="font-mono-tabular text-5xl font-semibold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
                {mins}:{secs}
              </div>
              <p className="mt-2 text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD]">
                {focusMode === 'focus'
                  ? 'Stay with one thing'
                  : focusMode === 'short_break'
                    ? 'Rest your eyes'
                    : 'Take a longer pause'}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFocusTimer}
              title="Reset timer"
              className="inline-flex items-center gap-1.5 rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-4 py-2.5 text-sm font-medium text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>

            <button
              type="button"
              onClick={() => setFocusRunning(!focusRunning)}
              style={{ backgroundColor: accent.hex, color: '#202432' }}
              className="inline-flex items-center gap-2 rounded-[16px] px-7 py-2.5 text-sm font-bold shadow-xs transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              {focusRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {focusSecondsRemaining < totalSeconds ? 'Resume' : 'Start Focus'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={completeCurrentFocusSession}
              title="Complete session now"
              className="inline-flex items-center gap-1.5 rounded-[14px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-4 py-2.5 text-sm font-medium text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] whitespace-nowrap"
            >
              <SkipForward className="h-4 w-4" />
              Finish
            </button>
          </div>

          {/* 4-Session Cycle Indicator */}
          <div className="mt-6 flex items-center gap-3 text-xs text-[#5B6172] dark:text-[#A2A9BD]">
            <span>Cycle progress:</span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3].map((slot) => (
                <span
                  key={slot}
                  style={
                    slot < cyclePosition
                      ? { backgroundColor: accent.hex }
                      : undefined
                  }
                  className={`h-2.5 w-6 rounded-full transition-colors ${
                    slot < cyclePosition
                      ? 'border border-black/10'
                      : 'bg-black/[0.08] dark:bg-white/[0.1]'
                  }`}
                />
              ))}
            </div>
            <span className="tabular-nums font-medium text-[#202432] dark:text-[#F5F2EB]">
              {focusCycleCount} completed
            </span>
          </div>
        </section>

        {/* Right 5 Columns: Configuration & Focus History */}
        <div className="space-y-6 xl:col-span-5">
          {/* Session Setup */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
              Session Setup
            </h2>

            <div>
              <label className="block text-xs font-medium text-[#5B6172] dark:text-[#A2A9BD] mb-1.5">
                Working on task
              </label>
              <select
                value={focusLinkedTaskId ?? ''}
                onChange={(e) => setFocusLinkedTaskId(e.target.value || null)}
                className="w-full rounded-[12px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-xs text-[#202432] dark:text-[#F5F2EB]"
              >
                <option value="">General deep work (no linked task)</option>
                {openTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">
                  Focus (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={settings.focusMinutes}
                  onChange={(e) =>
                    updateSettings({
                      focusMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 25)),
                    })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 tabular-nums text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">
                  Short (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={settings.shortBreakMinutes}
                  onChange={(e) =>
                    updateSettings({
                      shortBreakMinutes: Math.max(1, Math.min(30, Number(e.target.value) || 5)),
                    })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 tabular-nums text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
              <div>
                <label className="block text-[#5B6172] dark:text-[#A2A9BD] mb-1">
                  Long (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={settings.longBreakMinutes}
                  onChange={(e) =>
                    updateSettings({
                      longBreakMinutes: Math.max(5, Math.min(60, Number(e.target.value) || 15)),
                    })
                  }
                  className="w-full rounded-[10px] border border-black/[0.08] dark:border-white/[0.09] bg-[#F8F5EF] dark:bg-[#161923] px-2.5 py-1.5 tabular-nums text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
            </div>

            <label className="flex items-center justify-between rounded-[12px] bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5 text-xs cursor-pointer">
              <span className="inline-flex items-center gap-2 font-medium text-[#202432] dark:text-[#F5F2EB]">
                <Bell className="h-3.5 w-3.5 text-[#5B6172] dark:text-[#A2A9BD]" />
                Notify when interval finishes
              </span>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[#202432]"
              />
            </label>
          </section>

          {/* Focus History */}
          <section className="rounded-[20px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-5 nook-shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">
                Focus History
              </h2>
              <span className="tabular-nums text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                {focusSessions.length} sessions
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5 max-h-[280px] overflow-y-auto nook-scrollbar pr-1">
              {focusSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5B6172] dark:text-[#B8D9C5]" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#202432] dark:text-[#F5F2EB]">
                        {session.label}
                      </div>
                      <div className="text-[11px] text-[#5B6172] dark:text-[#A2A9BD]">
                        {session.mode === 'focus'
                          ? 'Focus'
                          : session.mode === 'short_break'
                            ? 'Short break'
                            : 'Long break'}{' '}
                        · {formatRelativeTimestamp(session.completedAt)}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular font-medium text-[#202432] dark:text-[#F5F2EB] shrink-0">
                    {session.durationMinutes}m
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
