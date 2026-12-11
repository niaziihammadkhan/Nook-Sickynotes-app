import { app, BrowserWindow, ipcMain, Notification, screen, shell } from 'electron';
import path from 'node:path';
import {
  IPC_CHANNELS,
  isValidBounds,
  isValidEntityId,
} from './ipcChannels';
import { ensureVisibleBounds } from './windowBounds';

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
const devServerUrl = process.env.VITE_DEV_SERVER_URL ?? 'http://localhost:3000';

let mainWindow: BrowserWindow | null = null;
const floatingNoteWindows = new Map<string, BrowserWindow>();
const widgetWindows = new Map<string, BrowserWindow>();

const singleInstanceLock = app.requestSingleInstanceLock();
if (!singleInstanceLock) {
  app.quit();
}

function getPreloadPath(): string {
  return path.join(__dirname, 'preload.js');
}

function loadRendererRoute(targetWindow: BrowserWindow, hashRoute = ''): void {
  if (isDev) {
    const suffix = hashRoute ? `#${hashRoute}` : '';
    void targetWindow.loadURL(`${devServerUrl}${suffix}`);
  } else {
    const indexPath = path.join(__dirname, '../dist/index.html');
    void targetWindow.loadFile(indexPath, hashRoute ? { hash: hashRoute } : undefined);
  }
}

function attachSecurityGuards(win: BrowserWindow): void {
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        void shell.openExternal(parsed.toString());
      }
    } catch {
      // Ignore malformed external URLs
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, targetUrl) => {
    const allowedOrigin = isDev ? new URL(devServerUrl).origin : 'file://';
    if (!targetUrl.startsWith(allowedOrigin)) {
      event.preventDefault();
    }
  });
}

function createMainWindow(): BrowserWindow {
  const displays = screen.getAllDisplays().map((d) => d.workArea);
  const safeBounds = ensureVisibleBounds(null, displays, {
    x: 0,
    y: 0,
    width: 1320,
    height: 840,
  });

  const win = new BrowserWindow({
    x: safeBounds.x,
    y: safeBounds.y,
    width: safeBounds.width,
    height: safeBounds.height,
    minWidth: 960,
    minHeight: 640,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#F8F5EF',
    show: false,
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  attachSecurityGuards(win);
  loadRendererRoute(win);

  win.once('ready-to-show', () => {
    win.show();
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  return win;
}

function openFloatingNoteWindow(
  noteId: string,
  requestedBounds: { x: number; y: number; width: number; height: number; alwaysOnTop: boolean }
): void {
  const existing = floatingNoteWindows.get(noteId);
  if (existing && !existing.isDestroyed()) {
    existing.focus();
    return;
  }

  const displays = screen.getAllDisplays().map((d) => d.workArea);
  const safeBounds = ensureVisibleBounds(requestedBounds, displays, {
    x: 160,
    y: 120,
    width: 320,
    height: 360,
  });

  const noteWin = new BrowserWindow({
    x: safeBounds.x,
    y: safeBounds.y,
    width: safeBounds.width,
    height: safeBounds.height,
    minWidth: 240,
    minHeight: 220,
    frame: false,
    transparent: true,
    alwaysOnTop: requestedBounds.alwaysOnTop,
    resizable: true,
    skipTaskbar: false,
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  attachSecurityGuards(noteWin);
  loadRendererRoute(noteWin, `/floating-note/${encodeURIComponent(noteId)}`);

  floatingNoteWindows.set(noteId, noteWin);

  // Closing a floating note window never deletes note content; it only closes the window.
  noteWin.on('closed', () => {
    floatingNoteWindows.delete(noteId);
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.APP_GET_VERSION, () => app.getVersion());

  ipcMain.handle(IPC_CHANNELS.WINDOW_MINIMIZE, () => {
    mainWindow?.minimize();
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_MAXIMIZE_TOGGLE, () => {
    if (!mainWindow) return;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE, () => {
    mainWindow?.close();
  });

  ipcMain.handle(IPC_CHANNELS.NOTE_OPEN_FLOATING, (_event, payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const { noteId, bounds } = payload as { noteId?: unknown; bounds?: unknown };
    if (!isValidEntityId(noteId) || !isValidBounds(bounds)) return;
    openFloatingNoteWindow(noteId, bounds);
  });

  ipcMain.handle(IPC_CHANNELS.NOTE_CLOSE_FLOATING, (_event, noteId: unknown) => {
    if (!isValidEntityId(noteId)) return;
    const target = floatingNoteWindows.get(noteId);
    if (target && !target.isDestroyed()) {
      target.close();
    }
  });

  ipcMain.handle(IPC_CHANNELS.NOTE_SET_ALWAYS_ON_TOP, (_event, payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const { noteId, alwaysOnTop } = payload as { noteId?: unknown; alwaysOnTop?: unknown };
    if (!isValidEntityId(noteId) || typeof alwaysOnTop !== 'boolean') return;
    const target = floatingNoteWindows.get(noteId);
    if (target && !target.isDestroyed()) {
      target.setAlwaysOnTop(alwaysOnTop);
    }
  });

  ipcMain.handle(IPC_CHANNELS.WIDGET_OPEN, (_event, widgetId: unknown) => {
    if (!isValidEntityId(widgetId)) return;
    const existing = widgetWindows.get(widgetId);
    if (existing && !existing.isDestroyed()) {
      existing.focus();
      return;
    }

    const displays = screen.getAllDisplays().map((d) => d.workArea);
    const safeBounds = ensureVisibleBounds(null, displays, {
      x: 180,
      y: 140,
      width: 300,
      height: 260,
    });

    const widgetWin = new BrowserWindow({
      x: safeBounds.x,
      y: safeBounds.y,
      width: safeBounds.width,
      height: safeBounds.height,
      frame: false,
      transparent: true,
      resizable: true,
      webPreferences: {
        preload: getPreloadPath(),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
      },
    });

    attachSecurityGuards(widgetWin);
    loadRendererRoute(widgetWin, `/widget/${encodeURIComponent(widgetId)}`);
    widgetWindows.set(widgetId, widgetWin);
    widgetWin.on('closed', () => widgetWindows.delete(widgetId));
  });

  ipcMain.handle(IPC_CHANNELS.WIDGET_CLOSE, (_event, widgetId: unknown) => {
    if (!isValidEntityId(widgetId)) return;
    const target = widgetWindows.get(widgetId);
    if (target && !target.isDestroyed()) {
      target.close();
    }
  });

  ipcMain.handle(IPC_CHANNELS.NOTIFICATION_SEND_TEST, (_event, payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const { title, body } = payload as { title?: unknown; body?: unknown };
    if (typeof title !== 'string' || typeof body !== 'string') return;
    if (Notification.isSupported()) {
      new Notification({
        title: title.slice(0, 80),
        body: body.slice(0, 200),
      }).show();
    }
  });
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  registerIpcHandlers();
  mainWindow = createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
