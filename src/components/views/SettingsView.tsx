import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Bell,
  Keyboard,
  Palette,
  Monitor,
  Database,
} from 'lucide-react';
import { useNookStore } from '../../store/useNookStore';
import {
  AnimationIntensity,
  FontChoice,
  ThemeMode,
} from '../../types/nook';
import { ColorSwatchPicker } from '../ui/ColorSwatchPicker';
import { NoteStyleSelector } from '../ui/NoteStyleSelector';

type SettingsTab = 'appearance' | 'behaviour' | 'notifications' | 'data' | 'shortcuts';

export function SettingsView({ isDark }: { isDark: boolean }) {
  const settings = useNookStore((s) => s.settings);
  const notes = useNookStore((s) => s.notes);
  const tasks = useNookStore((s) => s.tasks);
  const reminders = useNookStore((s) => s.reminders);

  const updateSettings = useNookStore((s) => s.updateSettings);
  const resetDemoData = useNookStore((s) => s.resetDemoData);
  const clearAllData = useNookStore((s) => s.clearAllData);
  const importWorkspaceSnapshot = useNookStore((s) => s.importWorkspaceSnapshot);
  const showToast = useNookStore((s) => s.showToast);

  const [tab, setTab] = useState<SettingsTab>('appearance');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const payload = {
      app: 'Nook',
      exportedAt: new Date().toISOString(),
      notes,
      tasks,
      reminders,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported as JSON');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importWorkspaceSnapshot(String(reader.result ?? ''));
      if (!result.ok) {
        showToast(result.error ?? 'Failed to import backup');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleTestNotification = () => {
    if (window.nookAPI?.isElectron) {
      void window.nookAPI.notifications.sendTest(
        'Nook Reminder',
        'Notifications are configured and ready on Windows.'
      );
    } else if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Nook Reminder', {
        body: 'Notifications are configured and ready.',
      });
    } else {
      showToast('Test notification triggered (Windows native toast in Electron)');
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'behaviour', label: 'Behaviour', icon: Monitor },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data & Backup', icon: Database },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#202432] dark:text-[#F5F2EB]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[#5B6172] dark:text-[#A2A9BD]">
          Tailor Nook’s appearance, desktop behaviour, notifications, and local backups
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-[14px] bg-[#F1ECE2] dark:bg-[#202432] p-1 w-fit">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#FFFDF9] dark:bg-[#2D3347] text-[#202432] dark:text-[#F5F2EB] shadow-2xs font-semibold'
                  : 'text-[#5B6172] dark:text-[#A2A9BD] hover:text-[#202432] dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div className="max-w-3xl rounded-[22px] border border-black/[0.07] dark:border-white/[0.08] bg-[#FFFDF9] dark:bg-[#202432] p-6 nook-shadow-sm space-y-6">
        {tab === 'appearance' && (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateSettings({ theme: mode })}
                    className={`rounded-[12px] border px-4 py-2 text-xs font-medium capitalize ${
                      settings.theme === mode
                        ? 'border-[#202432] dark:border-[#F6D88B] bg-[#202432] dark:bg-[#F6D88B] text-[#F8F5EF] dark:text-[#202432]'
                        : 'border-black/10 dark:border-white/10 text-[#5B6172] dark:text-[#A2A9BD]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
              <div>
                <div className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-2">
                  Accent colour
                </div>
                <ColorSwatchPicker
                  value={settings.accentColor}
                  onChange={(accentColor) => updateSettings({ accentColor })}
                  includeCream={false}
                />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-2">
                  Default sticky note shade
                </div>
                <ColorSwatchPicker
                  value={settings.defaultNoteColor}
                  onChange={(defaultNoteColor) => updateSettings({ defaultNoteColor })}
                  includeCream
                />
              </div>
            </div>

            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
              <div className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-2">
                Default physical sticky note design
              </div>
              <NoteStyleSelector
                value={settings.defaultNoteStyle}
                color={settings.defaultNoteColor}
                isDark={isDark}
                onChange={(defaultNoteStyle) => updateSettings({ defaultNoteStyle })}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
              <div>
                <label className="block text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-1.5">
                  Font style
                </label>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => updateSettings({ fontFamily: e.target.value as FontChoice })}
                  className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-xs text-[#202432] dark:text-[#F5F2EB]"
                >
                  <option value="plus-jakarta">Plus Jakarta Sans + DM Sans</option>
                  <option value="dm-sans">DM Sans Clean</option>
                  <option value="system">Windows System UI</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-1.5">
                  Animation intensity
                </label>
                <select
                  value={settings.animationIntensity}
                  onChange={(e) =>
                    updateSettings({ animationIntensity: e.target.value as AnimationIntensity })
                  }
                  className="w-full rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3 py-2 text-xs text-[#202432] dark:text-[#F5F2EB]"
                >
                  <option value="full">Full smooth transitions</option>
                  <option value="reduced">Reduced motion</option>
                  <option value="none">Instant (no animation)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#202432] dark:text-[#F5F2EB]">
                    Floating window opacity
                  </span>
                  <span className="tabular-nums text-[#5B6172] dark:text-[#A2A9BD]">
                    {settings.windowTransparency}%
                  </span>
                </div>
                <input
                  type="range"
                  min={70}
                  max={100}
                  value={settings.windowTransparency}
                  onChange={(e) =>
                    updateSettings({ windowTransparency: Number(e.target.value) })
                  }
                  className="w-full accent-[#202432] dark:accent-[#F6D88B]"
                />
              </div>

              <label className="flex items-center justify-between rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3 cursor-pointer">
                <div>
                  <div className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                    Compact layout
                  </div>
                  <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                    Tighter sidebar and card spacing for smaller laptop screens
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.compactLayout}
                  onChange={(e) => updateSettings({ compactLayout: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#202432]"
                />
              </label>
            </div>
          </>
        )}

        {tab === 'behaviour' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#202432] dark:text-[#F5F2EB] mb-1.5">
                Display name for greeting
              </label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => updateSettings({ userName: e.target.value })}
                className="w-full max-w-xs rounded-[12px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] px-3.5 py-2 text-sm text-[#202432] dark:text-[#F5F2EB]"
              />
            </div>

            {(
              [
                {
                  key: 'launchOnStartup',
                  title: 'Launch Nook on Windows startup',
                  desc: 'Restore floating sticky notes and background reminders automatically when signing in',
                },
                {
                  key: 'minimizeToTray',
                  title: 'Minimise to Windows system tray',
                  desc: 'Keep reminders and floating notes active when the main dashboard closes',
                },
                {
                  key: 'startMinimized',
                  title: 'Start minimised in tray',
                  desc: 'Open quietly in the background on startup without showing the full dashboard',
                },
                {
                  key: 'defaultAlwaysOnTop',
                  title: 'Pin new floating notes on top by default',
                  desc: 'Keep newly popped-out sticky notes above other application windows',
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex items-center justify-between gap-4 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                    {opt.title}
                  </div>
                  <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">{opt.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings[opt.key]}
                  onChange={(e) => updateSettings({ [opt.key]: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#202432]"
                />
              </label>
            ))}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                  Desktop notifications
                </div>
                <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                  Show native Windows notifications for task reminders and Pomodoro breaks
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => updateSettings({ notificationsEnabled: e.target.checked })}
                className="h-4 w-4 rounded accent-[#202432]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                  Notification chime
                </div>
                <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                  Play a soft sound when a reminder triggers
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationSound}
                onChange={(e) => updateSettings({ notificationSound: e.target.checked })}
                className="h-4 w-4 rounded accent-[#202432]"
              />
            </label>

            <div className="flex items-center justify-between rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3">
              <div>
                <div className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                  Default reminder lead time
                </div>
                <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                  Notify before a scheduled task begins
                </div>
              </div>
              <select
                value={settings.reminderLeadMinutes}
                onChange={(e) =>
                  updateSettings({ reminderLeadMinutes: Number(e.target.value) })
                }
                className="rounded-[10px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] px-3 py-1.5 text-xs text-[#202432] dark:text-[#F5F2EB]"
              >
                <option value={5}>5 minutes before</option>
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
                <option value={60}>1 hour before</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleTestNotification}
              className="inline-flex items-center gap-2 rounded-[12px] border border-black/10 dark:border-white/10 px-4 py-2 text-xs font-semibold text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
            >
              <Bell className="h-3.5 w-3.5" />
              Send test notification
            </button>
          </div>
        )}

        {tab === 'data' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-3 rounded-[16px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] p-4 text-left hover:border-black/20"
              >
                <Download className="h-5 w-5 text-[#202432] dark:text-[#F6D88B]" />
                <div>
                  <div className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                    Export backup
                  </div>
                  <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                    Download all notes, tasks, and settings as JSON
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-3 rounded-[16px] border border-black/10 dark:border-white/10 bg-[#F8F5EF] dark:bg-[#161923] p-4 text-left hover:border-black/20"
              >
                <Upload className="h-5 w-5 text-[#202432] dark:text-[#B8D9C5]" />
                <div>
                  <div className="text-sm font-semibold text-[#202432] dark:text-[#F5F2EB]">
                    Import or restore
                  </div>
                  <div className="text-xs text-[#5B6172] dark:text-[#A2A9BD]">
                    Restore a previously saved Nook JSON snapshot
                  </div>
                </div>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/[0.06] dark:border-white/[0.07]">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-2 rounded-[12px] border border-black/10 dark:border-white/10 px-4 py-2 text-xs font-semibold text-[#202432] dark:text-[#F5F2EB] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore sample workspace
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-2 rounded-[12px] border border-[#DC2626]/30 px-4 py-2 text-xs font-semibold text-[#B91C1C] dark:text-[#F88E8E] hover:bg-[#DC2626]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear all data
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#B91C1C] dark:text-[#F88E8E]">
                    Confirm delete everything?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearAllData();
                      setConfirmClear(false);
                    }}
                    className="rounded-[10px] bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-[10px] px-3 py-1.5 text-xs font-medium text-[#5B6172]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'shortcuts' && (
          <div className="space-y-3">
            {(
              [
                { key: 'quickNote', label: 'Global quick-add sticky note' },
                { key: 'quickTask', label: 'Global quick-add task' },
                { key: 'toggleDashboard', label: 'Show or hide Nook dashboard' },
                { key: 'openTasks', label: 'Jump to Task Manager' },
              ] as const
            ).map((sc) => (
              <div
                key={sc.key}
                className="flex items-center justify-between gap-4 rounded-[14px] bg-[#F8F5EF] dark:bg-[#161923] px-4 py-3"
              >
                <span className="text-sm font-medium text-[#202432] dark:text-[#F5F2EB]">
                  {sc.label}
                </span>
                <input
                  type="text"
                  value={settings.shortcuts[sc.key]}
                  onChange={(e) =>
                    updateSettings({
                      shortcuts: {
                        ...settings.shortcuts,
                        [sc.key]: e.target.value,
                      },
                    })
                  }
                  className="w-44 rounded-[10px] border border-black/10 dark:border-white/10 bg-[#FFFDF9] dark:bg-[#202432] px-3 py-1.5 text-center font-mono text-xs text-[#202432] dark:text-[#F5F2EB]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
