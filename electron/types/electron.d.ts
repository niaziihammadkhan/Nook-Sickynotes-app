declare module 'electron' {
  export interface Rectangle {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface Display {
    id: number;
    workArea: Rectangle;
    bounds: Rectangle;
  }

  export interface WebPreferences {
    preload?: string;
    contextIsolation?: boolean;
    nodeIntegration?: boolean;
    sandbox?: boolean;
    webSecurity?: boolean;
    allowRunningInsecureContent?: boolean;
  }

  export interface BrowserWindowConstructorOptions {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    minWidth?: number;
    minHeight?: number;
    frame?: boolean;
    transparent?: boolean;
    alwaysOnTop?: boolean;
    resizable?: boolean;
    skipTaskbar?: boolean;
    titleBarStyle?: 'default' | 'hidden' | 'hiddenInset' | 'customButtonsOnHover';
    backgroundColor?: string;
    show?: boolean;
    webPreferences?: WebPreferences;
  }

  export class WebContents {
    setWindowOpenHandler(
      handler: (details: { url: string }) => { action: 'deny' | 'allow' }
    ): void;
    on(
      event: 'will-navigate',
      listener: (event: { preventDefault: () => void }, url: string) => void
    ): void;
  }

  export class BrowserWindow {
    constructor(options?: BrowserWindowConstructorOptions);
    webContents: WebContents;
    static getAllWindows(): BrowserWindow[];
    loadURL(url: string): Promise<void>;
    loadFile(filePath: string, options?: { hash?: string }): Promise<void>;
    show(): void;
    focus(): void;
    minimize(): void;
    maximize(): void;
    unmaximize(): void;
    isMaximized(): boolean;
    isMinimized(): boolean;
    restore(): void;
    close(): void;
    isDestroyed(): boolean;
    setAlwaysOnTop(flag: boolean): void;
    once(event: 'ready-to-show', listener: () => void): void;
    on(event: 'closed', listener: () => void): void;
  }

  export const app: {
    requestSingleInstanceLock(): boolean;
    getVersion(): string;
    quit(): void;
    whenReady(): Promise<void>;
    on(event: string, listener: (...args: unknown[]) => void): void;
  };

  export const ipcMain: {
    handle(
      channel: string,
      listener: (event: unknown, ...args: unknown[]) => unknown
    ): void;
  };

  export const ipcRenderer: {
    invoke<T = unknown>(channel: string, ...args: unknown[]): Promise<T>;
  };

  export const contextBridge: {
    exposeInMainWorld(apiKey: string, api: unknown): void;
  };

  export const screen: {
    getAllDisplays(): Display[];
  };

  export const shell: {
    openExternal(url: string): Promise<void>;
  };

  export class Notification {
    constructor(options: { title: string; body: string });
    static isSupported(): boolean;
    show(): void;
  }
}
