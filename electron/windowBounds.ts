export interface WindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DisplayWorkArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Ensures saved window bounds stay visible even if a secondary monitor
 * was disconnected or Windows scaling changed since last launch.
 */
export function ensureVisibleBounds(
  saved: Partial<WindowRect> | null | undefined,
  displays: DisplayWorkArea[],
  fallback: WindowRect
): WindowRect {
  const primary = displays[0] ?? { x: 0, y: 0, width: 1440, height: 900 };

  const width = clamp(saved?.width ?? fallback.width, 220, Math.max(320, primary.width));
  const height = clamp(saved?.height ?? fallback.height, 180, Math.max(240, primary.height));

  if (typeof saved?.x !== 'number' || typeof saved?.y !== 'number') {
    return {
      x: Math.round(primary.x + (primary.width - width) / 2),
      y: Math.round(primary.y + (primary.height - height) / 2),
      width,
      height,
    };
  }

  const minVisibleEdge = 64;
  const intersectsAnyDisplay = displays.some((area) => {
    const overlapX =
      Math.min(saved.x! + width, area.x + area.width) - Math.max(saved.x!, area.x);
    const overlapY =
      Math.min(saved.y! + height, area.y + area.height) - Math.max(saved.y!, area.y);
    return overlapX >= minVisibleEdge && overlapY >= minVisibleEdge;
  });

  if (intersectsAnyDisplay) {
    return { x: Math.round(saved.x), y: Math.round(saved.y), width, height };
  }

  return {
    x: Math.round(primary.x + (primary.width - width) / 2),
    y: Math.round(primary.y + (primary.height - height) / 2),
    width,
    height,
  };
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}
