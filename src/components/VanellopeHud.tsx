import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  AudioLines,
  Check,
  Copy,
  Download,
  GripHorizontal,
  Inbox,
  Keyboard,
  LayoutGrid,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Package,
  Play,
  Plus,
  Scan,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Vault,
  X,
  Zap,
} from 'lucide-react';
import {
  ChatMessage,
  GlobeMode,
  GlobeOverlay,
  InboxAlert,
  INITIAL_INBOX_ALERTS,
  INITIAL_INVENTORY,
  INITIAL_MESSAGES,
  InventoryItem,
} from '../data/vanellopeData';
import { SpringPreset } from '../types/hud';
import { clampPoint } from '../utils/clampBounds';
import { RobotPersona, VanellopeAction, VanellopeGlobe } from './VanellopeGlobe';
import { VisorChassisFrame } from './VisorChassisFrame';

interface VanellopeHudProps {
  onOpenStudio: () => void;
}

type ActiveDrawer = 'none' | 'inbox' | 'inventory' | 'vault';

const MINI_EQ = [10, 16, 22, 14, 26, 18, 12, 24, 28, 15, 20, 11];
const INPUT_WAVE = [6, 10, 14, 9, 18, 12, 7, 15, 20, 11, 16, 8, 13, 19, 10, 7, 14, 9];

