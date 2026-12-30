import React, { useEffect, useState } from 'react';
import {
  Download,
  Eye,
  Layers,
  Lock,
  Monitor,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import {
  HudMode,
  HudTheme,
  PALETTE_OPTIONS,
  PlatformMotion,
  SpringPreset,
  Z_LAYERS,
} from '../types/hud';

interface CommandAction {
  id: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSetMode: (mode: HudMode) => void;
  onSetTheme: (theme: HudTheme) => void;
  onSetPlatform: (platform: PlatformMotion) => void;
  onSetSpring: (spring: SpringPreset) => void;
  onToggleLabels: () => void;
  onToggleGhost: () => void;
  onToggleClickThrough: () => void;
  onResetLayout: () => void;
  onExportTokens: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onSetMode,
  onSetTheme,
  onSetPlatform,
  onSetSpring,
  onToggleLabels,
  onToggleGhost,
  onToggleClickThrough,
  onResetLayout,
  onExportTokens,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const actions: CommandAction[] = [
    { id: 'pl-pc', label: 'Motion Profile: PC · SwiftUI Spring Glass', hint: 'PC', icon: <Monitor size={14} />, run: () => onSetPlatform('pc-swiftui') },
    { id: 'pl-an', label: 'Motion Profile: Android · Expressive Ripple & Bubble', hint: 'Android', icon: <Smartphone size={14} />, run: () => onSetPlatform('android-expressive') },
    { id: 'sp-bn', label: 'Spring Feel: Bouncy (SwiftUI Overshoot)', hint: '420ms', icon: <Zap size={14} />, run: () => onSetSpring('bouncy') },
    { id: 'sp-sn', label: 'Spring Feel: Snappy (Fast Tactile)', hint: '260ms', icon: <Zap size={14} />, run: () => onSetSpring('snappy') },
    { id: 'sp-sm', label: 'Spring Feel: Smooth (Critically Damped)', hint: '360ms', icon: <Zap size={14} />, run: () => onSetSpring('smooth') },
    { id: 'm-ws', label: 'Switch to Workspace HUD', hint: 'Mode', icon: <Layers size={14} />, run: () => onSetMode('workspace') },
    { id: 'm-ov', label: 'Switch to Overlay / Game HUD', hint: 'Mode', icon: <Sparkles size={14} />, run: () => onSetMode('overlay') },
    { id: 'm-fc', label: 'Toggle Focus Mode (95% Clear Stage)', hint: 'Alt+H', icon: <Eye size={14} />, run: () => onSetMode('focus') },
    { id: 't-lb', label: 'Toggle Visual Blueprint Labels & Z-Layers', hint: 'L', icon: <Tag size={14} />, run: onToggleLabels },
    { id: 't-gh', label: 'Toggle Floating Window Ghost Opacity (45%)', hint: 'Ghost', icon: <Eye size={14} />, run: onToggleGhost },
    { id: 't-ct', label: 'Toggle Overlay Click-Through Lock', hint: 'Alt+Z', icon: <Lock size={14} />, run: onToggleClickThrough },
    ...PALETTE_OPTIONS.map((p) => ({
      id: `th-${p.id}`,
      label: `Palette: ${p.label} (${p.subtitle})`,
      hint: 'Color',
      icon: <Palette size={14} style={{ color: p.swatches[1] }} />,
      run: () => onSetTheme(p.id),
    })),
    { id: 'exp', label: 'Export HUD Design & Motion Tokens (JSON)', hint: 'Export', icon: <Download size={14} />, run: onExportTokens },
    { id: 'rst', label: 'Reset Floating Window Position & Size', hint: 'Reset', icon: <RotateCcw size={14} />, run: onResetLayout },
  ];

  const filtered = actions.filter((a) =>
    `${a.label} ${a.hint}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="HUD Command Palette"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: Z_LAYERS.commandModal,
        background: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
      }}
    >
      <div
        className="hud-elevated hud-anim-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(500px, calc(100vw - 32px))',
          borderRadius: 'var(--hud-radius-panel)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: 12, borderBottom: '1px solid var(--hud-border)' }}>
          <input
            autoFocus
            className="hud-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Switch palette, PC SwiftUI / Android motion, spring, or mode..."
          />
        </div>
        <div className="hud-scroll" style={{ maxHeight: 330, overflowY: 'auto', padding: 6 }}>
          {filtered.map((action) => (
            <button
              key={action.id}
              type="button"
              className="hud-btn"
              onClick={() => {
                action.run();
                onClose();
              }}
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '9px 10px',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                {action.icon}
                <span>{action.label}</span>
              </span>
              <span className="hud-kbd">{action.hint}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', fontSize: 12, color: 'var(--hud-muted)' }}>
              No matching HUD commands.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
