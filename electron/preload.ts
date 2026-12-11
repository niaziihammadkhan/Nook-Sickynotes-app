import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from './ipcChannels';

const nookAPI = {
  isElectron: true,
  platform: process.platform,
  getAppVersion: (): Promise<string> => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
  windowControls: {
    minimize: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MINIMIZE),
    maximizeToggle: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MAXIMIZE_TOGGLE),
    close: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE),
  },
  floatingNotes: {
    open: (
      noteId: string,
      bounds: { x: number; y: number; width: number; height: number; alwaysOnTop: boolean }
    ): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.NOTE_OPEN_FLOATING, { noteId, bounds }),
    close: (noteId: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTE_CLOSE_FLOATING, noteId),
    setAlwaysOnTop: (noteId: string, alwaysOnTop: boolean): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTE_SET_ALWAYS_ON_TOP, { noteId, alwaysOnTop }),
  },
  widgets: {
    open: (widgetId: string): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.WIDGET_OPEN, widgetId),
    close: (widgetId: string): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.WIDGET_CLOSE, widgetId),
  },
  notifications: {
    sendTest: (title: string, body: string): Promise<void> =>
      ipcRenderer.invoke(IPC_CHANNELS.NOTIFICATION_SEND_TEST, { title, body }),
  },
};

contextBridge.exposeInMainWorld('nookAPI', nookAPI);
