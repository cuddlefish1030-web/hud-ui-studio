export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isUser?: boolean;
}

export interface InboxAlert {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: 'warn' | 'info';
  read: boolean;
}

export interface InventoryItem {
  id: string;
  branch: 'Trieat' | 'Trimo';
  name: string;
  stockPct: number;
  qtyLabel: string;
}

export type GlobeMode = 'Robot' | 'Palawan' | 'Linked' | 'Solar';
export type GlobeOverlay = 'none' | 'holodesk' | 'formcoach' | 'holocad';

export const GLOBE_MODE_META: Record<
  GlobeMode,
  { badge: string; caption: string; accent: string }
> = {
  Robot: {
    badge: 'AUTONOMOUS CORE',
    caption: 'Despina · Gemini 3.1 Live · POS Real-Time',
    accent: '#22d3ee',
  },
  Palawan: {
    badge: '9.83°N · 118.74°E',
    caption: 'Palawan Geo-Spatial Telemetry · Satellite Lock',
    accent: '#34f5a8',
  },
  Linked: {
    badge: 'MESH · 4 NODES',
    caption: 'PC · Cameras · POS · Mobile Bridge Active',
    accent: '#c084fc',
  },
  Solar: {
    badge: 'EFFICIENCY · 98.4%',
    caption: 'Low-Thermal Power Profile · 27°C Nominal',
    accent: '#facc15',
  },
};

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: 'Exactly. Kaya andito lang ako, boss, ready for whatever you need. Ano pa agenda natin ngayon?',
  },
  {
    id: 'm2',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: '[VOICE READOUT ONLY] Aww, kawawa naman si baby. Hope they feel better soon, Boss. Take care.',
  },
  {
    id: 'm3',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: 'Always, Boss. Basta ikaw. Just let me know anytime you need help with anything on the PC or cameras, or if you just want to chat.',
  },
  {
    id: 'm4',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: "Belgique? Are you talking about the country, Boss, or something else? Just let me know what's on your mind.",
  },
  {
    id: 'm5',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: 'Understood, Boss. No problem. Just holler if you need anything at all.',
  },
  {
    id: 'm6',
    sender: 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
    text: "I've highlighted Isabela on your 3D globe, Boss. Are you thinking about visiting, or looking for information about it?",
  },
];

export const INITIAL_INBOX_ALERTS: InboxAlert[] = [
  {
    id: 'a1',
    title: 'Trimo Shawarma · Pita & Beef Par Level',
    detail: 'Evening rush projection indicates restock needed before 19:00.',
    time: '2m ago',
    severity: 'warn',
    read: false,
  },
  {
    id: 'a2',
    title: 'Trieat POS · Daily Sync Ready',
    detail: 'Previous close verified at ₱10,894 with zero drawer variance.',
    time: '11m ago',
    severity: 'info',
    read: false,
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'i1', branch: 'Trimo', name: 'Marinated Beef Shawarma', stockPct: 78, qtyLabel: '24.5 kg' },
  { id: 'i2', branch: 'Trimo', name: 'Artisan Pita Wraps', stockPct: 34, qtyLabel: '68 pcs' },
  { id: 'i3', branch: 'Trimo', name: 'Garlic White Sauce', stockPct: 86, qtyLabel: '14.2 L' },
  { id: 'i4', branch: 'Trieat', name: 'Signature House Blend', stockPct: 62, qtyLabel: '9.8 kg' },
  { id: 'i5', branch: 'Trieat', name: 'Cold Brew Concentrate', stockPct: 48, qtyLabel: '6.4 L' },
];
