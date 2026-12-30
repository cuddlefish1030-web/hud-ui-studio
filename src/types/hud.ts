export type HudMode = 'workspace' | 'overlay' | 'focus';
export type HudTheme = 'obsidian' | 'tactical' | 'sunset' | 'aurora' | 'violet' | 'daylight';
export type PlatformMotion = 'pc-swiftui' | 'android-expressive';
export type SpringPreset = 'snappy' | 'bouncy' | 'smooth';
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

export interface PaletteOption {
  id: HudTheme;
  label: string;
  subtitle: string;
  swatches: [string, string, string];
}

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: 'obsidian',
    label: 'Obsidian Glass',
    subtitle: 'macOS SwiftUI Dark',
    swatches: ['#0b0e14', '#60a5fa', '#818cf8'],
  },
  {
    id: 'tactical',
    label: 'Tactical Cyan',
    subtitle: 'Telemetry HUD',
    swatches: ['#050b10', '#22d3ee', '#38bdf8'],
  },
  {
    id: 'sunset',
    label: 'Sunset Ember',
    subtitle: 'Copper & Sandstone',
    swatches: ['#e6dfd4', '#c2410c', '#d97706'],
  },
  {
    id: 'aurora',
    label: 'Aurora Mint',
    subtitle: 'Material You Emerald',
    swatches: ['#071311', '#34d399', '#2dd4bf'],
  },
  {
    id: 'violet',
    label: 'Velvet Violet',
    subtitle: 'AI Copilot Glow',
    swatches: ['#0e0a1a', '#c084fc', '#f472b6'],
  },
  {
    id: 'daylight',
    label: 'Daylight Frost',
    subtitle: 'iOS SwiftUI Light',
    swatches: ['#eef2f7', '#2563eb', '#0ea5e9'],
  },
];

export const SPRING_CURVES: Record<SpringPreset, { curve: string; duration: string; label: string }> = {
  snappy: {
    curve: 'cubic-bezier(0.22, 1.24, 0.36, 1)',
    duration: '260ms',
    label: 'Snappy',
  },
  bouncy: {
    curve: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    duration: '420ms',
    label: 'Bouncy',
  },
  smooth: {
    curve: 'cubic-bezier(0.16, 1, 0.3, 1)',
    duration: '360ms',
    label: 'Smooth',
  },
};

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
