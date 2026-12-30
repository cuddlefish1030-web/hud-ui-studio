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
  Monitor,
  Palette,
  Pin,
  Radar,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Tag,
  Unlock,
  Zap,
} from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';
import { FloatingWindow } from './components/FloatingWindow';
import { VanellopeHud } from './components/VanellopeHud';
import './styles/vanellope-hud.css';
import {
  DockSide,
  FloatingBounds,
  HUD_METRICS,
  HudMode,
  HudTheme,
  HudToast,
  NoteItem,
  PALETTE_OPTIONS,
  PlatformMotion,
  SPRING_CURVES,
  SpringPreset,
  WindowDisplayState,
  Z_LAYERS,
} from './types/hud';

const STORAGE_KEY = 'hud-ui-studio:v3';

const DEFAULT_NOTES: NoteItem[] = [
  { id: '1', text: 'Clamp panel within 16px safe perimeter', done: true },
  { id: '2', text: 'Drag header to screen edge to snap-dock', done: false },
  { id: '3', text: 'Switch PC SwiftUI vs Android + Palettes', done: false },
];

function getDefaultBounds(): FloatingBounds {
  const width = 324;
  const height = 312;
  const x = Math.max(HUD_METRICS.safeMargin, window.innerWidth - width - 28);
  const y = 112;
  return { x, y, width, height };
}

