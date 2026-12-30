import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Command,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mic,
  Palette,
  Pin,
  Radar,
  RotateCcw,
  Sliders,
  Sparkles,
  Tag,
  Unlock,
} from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';
import { FloatingWindow } from './components/FloatingWindow';
import {
  DockSide,
  FloatingBounds,
  HUD_METRICS,
  HudMode,
  HudTheme,
  HudToast,
  NoteItem,
  WindowDisplayState,
  Z_LAYERS,
} from './types/hud';

const STORAGE_KEY = 'hud-ui-studio:v1';

const DEFAULT_NOTES: NoteItem[] = [
  { id: '1', text: 'Clamp panel within 16px safe perimeter', done: true },
  { id: '2', text: 'Drag header to screen edge to snap-dock', done: false },
  { id: '3', text: 'Press L to inspect all HUD Z-layers', done: false },
];

function getDefaultBounds(): FloatingBounds {
  const width = 324;
  const height = 286;
  const x = Math.max(HUD_METRICS.safeMargin, window.innerWidth - width - 28);
  const y = 96;
  return { x, y, width, height };
}

export function App() {
  const [mode, setMode] = useState<HudMode>('workspace');
  const [theme, setTheme] = useState<HudTheme>('obsidian');
  const [displayState, setDisplayState] = useState<WindowDisplayState>('expanded');
  const [dockSide, setDockSide] = useState<DockSide>('right');
  const [pinned, setPinned] = useState(true);
  const [ghostMode, setGhostMode] = useState(false);
  const [clickThrough, setClickThrough] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [timerRunning, setTimerRunning] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(134);
  const [notes, setNotes] = useState<NoteItem[]>(DEFAULT_NOTES);
  const [toasts, setToasts] = useState<HudToast[]>([
    { id: 'init', message: 'HUD ready · Drag panel or press ⌘K', tone: 'success' },
  ]);

  const [bounds, setBounds] = useState<FloatingBounds>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FloatingBounds>;
        if (
          typeof parsed.x === 'number' &&
          typeof parsed.y === 'number' &&
          typeof parsed.width === 'number' &&
          typeof parsed.height === 'number'
        ) {
          return parsed as FloatingBounds;
        }
      }
    } catch {
      // fall through to defaults
    }
    return getDefaultBounds();
  });

  const pushToast = useCallback((message: string, tone: HudToast['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Sync theme attribute on root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist floating window bounds
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bounds));
    } catch {
      // ignore storage quota errors
    }
  }, [bounds]);

  // Re-clamp bounds when browser resizes
  useEffect(() => {
    const onResize = () => {
      const m = HUD_METRICS.safeMargin;
      setBounds((prev) => ({
        ...prev,
        x: Math.max(m, Math.min(prev.x, window.innerWidth - prev.width - m)),
        y: Math.max(m, Math.min(prev.y, window.innerHeight - prev.height - m)),
      }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Live timer in Mini PiP pill
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setMode((prev) => {
          const next = prev === 'focus' ? 'workspace' : 'focus';
          pushToast(next === 'focus' ? 'Focus Mode enabled (95% clear)' : 'Workspace HUD restored');
          return next;
        });
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        setClickThrough((v) => {
          pushToast(!v ? 'Overlay locked (click-through)' : 'Overlay unlocked (interactive)', 'warning');
          return !v;
        });
        return;
      }
      if (!typing && e.key.toLowerCase() === 'l') {
        setShowLabels((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        if (paletteOpen) {
          setPaletteOpen(false);
        } else if (displayState === 'expanded' && !typing) {
          setDisplayState('pill');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [displayState, paletteOpen, pushToast]);

  const formattedTime = useMemo(() => {
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [elapsedSec]);

  const handleResetLayout = useCallback(() => {
    const next = getDefaultBounds();
    setBounds(next);
    setDisplayState('expanded');
    setGhostMode(false);
    setClickThrough(false);
    setPinned(true);
    pushToast('Floating window position & size reset', 'success');
  }, [pushToast]);

  const handleExportTokens = useCallback(() => {
    const payload = {
      project: 'hud-ui-studio',
      mode,
      theme,
      zLayers: Z_LAYERS,
      metrics: HUD_METRICS,
      floatingWindow: {
        bounds,
        displayState,
        dockSide,
        pinned,
        ghostMode,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hud-design-tokens-${mode}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported HUD design tokens JSON', 'success');
  }, [bounds, displayState, dockSide, ghostMode, mode, pinned, pushToast, theme]);

  const cycleTheme = () => {
    const order: HudTheme[] = ['obsidian', 'tactical', 'daylight'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    pushToast(`Theme switched to ${next}`);
  };

  return (
    <div className="hud-viewport">
      {/* 8. Safe Clamping Perimeter Rim */}
      <div className={`hud-safe-rim ${showLabels ? 'labeled' : ''}`}>
        {showLabels && (
          <span className="hud-zone-badge" style={{ bottom: 10, right: 12 }}>
            8 · Safe Clamp Rim <span className="z-pill">16px</span>
          </span>
        )}
      </div>

      {/* 3. Protected Central Focus Stage (z:0) */}
      <main className={`hud-focus-stage ${showLabels ? 'labeled' : ''}`}>
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -12, left: 16 }}>
            3 · {mode === 'overlay' ? 'Protected Sightline' : 'Focus Canvas'}{' '}
            <span className="z-pill">z:{Z_LAYERS.baseCanvas}</span>
          </span>
        )}

        {mode === 'overlay' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <Crosshair size={44} style={{ color: 'var(--hud-primary)', opacity: 0.65 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Protected Center Sightline</div>
            <p style={{ margin: 0, maxWidth: 360, fontSize: 12.5, color: 'var(--hud-muted)', lineHeight: 1.55 }}>
              Keep the central focal cone clear of persistent HUD elements. Toggle{' '}
              <span className="hud-kbd">Alt+Z</span> to switch between click-through lock and interactive edit mode.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'var(--hud-primary-soft)',
                color: 'var(--hud-primary)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <Sparkles size={13} /> HUD UI/UX Design Studio
            </span>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {mode === 'focus' ? '95% Open Focus Stage' : 'Protected Primary Workspace'}
            </h1>
            <p style={{ margin: 0, maxWidth: 420, fontSize: 13, color: 'var(--hud-muted)', lineHeight: 1.6 }}>
              Drag the floating window to any corner or screen edge to snap-dock, resize from the
              bottom-right handle, collapse into a Mini Pill, or press <span className="hud-kbd">L</span>{' '}
              to toggle visual zone labels.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 }}>
              <button type="button" className="hud-btn primary" onClick={() => setPaletteOpen(true)}>
                <Command size={14} /> Open ⌘K Commands
              </button>
              <button type="button" className="hud-btn" onClick={handleExportTokens}>
                <Download size={14} /> Export Tokens JSON
              </button>
              <button type="button" className="hud-btn" onClick={handleResetLayout}>
                <RotateCcw size={14} /> Reset Layout
              </button>
            </div>
          </div>
        )}
      </main>

      {/* LAYER 1: Perimeter HUD (z:100) */}
      <div className="hud-layer-wrapper" style={{ zIndex: Z_LAYERS.perimeterHud }}>
        {/* 1. Top Command / Telemetry Pill */}
        <div
          className="hud-glass hud-interactive"
          style={{
            position: 'fixed',
            top: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            height: mode === 'focus' ? 32 : 40,
            padding: mode === 'focus' ? '0 14px' : '0 10px 0 14px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {showLabels && (
            <span className="hud-zone-badge" style={{ top: -12, right: -12 }}>
              1 · {mode === 'overlay' ? 'Telemetry Bar' : mode === 'focus' ? 'Slim Notch' : 'Command Pill'}{' '}
              <span className="z-pill">z:{Z_LAYERS.perimeterHud}</span>
            </span>
          )}

          <span className="hud-pulse-dot" />

          {mode === 'focus' ? (
            <>
              <span style={{ fontSize: 12, fontWeight: 600 }}>Focus</span>
              <span style={{ fontSize: 12, color: 'var(--hud-muted)', fontFamily: 'monospace' }}>
                {formattedTime}
              </span>
              <button
                type="button"
                className="hud-btn"
                style={{ padding: '2px 8px', fontSize: 11.5 }}
                onClick={() => setMode('workspace')}
              >
                Expand HUD
              </button>
            </>
          ) : mode === 'overlay' ? (
            <>
              <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>
                60 FPS · 14ms
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--hud-success)' }}>LIVE</span>
              <button type="button" className="hud-btn" onClick={() => setPaletteOpen(true)}>
                <span className="hud-kbd">⌘K</span>
              </button>
            </>
          ) : (
            <>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>HUD Studio</span>
              <button
                type="button"
                className="hud-btn"
                style={{ background: 'var(--hud-card)', padding: '4px 10px' }}
                onClick={() => setPaletteOpen(true)}
              >
                <Command size={13} />
                <span style={{ color: 'var(--hud-muted)' }}>Commands</span>
                <span className="hud-kbd">⌘K</span>
              </button>
              <button
                type="button"
                className="hud-btn hud-icon-btn"
                title="Cycle HUD theme"
                onClick={cycleTheme}
              >
                <Palette size={14} />
              </button>
            </>
          )}
        </div>

        {/* 2. Left Edge Tool Rail / Event Feed / Focus Peek Tab */}
        {mode === 'focus' ? (
          <button
            type="button"
            title="Reveal HUD tools"
            onClick={() => setMode('workspace')}
            className="hud-glass hud-interactive"
            style={{
              position: 'fixed',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 18,
              height: 64,
              borderRadius: '0 10px 10px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ left: 24, top: 18 }}>
                2 · Edge Peek Tab <span className="z-pill">z:{Z_LAYERS.perimeterHud}</span>
              </span>
            )}
            <span style={{ width: 3, height: 24, borderRadius: 99, background: 'var(--hud-primary)' }} />
          </button>
        ) : mode === 'overlay' ? (
          <aside
            className={`hud-glass hud-interactive ${clickThrough ? 'hud-clickthrough' : ''}`}
            style={{
              position: 'fixed',
              left: 24,
              top: 94,
              width: 204,
              padding: 12,
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ top: -24, left: 0 }}>
                2 · Event Feed <span className="z-pill">z:{Z_LAYERS.passiveFeed}</span>
              </span>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
              <Activity size={13} style={{ color: 'var(--hud-primary)' }} /> Live Telemetry Feed
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--hud-muted)', display: 'grid', gap: 5 }}>
              <div>• Viewport clamped: 16px safe rim</div>
              <div>• Z-stack active: 5 isolated layers</div>
              <div>• Pointer lock: {clickThrough ? 'ON (passthrough)' : 'OFF (edit)'}</div>
            </div>
          </aside>
        ) : (
          <aside
            aria-label="Left Edge Tool Rail"
            className="hud-glass hud-interactive"
            style={{
              position: 'fixed',
              left: 24,
              top: '50%',
              transform: 'translateY(-50%)',
              padding: 8,
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ top: -26, left: 0 }}>
                2 · Tool Rail <span className="z-pill">z:{Z_LAYERS.perimeterHud}</span>
              </span>
            )}
            <button
              type="button"
              className={`hud-btn hud-icon-btn ${displayState === 'expanded' ? 'active' : ''}`}
              title="Expanded Floating Panel"
              onClick={() => setDisplayState('expanded')}
            >
              <Layers size={16} />
            </button>
            <button
              type="button"
              className={`hud-btn hud-icon-btn ${showLabels ? 'active' : ''}`}
              title="Toggle Visual Labels (L)"
              onClick={() => setShowLabels((v) => !v)}
            >
              <Tag size={16} />
            </button>
            <button
              type="button"
              className={`hud-btn hud-icon-btn ${ghostMode ? 'active' : ''}`}
              title="Toggle Ghost Opacity"
              onClick={() => setGhostMode((v) => !v)}
            >
              {ghostMode ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <button
              type="button"
              className="hud-btn hud-icon-btn"
              title="Cycle Theme"
              onClick={cycleTheme}
            >
              <Sliders size={16} />
            </button>
          </aside>
        )}

        {/* 5 (Overlay mode): Corner Radar / PiP */}
        {mode === 'overlay' && (
          <div
            className={`hud-glass hud-interactive ${clickThrough ? 'hud-clickthrough' : ''}`}
            style={{
              position: 'fixed',
              right: 24,
              top: 24,
              width: 112,
              height: 82,
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            {showLabels && (
              <span className="hud-zone-badge" style={{ bottom: -22, right: 0 }}>
                5 · Corner Radar <span className="z-pill">z:{Z_LAYERS.passiveFeed}</span>
              </span>
            )}
            <Radar size={28} style={{ color: 'var(--hud-primary)' }} />
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--hud-muted)' }}>
              NORTH · 004°
            </span>
          </div>
        )}

        {/* 4. Bottom Quick-Action Dock / Hotkey Strip */}
        <nav
          aria-label="HUD Quick Dock"
          className="hud-glass hud-interactive"
          style={{
            position: 'fixed',
            bottom: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 8px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            maxWidth: 'calc(100vw - 40px)',
            overflowX: 'auto',
          }}
        >
          {showLabels && (
            <span className="hud-zone-badge" style={{ top: -24, left: 10 }}>
              4 · Quick Dock <span className="z-pill">z:{Z_LAYERS.perimeterHud}</span>
            </span>
          )}
          <button
            type="button"
            className={`hud-btn ${mode === 'workspace' ? 'active' : ''}`}
            onClick={() => setMode('workspace')}
          >
            Workspace
          </button>
          <button
            type="button"
            className={`hud-btn ${mode === 'overlay' ? 'active' : ''}`}
            onClick={() => setMode('overlay')}
          >
            Overlay HUD
          </button>
          <button
            type="button"
            className={`hud-btn ${mode === 'focus' ? 'active' : ''}`}
            onClick={() => setMode(mode === 'focus' ? 'workspace' : 'focus')}
          >
            Focus <span className="hud-kbd">Alt+H</span>
          </button>
          <button
            type="button"
            className={`hud-btn ${showLabels ? 'active' : ''}`}
            onClick={() => setShowLabels((v) => !v)}
          >
            Labels <span className="hud-kbd">L</span>
          </button>
          <button
            type="button"
            className={`hud-btn ${pinned ? 'active' : ''}`}
            onClick={() => setPinned((v) => !v)}
            title="Pin floating window on top"
          >
            <Pin size={13} />
          </button>
          <button
            type="button"
            className={`hud-btn ${clickThrough ? 'active' : ''}`}
            onClick={() => {
              setClickThrough((v) => !v);
              pushToast(!clickThrough ? 'Click-through lock enabled' : 'HUD unlocked', 'warning');
            }}
            title="Toggle click-through lock (Alt+Z)"
          >
            {clickThrough ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
        </nav>
      </div>

      {/* LAYER 2: Primary Floating Window + Secondary Mini PiP Pill (z:200-210) */}
      <FloatingWindow
        bounds={bounds}
        displayState={displayState}
        dockSide={dockSide}
        pinned={pinned}
        ghostMode={ghostMode || mode === 'focus'}
        clickThrough={clickThrough}
        showLabels={showLabels}
        notes={notes}
        onBoundsChange={setBounds}
        onDisplayStateChange={setDisplayState}
        onDockSideChange={setDockSide}
        onTogglePin={() => {
          setPinned((v) => !v);
          pushToast(!pinned ? 'Floating window pinned on top' : 'Floating window unpinned');
        }}
        onToggleGhost={() => {
          setGhostMode((v) => !v);
          pushToast(!ghostMode ? 'Ghost opacity enabled (45%)' : 'Ghost opacity disabled');
        }}
        onAddNote={(text) => {
          setNotes((prev) => [{ id: String(Date.now()), text, done: false }, ...prev]);
          pushToast('Note added to floating panel', 'success');
        }}
        onToggleNote={(id) =>
          setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, done: !n.done } : n)))
        }
        onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
        onToast={pushToast}
      />

      {/* 7. Secondary Live Mini PiP / Voice Status Pill */}
      <button
        type="button"
        onClick={() => {
          setTimerRunning((v) => !v);
          pushToast(!timerRunning ? 'Live session timer resumed' : 'Live session timer paused');
        }}
        className={`hud-glass hud-interactive ${clickThrough ? 'hud-clickthrough' : ''}`}
        style={{
          position: 'fixed',
          right: 24,
          bottom: 24,
          zIndex: Z_LAYERS.floatingWindow,
          height: 38,
          padding: '0 14px',
          borderRadius: 999,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          color: 'var(--hud-text)',
          cursor: 'pointer',
        }}
      >
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -24, right: 0 }}>
            7 · Mini PiP Pill <span className="z-pill">z:{Z_LAYERS.floatingWindow}</span>
          </span>
        )}
        <Mic size={13} style={{ color: timerRunning ? 'var(--hud-success)' : 'var(--hud-muted)' }} />
        <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>
          {formattedTime}
        </span>
      </button>

      {/* LAYER 3: Top-Right Transient Toast Stack (z:300, non-blocking container) */}
      {mode !== 'overlay' && (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            top: 24,
            right: 24,
            zIndex: Z_LAYERS.toastStack,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 8,
            pointerEvents: 'none',
          }}
        >
          {toasts.map((toast, idx) => (
            <div
              key={toast.id}
              className="hud-glass"
              style={{
                position: 'relative',
                padding: '8px 12px',
                borderRadius: 10,
                fontSize: 12,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {showLabels && idx === 0 && (
                <span className="hud-zone-badge" style={{ bottom: -22, right: 0 }}>
                  5 · Toast Stack <span className="z-pill">z:{Z_LAYERS.toastStack}</span>
                </span>
              )}
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 99,
                  background:
                    toast.tone === 'success'
                      ? 'var(--hud-success)'
                      : toast.tone === 'warning'
                        ? 'var(--hud-warning)'
                        : 'var(--hud-primary)',
                }}
              />
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* LAYER 4: Global Command Palette (z:400) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSetMode={setMode}
        onSetTheme={setTheme}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleGhost={() => setGhostMode((v) => !v)}
        onToggleClickThrough={() => setClickThrough((v) => !v)}
        onResetLayout={handleResetLayout}
        onExportTokens={handleExportTokens}
      />
    </div>
  );
}

export default App;