function RingGauge({
  percent,
  color,
  size = 44,
  label,
}: {
  percent: number;
  color: string;
  size?: number;
  label?: string;
}) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - percent / 100);
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(148, 210, 255, 0.16)"
          strokeWidth="3.5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dashoffset 680ms cubic-bezier(0.22, 1.24, 0.36, 1)',
            filter: `drop-shadow(0 0 5px ${color})`,
          }}
        />
        <circle cx={size / 2} cy={size / 2} r={r * 0.42} fill="none" stroke={color} strokeWidth="1" opacity="0.35" />
      </svg>
      {label && (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 8.5,
            fontWeight: 700,
            color: '#dff4ff',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

export const VanellopeHud: React.FC<VanellopeHudProps> = ({ onOpenStudio }) => {
  const [persona, setPersona] = useState<RobotPersona>('vanellope');
  const [spring, setSpring] = useState<SpringPreset>('snappy');
  const [globeMode, setGlobeMode] = useState<GlobeMode>('Robot');
  const [globeOverlay, setGlobeOverlay] = useState<GlobeOverlay>('none');
  const [avatarAction, setAvatarAction] = useState<VanellopeAction>('idle');
  const [micState, setMicState] = useState<'on' | 'standby' | 'muted'>('on');
  const [isTalking, setIsTalking] = useState(false);
  const [activeDock, setActiveDock] = useState<'Core' | 'Inbox' | 'Modes' | 'Vault'>('Core');
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [showLabels, setShowLabels] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedTokens, setCopiedTokens] = useState(false);

  // Live POS & Inventory states
  const [posScanned, setPosScanned] = useState(false);
  const [posValues, setPosValues] = useState({ trieat: 0, trimo: 0, combined: 0 });
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [alerts, setAlerts] = useState<InboxAlert[]>(INITIAL_INBOX_ALERTS);

  // Live Command Stream state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Floating Window Undock states (both POS & Command Stream support safe-clamped floating!)
  const [chatFloated, setChatFloated] = useState(false);
  const [chatPos, setChatPos] = useState({ x: 480, y: 170 });
  const [posFloated, setPosFloated] = useState(false);
  const [posWinPos, setPosWinPos] = useState({ x: 180, y: 92 });

  const dragRef = useRef<{
    target: 'chat' | 'pos';
    px: number;
    py: number;
    sx: number;
    sy: number;
    w: number;
    h: number;
  } | null>(null);

  // Tracked timers with guaranteed cleanup (zero leaks or stale race conditions)
  const emoteTimerRef = useRef<number | null>(null);
  const pendingTimersRef = useRef<number[]>([]);

  const scheduleSafe = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      if (emoteTimerRef.current !== null) window.clearTimeout(emoteTimerRef.current);
      pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimersRef.current = [];
    };
  }, []);

  // Re-clamp floated panels whenever viewport resizes
  useEffect(() => {
    const onResize = () => {
      const vp = { width: window.innerWidth, height: window.innerHeight };
      setChatPos((prev) => clampPoint(prev.x, prev.y, 400, 390, vp, { top: 56, bottom: 72 }));
      setPosWinPos((prev) => clampPoint(prev.x, prev.y, 410, 212, vp, { top: 56, bottom: 72 }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Global keyboard shortcuts (L = labels, Esc = close active drawer/popover)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'l') {
        setShowLabels((v) => !v);
      } else if (e.key === 'Escape') {
        setSettingsOpen(false);
        setActiveDrawer('none');
        setActiveDock('Core');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const appendSystemReply = useCallback(
    (text: string, customPersona?: RobotPersona) => {
      const p = customPersona ?? persona;
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender:
            p === 'kalyx'
              ? 'KALYX · GEMINI 3.1 LIVE · TACTICAL ▸'
              : 'VANELLOPE · GEMINI 3.1 LIVE · DESPINA ▸',
          text,
        },
      ]);
    },
    [persona],
  );

  const triggerEmote = useCallback(
    (next: VanellopeAction, reply?: string) => {
      if (emoteTimerRef.current !== null) {
        window.clearTimeout(emoteTimerRef.current);
        emoteTimerRef.current = null;
      }
      setAvatarAction(next);
      if (reply) appendSystemReply(reply);
      if (next !== 'hologram' && next !== 'suit') {
        emoteTimerRef.current = window.setTimeout(() => {
          setAvatarAction('idle');
          emoteTimerRef.current = null;
        }, 1600);
      }
    },
    [appendSystemReply],
  );

  const toggleOverlay = (next: GlobeOverlay, reply: string) => {
    const resolved: GlobeOverlay = globeOverlay === next ? 'none' : next;
    setGlobeOverlay(resolved);
    appendSystemReply(resolved === 'none' ? 'Spatial overlay cleared, Boss.' : reply);
  };

  const handleScanPos = () => {
    const next = !posScanned;
    setPosScanned(next);
    setPosValues(
      next
        ? { trieat: 10894, trimo: 195636, combined: 214530 }
        : { trieat: 0, trimo: 0, combined: 0 },
    );
    appendSystemReply(
      next
        ? 'POS live sync complete, Boss! Trieat is at ₱10,894 and Trimo Shawarma is at ₱195,636 — ₱214,530 combined.'
        : 'POS counters reset to live standby zero, Boss.',
    );
  };

  const handleTogglePersona = () => {
    const next: RobotPersona = persona === 'vanellope' ? 'kalyx' : 'vanellope';
    setPersona(next);
    appendSystemReply(
      next === 'kalyx'
        ? 'Kalyx tactical persona online, Boss. Optical Visor, Gesture Rig, and Hover Drive switched to stealth telemetry.'
        : 'Vanellope Despina core restored, Boss. Ready for Glass Stage and POS monitoring.',
      next,
    );
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'BOSS · DIRECT INPUT ▸', text, isUser: true },
    ]);
    triggerEmote('voice');
    scheduleSafe(() => {
      appendSystemReply(`Copy that, Boss — "${text}" logged into Glass Stage. Ready for your next command!`);
    }, 420);
  };

  const startFloatDrag = (
    target: 'chat' | 'pos',
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    const isFloated = target === 'chat' ? chatFloated : posFloated;
    if (!isFloated) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const origin = target === 'chat' ? chatPos : posWinPos;
    dragRef.current = {
      target,
      px: e.clientX,
      py: e.clientY,
      sx: origin.x,
      sy: origin.y,
      w: target === 'chat' ? 400 : 410,
      h: target === 'chat' ? 390 : 212,
    };
  };

  const moveFloatDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const clamped = clampPoint(
      d.sx + (e.clientX - d.px),
      d.sy + (e.clientY - d.py),
      d.w,
      d.h,
      { width: window.innerWidth, height: window.innerHeight },
      { top: 56, bottom: 72 },
    );
    if (d.target === 'chat') {
      setChatPos(clamped);
    } else {
      setPosWinPos(clamped);
    }
  };

  const endFloatDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already ended
    }
    dragRef.current = null;
  };

  const unreadCount = alerts.filter((a) => !a.read).length;
  const chatCount = 74 + messages.length;

  const vaultTokenSnapshot = JSON.stringify(
    {
      hud: 'Vanellope Visor Cockpit HUD',
      persona,
      globeMode,
      globeOverlay,
      springPreset: spring,
      palette: {
        backdrop: '#040814',
        glassSurface: 'rgba(11, 24, 44, 0.62)',
        cyan: '#22d3ee',
        mint: '#34f5a8',
        magenta: '#ec4899',
        amber: '#fb923c',
        gold: '#facc15',
      },
      zLayers: { visorChassis: 2, medallions: 3, stage: 10, header: 100, dock: 120, floating: 220, drawers: 340, popover: 400 },
    },
    null,
    2,
  );

  const handleCopyVault = () => {
    navigator.clipboard?.writeText(vaultTokenSnapshot).catch(() => undefined);
    setCopiedTokens(true);
    scheduleSafe(() => setCopiedTokens(false), 1800);
  };

  const handleDownloadVault = () => {
    const blob = new Blob([vaultTokenSnapshot], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanellope-hud-tokens-${persona}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="vnl-root" data-spring={spring}>
      <div className="vnl-starfield" aria-hidden="true" />

      {/* =========================================================
          DUAL-LAYER HELMET VISOR CHASSIS & ASPECT-LOCKED MEDALLIONS
         ========================================================= */}
      <VisorChassisFrame isKalyx={persona === 'kalyx'} />

      {/* =========================================================
          1. TOP HEADER BAR
         ========================================================= */}
      <header
        style={{
          position: 'relative',
          zIndex: 100,
          height: 50,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M4 5 L14 24 L24 5 L19.2 5 L14 15.2 L8.8 5 Z" fill="url(#vnlBrandGrad)" />
            <defs>
              <linearGradient id="vnlBrandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={persona === 'kalyx' ? '#fbbf24' : '#34f5a8'} />
                <stop offset="100%" stopColor={persona === 'kalyx' ? '#fb923c' : '#22d3ee'} />
              </linearGradient>
            </defs>
          </svg>
          <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', color: '#f8fafc' }}>
            {persona === 'kalyx' ? 'Kalyx' : 'Vanellope'}
          </span>
          <span className="vnl-date-sub">· Tue · Thu · Sat · Sun</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'nowrap' }}>
          {showLabels && (
            <span className="hud-zone-badge" style={{ position: 'static' }}>
              1 · Top Telemetry Bar <span className="z-pill">z:100</span>
            </span>
          )}
          <span className="vnl-pill vnl-pill-cpu">
            <span style={{ width: 6, height: 6, borderRadius: 99, background: '#f472b6' }} />
            CPU 16% · RAM 63% · WARM · 27°C
          </span>
          <span className="vnl-pill vnl-pill-stage">
            <span style={{ width: 6, height: 6, borderRadius: 99, background: '#22d3ee' }} />
            GLASS STAGE
          </span>
          <span className="vnl-pill vnl-pill-gemini">
            <span style={{ width: 6, height: 6, borderRadius: 99, background: '#facc15' }} />
            Gemini 3.1 Live
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, position: 'relative' }}>
          <div className="vnl-top-micro" aria-hidden="true">
            <span>SYS.CORE 0x9F · GLASS.V4</span>
            <span>SYNC 14ms · MEM 63.2%</span>
            <span>{persona === 'kalyx' ? 'KALYX · TACTICAL READY' : 'DESPINA · STREAM READY'}</span>
          </div>
          <button
            type="button"
            className="vnl-pill"
            aria-pressed={showLabels}
            style={{ width: 28, padding: 0, justifyContent: 'center', cursor: 'pointer', borderColor: 'rgba(52,245,168,0.5)' }}
            title="Toggle Visual HUD Zone Labels (L)"
            onClick={() => setShowLabels((v) => !v)}
          >
            <Tag size={13} style={{ color: showLabels ? '#34f5a8' : '#93c5fd' }} />
          </button>
          <button
            type="button"
            className="vnl-pill"
            aria-pressed={avatarAction === 'suit'}
            style={{ width: 28, padding: 0, justifyContent: 'center', cursor: 'pointer', borderColor: 'rgba(250,204,21,0.5)' }}
            title="Toggle Arc Suit Overdrive"
            onClick={() => triggerEmote(avatarAction === 'suit' ? 'idle' : 'suit', 'Arc Suit overdrive toggled, Boss!')}
          >
            <Zap size={13} style={{ color: '#facc15' }} />
          </button>
          <button
            type="button"
            className="vnl-pill vnl-pill-vnl"
            style={{ cursor: 'pointer' }}
            title="Switch between Vanellope & Kalyx persona"
            onClick={handleTogglePersona}
          >
            <span style={{ width: 6, height: 6, borderRadius: 99, background: persona === 'kalyx' ? '#fbbf24' : '#34f5a8' }} />
            {persona === 'kalyx' ? 'KLX' : 'VNL'}
          </button>
          <button
            type="button"
            className="vnl-pill"
            aria-expanded={settingsOpen}
            style={{ width: 30, padding: 0, justifyContent: 'center', cursor: 'pointer' }}
            title="Spring Physics & Studio Switcher"
            onClick={() => setSettingsOpen((v) => !v)}
          >
            <SlidersHorizontal size={13} />
          </button>

          {settingsOpen && (
            <div
              className="vnl-panel vnl-border-pos vnl-enter"
              style={{
                position: 'absolute',
                top: 38,
                right: 0,
                width: 248,
                padding: 12,
                zIndex: 400,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#67e8f9' }}>
                SwiftUI Spring &amp; HUD Controls
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                {(['snappy', 'bouncy', 'smooth'] as SpringPreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`vnl-chip ${spring === p ? 'active' : ''}`}
                    style={{ flex: 1, textTransform: 'capitalize' }}
                    onClick={() => setSpring(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`vnl-chip ${showLabels ? 'active' : ''}`}
                style={{ width: '100%' }}
                onClick={() => setShowLabels((v) => !v)}
              >
                <Tag size={12} /> {showLabels ? 'Hide' : 'Show'} Visual Zone Labels (L)
              </button>
              <button
                type="button"
                className="vnl-chip"
                style={{ width: '100%' }}
                onClick={() => {
                  setSettingsOpen(false);
                  onOpenStudio();
                }}
              >
                <Sparkles size={12} /> Switch to Palette Sandbox
              </button>
            </div>
          )}
        </div>
      </header>

      {/* =========================================================
          MAIN COCKPIT STAGE GRID
         ========================================================= */}
      <main className="vnl-main-grid">
        {/* LEFT + CENTER COLUMN */}
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            minWidth: 0,
            minHeight: 0,
            position: 'relative',
          }}
        >
          {/* Top Sub-Row: Robot Telemetry Card + Emote Bar side-by-side */}
          <div className="vnl-top-subrow">
            <div
              className="vnl-panel vnl-border-robot vnl-enter"
              style={{
                padding: '7px 9px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                flexShrink: 0,
              }}
            >
              {showLabels && (
                <span className="hud-zone-badge" style={{ top: -22, left: 6 }}>
                  2 · Telemetry Card <span className="z-pill">z:100</span>
                </span>
              )}
              <div style={{ display: 'flex', gap: 4 }} role="tablist" aria-label="Globe telemetry modes">
                {(['Robot', 'Palawan', 'Linked', 'Solar'] as const).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    role="tab"
                    aria-selected={globeMode === chip}
                    className={`vnl-chip ${globeMode === chip ? 'active' : ''}`}
                    style={{ padding: '3px 7px', fontSize: 10 }}
                    onClick={() => {
                      setGlobeMode(chip);
                      appendSystemReply(`Globe mode switched to ${chip} telemetry, Boss.`);
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 7 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3.5, width: 58 }}>
                  <div style={{ height: 3.5, borderRadius: 99, background: 'rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '78%', height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#fb923c,#facc15)' }} />
                  </div>
                  <div style={{ height: 3.5, borderRadius: 99, background: 'rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '56%', height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#22d3ee,#34f5a8)' }} />
                  </div>
                  <div style={{ height: 3.5, borderRadius: 99, background: 'rgba(255,255,255,0.1)' }}>
                    <div style={{ width: '42%', height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,#ec4899,#a855f7)' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 3.5 }}>
                  <RingGauge percent={16} color="#22d3ee" size={25} label="16" />
                  <RingGauge percent={83} color="#34f5a8" size={25} label="83" />
                  <RingGauge percent={33} color="#a855f7" size={25} label="33" />
                  <RingGauge percent={27} color="#fb923c" size={25} label="27°" />
                </div>
              </div>
            </div>

            <div
              className="vnl-panel vnl-border-emotes vnl-enter"
              style={{
                padding: '5px 7px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                flexWrap: 'wrap',
              }}
            >
              {(
                [
                  { id: 'wave', label: 'Wave', msg: 'Hey Boss! Waving live from Glass Stage!' },
                  { id: 'suit', label: 'Suit', msg: 'Nano-Armor boost engaged, Boss.' },
                  { id: 'coffee', label: 'Coffee', msg: 'Brewing virtual espresso — stay sharp, Boss!' },
                  { id: 'hologram', label: 'Hologram', msg: 'Holographic projection field calibrated.' },
                  { id: 'jump', label: 'Jump', msg: 'Thrusters tested — zero gravity bounce ready!' },
                ] as const
              ).map((em) => (
                <button
                  key={em.id}
                  type="button"
                  className={`vnl-chip ${avatarAction === em.id ? 'active' : ''}`}
                  style={{ padding: '3.5px 8px', fontSize: 10.5 }}
                  onClick={() => triggerEmote(em.id, em.msg)}
                >
                  {em.label}
                </button>
              ))}
              <button
                type="button"
                className={`vnl-chip ${avatarAction === 'voice' ? 'active' : ''}`}
                style={{ padding: '3.5px 8px', fontSize: 10.5, borderColor: 'rgba(251,146,60,0.55)' }}
                onClick={() =>
                  triggerEmote('voice', '[VOICE CHECK] Despina Gemini 3.1 Live audio stream nominal, Boss!')
                }
              >
                <Play size={9.5} /> Test Voice
              </button>
            </div>
          </div>

          {/* CENTER HERO: Holographic Globe + Transparent Vanellope Robot */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', flex: 1 }}>
            {showLabels && (
              <span className="hud-zone-badge" style={{ top: 8, left: '50%', transform: 'translateX(-50%)' }}>
                3 · Holographic Core Stage <span className="z-pill">z:10</span>
              </span>
            )}
            <VanellopeGlobe
              persona={persona}
              globeMode={globeMode}
              globeOverlay={globeOverlay}
              action={avatarAction}
              micState={micState}
              isTalking={isTalking}
              posScanned={posScanned}
            />
          </div>

          {/* BOTTOM CENTER ROW: AMBER HISTOGRAM + VOICE DECK + CIRCULAR RADAR */}
          <div className="vnl-voice-row">
            <div
              className="vnl-panel vnl-border-robot vnl-flank-left"
              style={{
                width: 60,
                height: 70,
                borderRadius: 12,
                padding: '6px 6px 5px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
              aria-hidden="true"
            >
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 2, height: 32 }}>
                {MINI_EQ.slice(0, 10).map((h, i) => (
                  <span
                    key={i}
                    className="vnl-eq-bar"
                    style={
                      {
                        width: 2.4,
                        height: Math.round(h * 0.95),
                        background: i % 3 === 0 ? '#fb7185' : '#fb923c',
                        boxShadow: '0 0 5px rgba(251,146,60,0.6)',
                        '--bar-dur': `${0.85 + (i % 4) * 0.18}s`,
                        '--bar-delay': `${i * 65}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <div style={{ height: 3, borderRadius: 99, background: 'linear-gradient(90deg, #fb923c, #facc15)', opacity: 0.85 }} />
            </div>

            <div
              className="vnl-panel vnl-border-voice vnl-enter vnl-voice-main"
              style={{
                padding: '7px 8px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                flex: 1,
                maxWidth: 446,
                minWidth: 0,
              }}
            >
              <span className="vnl-corner-glow-tl" aria-hidden="true" />
              <span className="vnl-corner-glow-br" aria-hidden="true" />

              {showLabels && (
                <span className="hud-zone-badge" style={{ top: -22, left: 10 }}>
                  4 · Voice Control Deck <span className="z-pill">z:100</span>
                </span>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                <button
                  type="button"
                  aria-pressed={micState === 'on'}
                  className={`vnl-chip ${micState === 'on' ? 'active' : ''}`}
                  style={{ padding: '4px 6px', fontSize: 10.5 }}
                  onClick={() => setMicState('on')}
                >
                  <Mic size={11} /> Mic on
                </button>
                <button
                  type="button"
                  aria-pressed={micState === 'standby'}
                  className={`vnl-chip ${micState === 'standby' ? 'active' : ''}`}
                  style={{ padding: '4px 6px', fontSize: 10.5 }}
                  onClick={() => {
                    setMicState('standby');
                    setIsTalking(false);
                  }}
                >
                  <AudioLines size={11} /> Standby
                </button>
                <button
                  type="button"
                  aria-pressed={micState === 'muted'}
                  className={`vnl-chip ${micState === 'muted' ? 'active' : ''}`}
                  style={{ padding: '4px 6px', fontSize: 10.5 }}
                  onClick={() => {
                    setMicState('muted');
                    setIsTalking(false);
                  }}
                >
                  <MicOff size={11} /> Muted
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <button
                  type="button"
                  className="vnl-chip"
                  style={{ width: 28, height: 34, padding: 0, borderRadius: 8, flexShrink: 0 }}
                  title="Focus text command input"
                  onClick={() => document.getElementById('vnl-chat-input')?.focus()}
                >
                  <Keyboard size={13} />
                </button>
                <button
                  type="button"
                  aria-pressed={isTalking}
                  className={`vnl-talk-cta ${isTalking ? 'listening' : ''}`}
                  style={{ flex: 1, minWidth: 0, height: 34, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() => {
                    if (micState === 'muted') setMicState('on');
                    setIsTalking((v) => !v);
                  }}
                >
                  <Mic size={12} style={{ flexShrink: 0 }} />
                  {isTalking ? 'Listening · Stop' : 'Talk · Gemini 3.1 Live'}
                </button>
                <button
                  type="button"
                  aria-pressed={globeOverlay === 'formcoach'}
                  className={`vnl-chip ${globeOverlay === 'formcoach' ? 'active' : ''}`}
                  style={{ height: 34, borderRadius: 8, padding: '0 7px', fontSize: 10, flexShrink: 0 }}
                  onClick={() => toggleOverlay('formcoach', 'Form Coach posture grid active inside sphere, Boss.')}
                >
                  <Scan size={11} /> Form Coach
                </button>
                <button
                  type="button"
                  className="vnl-chip"
                  style={{ width: 28, height: 34, padding: 0, borderRadius: 8, flexShrink: 0 }}
                  title="Quick POS Live Scan"
                  onClick={handleScanPos}
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* True Circular Green Radar Scope */}
            <div
              className="vnl-flank-right"
              style={{
                width: 68,
                height: 68,
                borderRadius: 999,
                background: 'radial-gradient(circle, rgba(16, 48, 52, 0.72), rgba(7, 16, 30, 0.88))',
                border: '1.2px solid rgba(52, 245, 168, 0.55)',
                boxShadow: '0 0 18px rgba(52, 245, 168, 0.18), inset 0 0 12px rgba(34, 211, 238, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-hidden="true"
            >
              <svg width="58" height="58" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(52,245,168,0.42)" strokeWidth="1" />
                <circle cx="32" cy="32" r="19" fill="none" stroke="rgba(34,211,238,0.3)" strokeWidth="0.9" />
                <circle cx="32" cy="32" r="10" fill="none" stroke="rgba(52,245,168,0.22)" strokeWidth="0.8" />
                <line x1="4" y1="32" x2="60" y2="32" stroke="rgba(52,245,168,0.22)" strokeWidth="0.8" />
                <line x1="32" y1="4" x2="32" y2="60" stroke="rgba(52,245,168,0.22)" strokeWidth="0.8" />
                <g className="vnl-spin-slow">
                  <path d="M32,32 L32,4 A28,28 0 0 1 56,18 Z" fill="rgba(52,245,168,0.24)" />
                  <line x1="32" y1="32" x2="32" y2="4" stroke="#34f5a8" strokeWidth="1.4" />
                </g>
                <circle cx="43" cy="21" r="2" fill="#34f5a8" />
                <circle cx="21" cy="41" r="1.8" fill="#22d3ee" />
              </svg>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: LIVE POS PANEL + LIVE COMMAND STREAM */}
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            minWidth: 0,
            minHeight: 0,
          }}
        >
          {/* 5. TOP-RIGHT PANEL: LIVE TRIEAT & TRIMO POS (Undockable to Floating Window!) */}
          <div
            className="vnl-panel vnl-border-pos vnl-enter"
            style={
              posFloated
                ? {
                    position: 'fixed',
                    left: posWinPos.x,
                    top: posWinPos.y,
                    width: 410,
                    zIndex: 222,
                    padding: '11px 13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                    boxShadow: '0 24px 60px rgba(0,0,0,0.68), 0 0 32px rgba(52,245,168,0.22)',
                  }
                : {
                    padding: '11px 13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                    flexShrink: 0,
                  }
            }
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ top: -22, right: 8 }}>
                5 · Live POS Telemetry <span className="z-pill">z:{posFloated ? 222 : 100}</span>
              </span>
            )}

            <div
              onPointerDown={(e) => startFloatDrag('pos', e)}
              onPointerMove={moveFloatDrag}
              onPointerUp={endFloatDrag}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                cursor: posFloated ? 'grab' : 'default',
              }}
            >
              <span className="vnl-pos-title">
                {posFloated && <GripHorizontal size={12} />}
                <span style={{ width: 6, height: 6, borderRadius: 99, background: '#34f5a8', boxShadow: '0 0 8px #34f5a8', flexShrink: 0 }} />
                LIVE TRIEAT &amp; TRIMO POS · REAL-TIME
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <button
                  type="button"
                  className="vnl-chip"
                  style={{ padding: '2px 7px', fontSize: 9.5, borderColor: 'rgba(250,204,21,0.4)', color: '#fde68a' }}
                  onClick={() => setActiveDrawer((d) => (d === 'inventory' ? 'none' : 'inventory'))}
                >
                  Open Inventory ›
                </button>
                <button
                  type="button"
                  className={`vnl-chip ${posFloated ? 'active' : ''}`}
                  style={{ padding: '2px 6px', fontSize: 9.5 }}
                  title={posFloated ? 'Dock POS panel back' : 'Float POS panel'}
                  onClick={() => setPosFloated((v) => !v)}
                >
                  {posFloated ? <Minimize2 size={10} /> : <Maximize2 size={10} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
              {[
                {
                  title: 'Trieat Live',
                  val: `₱${posValues.trieat.toLocaleString()}`,
                  sub: '12-30: ₱10,894',
                  color: '#22d3ee',
                  pct: posScanned ? 68 : 24,
                },
                {
                  title: 'Trimo Live',
                  val: `₱${posValues.trimo.toLocaleString()}`,
                  sub: '12-30: ₱195,636',
                  color: '#34f5a8',
                  pct: posScanned ? 86 : 36,
                },
                {
                  title: 'Combined',
                  val: `₱${posValues.combined.toLocaleString()}`,
                  sub: 'Prev: ₱214,530',
                  color: '#facc15',
                  pct: posScanned ? 92 : 48,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  style={{
                    padding: '6px 7px',
                    borderRadius: 11,
                    background: 'rgba(11, 24, 46, 0.78)',
                    border: '1px solid rgba(125, 211, 252, 0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 9.5, color: 'var(--vnl-muted)', whiteSpace: 'nowrap' }}>{card.title}</div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
                        {card.val}
                      </div>
                    </div>
                    <RingGauge percent={card.pct} color={card.color} size={28} />
                  </div>
                  <div className="vnl-pos-sub">{card.sub}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              <button
                type="button"
                aria-pressed={posScanned}
                className={`vnl-chip ${posScanned ? 'active' : ''}`}
                style={{ fontSize: 10.5 }}
                onClick={handleScanPos}
              >
                Scan Trieat &amp; Trimo POS
              </button>
              <button
                type="button"
                aria-pressed={globeOverlay === 'holodesk'}
                className={`vnl-chip ${globeOverlay === 'holodesk' ? 'active' : ''}`}
                style={{ fontSize: 10.5 }}
                onClick={() => toggleOverlay('holodesk', 'Holo Desk AR spatial grid projected, Boss.')}
              >
                Holo Desk AR
              </button>
              <button
                type="button"
                aria-pressed={globeOverlay === 'formcoach'}
                className={`vnl-chip ${globeOverlay === 'formcoach' ? 'active' : ''}`}
                style={{ fontSize: 10.5 }}
                onClick={() => toggleOverlay('formcoach', 'Form Coach optical tracking armed.')}
              >
                Form Coach
              </button>
              <button
                type="button"
                aria-pressed={globeOverlay === 'holocad'}
                className={`vnl-chip ${globeOverlay === 'holocad' ? 'active' : ''}`}
                style={{ fontSize: 10.5 }}
                onClick={() => toggleOverlay('holocad', 'HoloCAD 3D XYZ axis triad projected.')}
              >
                HoloCAD 3D
              </button>
              <button
                type="button"
                aria-pressed={persona === 'kalyx'}
                className={`vnl-chip ${persona === 'kalyx' ? 'active' : ''}`}
                style={{ fontSize: 10.5 }}
                onClick={handleTogglePersona}
              >
                {persona === 'kalyx' ? 'Switch to Vanellope' : 'Switch to Kalyx'}
              </button>
            </div>
          </div>

          {/* 6. BOTTOM-RIGHT PANEL: LIVE COMMAND STREAM (Undockable to Floating Window!) */}
          <div
            className="vnl-panel vnl-border-chat vnl-enter"
            style={
              chatFloated
                ? {
                    position: 'fixed',
                    left: chatPos.x,
                    top: chatPos.y,
                    width: 400,
                    height: 390,
                    zIndex: 224,
                    padding: '11px 13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    boxShadow: '0 24px 60px rgba(0,0,0,0.68), 0 0 38px rgba(236,72,153,0.28)',
                  }
                : {
                    flex: 1,
                    minHeight: 0,
                    padding: '11px 13px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }
            }
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ top: -22, right: 8 }}>
                6 · Live Command Stream <span className="z-pill">z:{chatFloated ? 224 : 200}</span>
              </span>
            )}

            <div
              onPointerDown={(e) => startFloatDrag('chat', e)}
              onPointerMove={moveFloatDrag}
              onPointerUp={endFloatDrag}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                cursor: chatFloated ? 'grab' : 'default',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', color: '#f9a8d4' }}>
                {chatFloated && <GripHorizontal size={13} />}
                LIVE COMMAND STREAM ({chatCount})
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: '#67e8f9', fontWeight: 600 }}>Gemini 3.1 Live</span>
                <button
                  type="button"
                  className={`vnl-chip ${chatFloated ? 'active' : ''}`}
                  style={{ padding: '2px 7px', fontSize: 10 }}
                  title={chatFloated ? 'Dock back into visor grid' : 'Undock into draggable floating window'}
                  onClick={() => setChatFloated((v) => !v)}
                >
                  {chatFloated ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                  {chatFloated ? 'Dock' : 'Float'}
                </button>
              </div>
            </div>

            <div
              ref={chatScrollRef}
              aria-live="polite"
              className="vnl-scroll"
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                paddingRight: 4,
              }}
            >
              {messages.map((msg) => (
                <div key={msg.id} className="vnl-msg-enter" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span
                    style={{
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      color: msg.isUser ? '#fbbf24' : '#67e8f9',
                    }}
                  >
                    {msg.sender}
                  </span>
                  <div
                    style={{
                      padding: '8px 11px',
                      borderRadius: 10,
                      background: msg.isUser
                        ? 'rgba(251, 146, 60, 0.14)'
                        : 'rgba(22, 43, 66, 0.62)',
                      border: msg.isUser
                        ? '1px solid rgba(251, 146, 60, 0.36)'
                        : '1px solid rgba(110, 190, 235, 0.16)',
                      fontSize: 11.5,
                      lineHeight: 1.45,
                      color: '#dfeef9',
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendChat}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 8px 6px 12px',
                borderRadius: 11,
                background: 'rgba(8, 17, 34, 0.86)',
                border: '1px solid rgba(232, 72, 213, 0.35)',
              }}
            >
              <input
                id="vnl-chat-input"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask ${persona === 'kalyx' ? 'Kalyx' : 'Vanellope'}...`}
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#f0f9ff',
                  fontSize: 12,
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 2, height: 18 }} aria-hidden="true">
                {INPUT_WAVE.map((h, i) => (
                  <span
                    key={i}
                    className="vnl-eq-bar"
                    style={
                      {
                        height: h,
                        background: i < 6 ? '#22d3ee' : i < 12 ? '#fbbf24' : '#fb7185',
                        '--bar-dur': `${0.8 + (i % 4) * 0.18}s`,
                        '--bar-delay': `${i * 55}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              <button
                type="submit"
                className="vnl-chip active"
                style={{ width: 28, height: 28, padding: 0, borderRadius: 99 }}
                title="Send command"
              >
                <ArrowUp size={14} />
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* =========================================================
          FUNCTIONAL FLOATING DRAWERS (Inbox / Inventory / Vault)
         ========================================================= */}
      {activeDrawer !== 'none' && (
        <div
          role="dialog"
          aria-label={`${activeDrawer} floating drawer`}
          className="vnl-panel vnl-border-pos vnl-enter"
          style={{
            position: 'fixed',
            bottom: 72,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(460px, calc(100vw - 48px))',
            maxHeight: '52vh',
            padding: 14,
            zIndex: 340,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.72)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 700, color: '#67e8f9' }}>
              {activeDrawer === 'inbox' && <Inbox size={14} />}
              {activeDrawer === 'inventory' && <Package size={14} />}
              {activeDrawer === 'vault' && <Vault size={14} />}
              {activeDrawer === 'inbox'
                ? `Inbox Alerts (${unreadCount} unread)`
                : activeDrawer === 'inventory'
                  ? 'Trieat & Trimo Live Inventory'
                  : 'HUD Design Tokens Vault'}
            </span>
            <button
              type="button"
              className="vnl-chip"
              style={{ width: 26, height: 26, padding: 0 }}
              title="Close drawer (Esc)"
              onClick={() => {
                setActiveDrawer('none');
                setActiveDock('Core');
              }}
            >
              <X size={13} />
            </button>
          </div>

          {activeDrawer === 'inbox' && (
            <div className="vnl-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 7, overflowY: 'auto' }}>
              {alerts.map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: '9px 11px',
                    borderRadius: 10,
                    background: a.read ? 'rgba(12, 24, 42, 0.45)' : 'rgba(20, 42, 68, 0.78)',
                    border: `1px solid ${a.read ? 'rgba(148,210,255,0.14)' : a.severity === 'warn' ? 'rgba(251,146,60,0.45)' : 'rgba(52,245,168,0.4)'}`,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: '#f0f9ff' }}>
                      {a.title} <span style={{ color: 'var(--vnl-muted)', fontWeight: 400 }}>· {a.time}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--vnl-muted)', marginTop: 2 }}>{a.detail}</div>
                  </div>
                  {!a.read && (
                    <button
                      type="button"
                      className="vnl-chip active"
                      style={{ fontSize: 10, padding: '3px 8px' }}
                      onClick={() =>
                        setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, read: true } : x)))
                      }
                    >
                      <Check size={10} /> Ack
                    </button>
                  )}
                </div>
              ))}
              {unreadCount > 0 && (
                <button
                  type="button"
                  className="vnl-chip"
                  style={{ alignSelf: 'flex-end', fontSize: 10.5 }}
                  onClick={() => setAlerts((prev) => prev.map((x) => ({ ...x, read: true })))}
                >
                  Mark all read
                </button>
              )}
            </div>
          )}

          {activeDrawer === 'inventory' && (
            <div className="vnl-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 7, overflowY: 'auto' }}>
              {inventory.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'rgba(14, 30, 52, 0.72)',
                    border: '1px solid rgba(125,211,252,0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
                    <span>
                      <strong style={{ color: item.branch === 'Trimo' ? '#34f5a8' : '#22d3ee' }}>
                        {item.branch}
                      </strong>{' '}
                      · {item.name}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontFamily: 'monospace', color: 'var(--vnl-muted)' }}>{item.qtyLabel}</span>
                      {item.stockPct < 60 && (
                        <button
                          type="button"
                          className="vnl-chip active"
                          style={{ padding: '2px 7px', fontSize: 9.5 }}
                          onClick={() => {
                            setInventory((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, stockPct: 95, qtyLabel: 'Restocked' } : x)),
                            );
                            appendSystemReply(`Restock order logged for ${item.branch} — ${item.name}, Boss.`);
                          }}
                        >
                          Restock
                        </button>
                      )}
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.1)' }}>
                    <div
                      style={{
                        width: `${item.stockPct}%`,
                        height: '100%',
                        borderRadius: 99,
                        background: item.stockPct < 45 ? '#fb923c' : '#34f5a8',
                        transition: 'width 420ms var(--vnl-spring)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeDrawer === 'vault' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <pre
                className="vnl-scroll"
                style={{
                  margin: 0,
                  padding: 10,
                  maxHeight: 170,
                  overflow: 'auto',
                  borderRadius: 10,
                  background: 'rgba(4, 10, 22, 0.85)',
                  border: '1px solid rgba(125,211,252,0.16)',
                  fontSize: 10.5,
                  color: '#a5f3fc',
                  fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                }}
              >
                {vaultTokenSnapshot}
              </pre>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                <button type="button" className="vnl-chip" onClick={handleCopyVault}>
                  {copiedTokens ? <Check size={12} /> : <Copy size={12} />}
                  {copiedTokens ? 'Copied!' : 'Copy JSON'}
                </button>
                <button type="button" className="vnl-chip active" onClick={handleDownloadVault}>
                  <Download size={12} /> Download Tokens
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          7. BOTTOM SEAMLESS TRAPEZOIDAL COCKPIT DOCK
         ========================================================= */}
      <footer
        style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 120,
        }}
      >
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -24, left: '50%', transform: 'translateX(-50%)' }}>
            7 · Bottom Cockpit Dock <span className="z-pill">z:120</span>
          </span>
        )}
        <div className="vnl-bottom-dock-wrap">
          <nav className="vnl-bottom-dock" aria-label="Vanellope primary dock">
            {(
              [
                { id: 'Core', icon: <AudioLines size={15} />, badge: null },
                { id: 'Inbox', icon: <Inbox size={15} />, badge: unreadCount > 0 ? unreadCount : null },
                { id: 'Modes', icon: <LayoutGrid size={15} />, badge: null },
                { id: 'Vault', icon: <Vault size={15} />, badge: null },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`vnl-dock-tab ${activeDock === tab.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveDock(tab.id);
                  if (tab.id === 'Core') {
                    setActiveDrawer('none');
                    setSettingsOpen(false);
                  } else if (tab.id === 'Inbox') {
                    setSettingsOpen(false);
                    setActiveDrawer((d) => (d === 'inbox' ? 'none' : 'inbox'));
                  } else if (tab.id === 'Modes') {
                    setActiveDrawer('none');
                    setSettingsOpen((v) => !v);
                  } else if (tab.id === 'Vault') {
                    setSettingsOpen(false);
                    setActiveDrawer((d) => (d === 'vault' ? 'none' : 'vault'));
                  }
                }}
              >
                {tab.badge && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 14,
                      minWidth: 15,
                      height: 15,
                      borderRadius: 99,
                      background: '#fb7185',
                      color: '#ffffff',
                      fontSize: 9.5,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 8px rgba(251,113,133,0.75)',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
                {tab.icon}
                <span>{tab.id}</span>
              </button>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
};
