export type HudMode = 'workspace' | 'overlay' | 'focus';
export type HudTheme = 'obsidian' | 'tactical' | 'daylight';
export type WindowDisplayState = 'expanded' | 'pill' | 'docked';
export type DockSide = 'left' | 'right';

export interface FloatingBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HudToast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface NoteItem {
  id: string;
  text: string;
  done: boolean;
}

export const HUD_METRICS = {
  safeMargin: 16,
  snapThreshold: 28,
  clickDragThreshold: 4,
  minWidth: 272,
  minHeight: 224,
  maxWidth: 520,
  maxHeight: 540,
} as const;

export const Z_LAYERS = {
  baseCanvas: 0,
  perimeterHud: 100,
  passiveFeed: 150,
  floatingWindow: 200,
  floatingActive: 210,
  toastStack: 300,
  blueprintLabels: 350,
  commandModal: 400,
} as const;