export function App() {
  const [experience, setExperience] = useState<'vanellope' | 'studio'>('vanellope');
  const [mode, setMode] = useState<HudMode>('workspace');
  const [theme, setTheme] = useState<HudTheme>('obsidian');
  const [platform, setPlatform] = useState<PlatformMotion>('pc-swiftui');
  const [spring, setSpring] = useState<SpringPreset>('bouncy');
  const [auroraOn, setAuroraOn] = useState(true);
  const [studioPopoverOpen, setStudioPopoverOpen] = useState(false);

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
    { id: 'init', message: 'SwiftUI + Android Springs & 6 Palettes live', tone: 'success' },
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

  // Sync theme, platform motion, and spring physics CSS tokens on root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-platform', platform);
    const curveSpec = SPRING_CURVES[spring];
    root.style.setProperty('--hud-spring', curveSpec.curve);
    root.style.setProperty('--hud-spring-duration', curveSpec.duration);
  }, [theme, platform, spring]);

  // Android Material Expressive ripple wave on button clicks
  useEffect(() => {
    if (platform !== 'android-expressive') return;
    const onPointerDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest('.hud-btn') as HTMLElement | null;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'hud-ripple';
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;
      btn.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 540);
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [platform]);

  // Persist floating window bounds
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bounds));
    } catch {
      // ignore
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
        setStudioPopoverOpen(false);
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
        } else if (studioPopoverOpen) {
          setStudioPopoverOpen(false);
        } else if (displayState === 'expanded' && !typing) {
          setDisplayState('pill');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [displayState, paletteOpen, pushToast, studioPopoverOpen]);

  const formattedTime = useMemo(() => {
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [elapsedSec]);

  const activePalette = useMemo(
    () => PALETTE_OPTIONS.find((p) => p.id === theme) ?? PALETTE_OPTIONS[0],
    [theme],
  );

  const handleSetTheme = useCallback(
    (next: HudTheme) => {
      setTheme(next);
      const match = PALETTE_OPTIONS.find((p) => p.id === next);
      pushToast(`Palette: ${match?.label ?? next}`, 'success');
    },
    [pushToast],
  );

  const handleSetPlatform = useCallback(
    (next: PlatformMotion) => {
      setPlatform(next);
      pushToast(
        next === 'pc-swiftui'
          ? 'PC · SwiftUI spring glass activated'
          : 'Android · Expressive ripple & bubble activated',
        'success',
      );
    },
    [pushToast],
  );

  const handleSetSpring = useCallback(
    (next: SpringPreset) => {
      setSpring(next);
      pushToast(`Spring physics: ${SPRING_CURVES[next].label} (${SPRING_CURVES[next].duration})`);
    },
    [pushToast],
  );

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
      palette: activePalette,
      platformMotion: platform,
      springPhysics: {
        preset: spring,
        ...SPRING_CURVES[spring],
      },
      auroraGlass: auroraOn,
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
    a.download = `hud-tokens-${theme}-${platform}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported HUD design & spring tokens JSON', 'success');
  }, [
    activePalette,
    auroraOn,
    bounds,
    displayState,
    dockSide,
    ghostMode,
    mode,
    pinned,
    platform,
    pushToast,
    spring,
    theme,
  ]);

  const cycleTheme = () => {
    const idx = PALETTE_OPTIONS.findIndex((p) => p.id === theme);
    const next = PALETTE_OPTIONS[(idx + 1) % PALETTE_OPTIONS.length];
    handleSetTheme(next.id);
  };

  if (experience === 'vanellope') {
    return <VanellopeHud onOpenStudio={() => setExperience('studio')} />;
  }

  return (
    <div className="hud-viewport">
      {/* Ambient Aurora Mesh Layer (refracts behind frosted glass) */}
      {auroraOn && (
        <div className="hud-aurora-layer" aria-hidden="true">
          <div className="hud-aurora-orb orb-a" />
          <div className="hud-aurora-orb orb-b" />
          <div className="hud-aurora-orb orb-c" />
        </div>
      )}

      {/* 8. Safe Clamping Perimeter Rim */}
      <div className={`hud-safe-rim ${showLabels ? 'labeled' : ''}`}>
        {showLabels && (
          <span className="hud-zone-badge" style={{ bottom: 10, left: 14 }}>
            8 · Safe Clamp Rim <span className="z-pill">16px</span>
          </span>
        )}
      </div>

      {/* 3. Protected Central Focus Stage (z:0) */}
      <main
        className={`hud-focus-stage ${showLabels ? 'labeled' : ''} ${
          mode !== 'focus' && displayState === 'expanded' ? 'with-side-panel' : ''
        }`}
      >
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -12, left: 16 }}>
            3 · {mode === 'overlay' ? 'Protected Sightline' : 'Focus Canvas'}{' '}
            <span className="z-pill">z:{Z_LAYERS.baseCanvas}</span>
          </span>
        )}

        {mode === 'overlay' ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <Crosshair size={44} style={{ color: 'var(--hud-primary)', opacity: 0.72 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Protected Center Sightline</div>
            <p style={{ margin: 0, maxWidth: 360, fontSize: 12.5, color: 'var(--hud-muted)', lineHeight: 1.55 }}>
              Keep the central focal cone clear of persistent HUD elements. Toggle{' '}
              <span className="hud-kbd">Alt+Z</span> to switch between click-through lock and interactive edit mode.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 11px',
                borderRadius: 999,
                background: 'var(--hud-primary-soft)',
                color: 'var(--hud-primary)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <Sparkles size={13} />{' '}
              {platform === 'pc-swiftui' ? 'PC · SwiftUI Spring Glass' : 'Android · Expressive Ripple HUD'}
            </span>

            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {mode === 'focus' ? '95% Open Focus Stage' : 'Protected Primary Workspace'}
            </h1>

            <p style={{ margin: 0, maxWidth: 420, fontSize: 12.5, color: 'var(--hud-muted)', lineHeight: 1.55 }}>
              Test live spring transitions across PC &amp; Android styles, swap palettes below, drag
              the floating panel to snap-dock, or press <span className="hud-kbd">L</span> to toggle labels.
            </p>

            {/* Quick Interactive Platform + Spring Strip */}
            <div
              className="hud-glass"
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                padding: '5px 7px',
                borderRadius: 'var(--hud-radius-card)',
              }}
            >
              <button
                type="button"
                className={`hud-btn ${platform === 'pc-swiftui' ? 'active' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.5 }}
                onClick={() => handleSetPlatform('pc-swiftui')}
              >
                <Monitor size={12} /> PC SwiftUI
              </button>
              <button
                type="button"
                className={`hud-btn ${platform === 'android-expressive' ? 'active' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.5 }}
                onClick={() => handleSetPlatform('android-expressive')}
              >
                <Smartphone size={12} /> Android
              </button>
              <span style={{ width: 1, height: 16, background: 'var(--hud-border)', margin: '0 2px' }} />
              {(['bouncy', 'snappy', 'smooth'] as SpringPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`hud-btn ${spring === preset ? 'active' : ''}`}
                  style={{ padding: '4px 7px', fontSize: 11.5 }}
                  onClick={() => handleSetSpring(preset)}
                >
                  <Zap size={11} /> {SPRING_CURVES[preset].label}
                </button>
              ))}
            </div>

            {/* Live 6-Color Palette Swatch Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 8,
                width: 'min(430px, 100%)',
              }}
            >
              {PALETTE_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hud-swatch-card ${theme === p.id ? 'active' : ''}`}
                  onClick={() => handleSetTheme(p.id)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 99,
                        background: p.swatches[1],
                        border: '1.5px solid rgba(255,255,255,0.35)',
                      }}
                    />
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 99,
                        marginLeft: -5,
                        background: p.swatches[2],
                        border: '1.5px solid rgba(255,255,255,0.35)',
                      }}
                    />
                  </span>
                  <span style={{ minWidth: 0, overflow: 'hidden' }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 11.5,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {p.label.split(' ')[0]}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              <button type="button" className="hud-btn primary" onClick={() => setExperience('vanellope')}>
                <Sparkles size={14} /> Vanellope Visor HUD
              </button>
              <button type="button" className="hud-btn" onClick={() => setPaletteOpen(true)}>
                <Command size={14} /> ⌘K Commands
              </button>
              <button type="button" className="hud-btn" onClick={handleExportTokens}>
                <Download size={14} /> Export Tokens
              </button>
              <button type="button" className="hud-btn" onClick={handleResetLayout}>
                <RotateCcw size={14} /> Reset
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
            height: mode === 'focus' ? 34 : 42,
            padding: mode === 'focus' ? '0 14px' : '0 10px 0 14px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {showLabels && (
            <span
              className="hud-zone-badge"
              style={{ right: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' }}
            >
              1 · {mode === 'overlay' ? 'Telemetry Bar' : mode === 'focus' ? 'Dynamic Notch' : 'Command Pill'}{' '}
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
                Expand
              </button>
            </>
          ) : mode === 'overlay' ? (
            <>
              <span style={{ fontSize: 12, fontFamily: 'monospace', fontWeight: 600 }}>
                60 FPS · 14ms
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--hud-success)' }}>LIVE</span>
              <button
                type="button"
                className={`hud-btn hud-icon-btn ${studioPopoverOpen ? 'active' : ''}`}
                title="Palette & Motion Studio"
                onClick={() => setStudioPopoverOpen((v) => !v)}
              >
                <Palette size={14} />
              </button>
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
                className={`hud-btn hud-icon-btn ${studioPopoverOpen ? 'active' : ''}`}
                title="Open Color Palette & Motion Popover"
                onClick={() => setStudioPopoverOpen((v) => !v)}
              >
                <Palette size={14} />
              </button>
              <button
                type="button"
                className="hud-btn hud-icon-btn"
                title={`Switch platform (currently ${platform === 'pc-swiftui' ? 'PC SwiftUI' : 'Android'})`}
                onClick={() =>
                  handleSetPlatform(platform === 'pc-swiftui' ? 'android-expressive' : 'pc-swiftui')
                }
              >
                {platform === 'pc-swiftui' ? <Monitor size={14} /> : <Smartphone size={14} />}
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
            className="hud-glass hud-interactive hud-anim-dock-left"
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
            className={`hud-glass hud-interactive hud-anim-pop ${clickThrough ? 'hud-clickthrough' : ''}`}
            style={{
              position: 'fixed',
              left: 24,
              top: 94,
              width: 210,
              padding: 12,
              borderRadius: 'var(--hud-radius-card)',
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
              <div>• Motion: {platform === 'pc-swiftui' ? 'SwiftUI Spring' : 'Android Ripple'}</div>
              <div>• Spring: {SPRING_CURVES[spring].label} ({SPRING_CURVES[spring].duration})</div>
              <div>• Pointer lock: {clickThrough ? 'ON (passthrough)' : 'OFF (edit)'}</div>
            </div>
          </aside>
        ) : (
          <aside
            aria-label="Left Edge Tool Rail"
            className="hud-glass hud-interactive hud-anim-dock-left"
            style={{
              position: 'fixed',
              left: 24,
              top: '50%',
              transform: 'translateY(-50%)',
              padding: 8,
              borderRadius: 'var(--hud-radius-panel)',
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
              title="Next Color Palette"
              onClick={cycleTheme}
            >
              <Sliders size={16} />
            </button>
          </aside>
        )}

        {/* 5 (Overlay mode): Corner Radar / PiP */}
        {mode === 'overlay' && (
          <div
            className={`hud-glass hud-interactive hud-anim-pop ${clickThrough ? 'hud-clickthrough' : ''}`}
            style={{
              position: 'fixed',
              right: 24,
              top: 24,
              width: 112,
              height: 82,
              borderRadius: 'var(--hud-radius-card)',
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
            <Radar size={28} className="hud-radar-spin" style={{ color: 'var(--hud-primary)' }} />
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--hud-muted)' }}>
              NORTH · 004°
            </span>
          </div>
        )}

        {/* 4. Bottom Quick-Action Dock / Hotkey Strip */}
        <div
          className="hud-interactive"
          style={{
            position: 'fixed',
            bottom: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: 'calc(100vw - 40px)',
          }}
        >
          {showLabels && (
            <span className="hud-zone-badge" style={{ top: -25, left: 10 }}>
              4 · Quick Dock <span className="z-pill">z:{Z_LAYERS.perimeterHud}</span>
            </span>
          )}
          <nav
            aria-label="HUD Quick Dock"
            className="hud-glass hud-scroll"
            style={{
              padding: '5px 8px',
              borderRadius: 999,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              maxWidth: '100%',
              overflowX: 'auto',
            }}
          >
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
      </div>

      {/* LAYER 2: Primary Floating Window + Secondary Mini PiP Pill (z:200-210) */}
      <FloatingWindow
        bounds={bounds}
        displayState={displayState}
        dockSide={dockSide}
        platform={platform}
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
        className={`hud-glass hud-interactive hud-anim-pill ${clickThrough ? 'hud-clickthrough' : ''}`}
        style={{
          position: 'fixed',
          right: 24,
          bottom: 24,
          zIndex: Z_LAYERS.floatingWindow,
          height: platform === 'android-expressive' ? 42 : 38,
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
              className="hud-glass hud-anim-toast"
              style={{
                position: 'relative',
                padding: '9px 13px 11px',
                borderRadius: 'var(--hud-radius-card)',
                fontSize: 12,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                overflow: 'visible',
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
              <span className="hud-toast-bar" />
            </div>
          ))}
        </div>
      )}

      {/* LAYER 3.5: Top-Level Color Palette & Spring Motion Popover (z:360, above floating panels) */}
      {studioPopoverOpen && (
        <div
          className="hud-elevated hud-interactive hud-anim-popover"
          style={{
            position: 'fixed',
            top: 72,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(360px, calc(100vw - 32px))',
            padding: 12,
            borderRadius: 'var(--hud-radius-panel)',
            zIndex: Z_LAYERS.blueprintLabels + 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700 }}>Color Palettes &amp; Spring Motion</span>
            <button
              type="button"
              className={`hud-btn ${auroraOn ? 'active' : ''}`}
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={() => setAuroraOn((v) => !v)}
            >
              <Sparkles size={11} /> Aurora {auroraOn ? 'On' : 'Off'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            {PALETTE_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`hud-swatch-card ${theme === p.id ? 'active' : ''}`}
                onClick={() => handleSetTheme(p.id)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                  <span
                    style={{
                      width: 15,
                      height: 15,
                      borderRadius: 99,
                      background: p.swatches[1],
                      border: '1.5px solid rgba(255,255,255,0.35)',
                    }}
                  />
                  <span
                    style={{
                      width: 15,
                      height: 15,
                      borderRadius: 99,
                      marginLeft: -5,
                      background: p.swatches[2],
                      border: '1.5px solid rgba(255,255,255,0.35)',
                    }}
                  />
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 11.5, fontWeight: 600 }}>{p.label}</span>
                  <span style={{ display: 'block', fontSize: 10.5, color: 'var(--hud-muted)' }}>
                    {p.subtitle}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              paddingTop: 6,
              borderTop: '1px solid var(--hud-border)',
            }}
          >
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`hud-btn ${platform === 'pc-swiftui' ? 'active' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.5 }}
                onClick={() => handleSetPlatform('pc-swiftui')}
              >
                <Monitor size={12} /> PC SwiftUI
              </button>
              <button
                type="button"
                className={`hud-btn ${platform === 'android-expressive' ? 'active' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.5 }}
                onClick={() => handleSetPlatform('android-expressive')}
              >
                <Smartphone size={12} /> Android
              </button>
            </div>
            <button
              type="button"
              className="hud-btn"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() => setStudioPopoverOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* LAYER 4: Global Command Palette (z:400) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSetMode={setMode}
        onSetTheme={handleSetTheme}
        onSetPlatform={handleSetPlatform}
        onSetSpring={handleSetSpring}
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
