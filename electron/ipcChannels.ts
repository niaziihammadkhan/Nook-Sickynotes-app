export const IPC_CHANNELS = {
  APP_GET_VERSION: 'nook:app:get-version',
  WINDOW_MINIMIZE: 'nook:window:minimize',
  WINDOW_MAXIMIZE_TOGGLE: 'nook:window:maximize-toggle',
  WINDOW_CLOSE: 'nook:window:close',
  NOTE_OPEN_FLOATING: 'nook:note:open-floating',
  NOTE_CLOSE_FLOATING: 'nook:note:close-floating',
  NOTE_SET_ALWAYS_ON_TOP: 'nook:note:set-always-on-top',
  WIDGET_OPEN: 'nook:widget:open',
  WIDGET_CLOSE: 'nook:widget:close',
  NOTIFICATION_SEND_TEST: 'nook:notification:send-test',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];

const ALLOWED_CHANNELS = new Set<string>(Object.values(IPC_CHANNELS));

export function isAllowedChannel(channel: string): channel is IpcChannel {
  return ALLOWED_CHANNELS.has(channel);
}

export interface FloatingNoteBoundsPayload {
  noteId: string;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
    alwaysOnTop: boolean;
  };
}

export function isValidEntityId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
}

export function isValidBounds(bounds: unknown): bounds is FloatingNoteBoundsPayload['bounds'] {
  if (!bounds || typeof bounds !== 'object') return false;
  const candidate = bounds as Record<string, unknown>;
  return (
    typeof candidate.x === 'number' &&
    Number.isFinite(candidate.x) &&
    typeof candidate.y === 'number' &&
    Number.isFinite(candidate.y) &&
    typeof candidate.width === 'number' &&
    candidate.width >= 200 &&
    candidate.width <= 1600 &&
    typeof candidate.height === 'number' &&
    candidate.height >= 180 &&
    candidate.height <= 1400 &&
    typeof candidate.alwaysOnTop === 'boolean'
  );
}
