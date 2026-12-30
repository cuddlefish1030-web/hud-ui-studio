import { HUD_METRICS } from '../types/hud.ts';
import type { DockSide, FloatingBounds } from '../types/hud.ts';

export interface ViewportSize {
  width: number;
  height: number;
}

/**
 * Clamps floating panel bounds inside the visible viewport with a guaranteed safe margin.
 */
export function clampFloatingBounds(
  next: FloatingBounds,
  viewport: ViewportSize,
  margin: number = HUD_METRICS.safeMargin,
): FloatingBounds {
  const maxW = Math.min(
    HUD_METRICS.maxWidth,
    Math.max(HUD_METRICS.minWidth, viewport.width - margin * 2),
  );
  const maxH = Math.min(
    HUD_METRICS.maxHeight,
    Math.max(HUD_METRICS.minHeight, viewport.height - margin * 2),
  );
  const width = Math.max(HUD_METRICS.minWidth, Math.min(next.width, maxW));
  const height = Math.max(HUD_METRICS.minHeight, Math.min(next.height, maxH));
  const x = Math.max(margin, Math.min(next.x, viewport.width - width - margin));
  const y = Math.max(margin, Math.min(next.y, viewport.height - height - margin));
  return { x, y, width, height };
}

/**
 * Clamps a floating window's (x, y) origin given fixed dimensions and optional top/bottom clearance.
 */
export function clampPoint(
  x: number,
  y: number,
  panelWidth: number,
  panelHeight: number,
  viewport: ViewportSize,
  insets: { top?: number; right?: number; bottom?: number; left?: number } = {},
): { x: number; y: number } {
  const left = insets.left ?? HUD_METRICS.safeMargin;
  const right = insets.right ?? HUD_METRICS.safeMargin;
  const top = insets.top ?? HUD_METRICS.safeMargin;
  const bottom = insets.bottom ?? HUD_METRICS.safeMargin;

  const maxX = Math.max(left, viewport.width - panelWidth - right);
  const maxY = Math.max(top, viewport.height - panelHeight - bottom);

  return {
    x: Math.max(left, Math.min(x, maxX)),
    y: Math.max(top, Math.min(y, maxY)),
  };
}

/**
 * Detects whether a dragged floating window has entered the magnetic left or right edge snap zone.
 */
export function detectSnapEdge(
  rawX: number,
  panelWidth: number,
  viewportWidth: number,
  threshold: number = HUD_METRICS.snapThreshold,
): DockSide | null {
  if (rawX <= threshold) return 'left';
  if (rawX + panelWidth >= viewportWidth - threshold) return 'right';
  return null;
}
