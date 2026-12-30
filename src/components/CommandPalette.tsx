import React, { useEffect, useState } from 'react';
import { Command, Download, Eye, Layers, Lock, RotateCcw, Sparkles, Tag } from 'lucide-react';
import { HudMode, HudTheme, Z_LAYERS } from '../types/hud';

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
    { id: 'm-ws', label: 'Switch to Workspace HUD', hint: 'Mode', icon: <Layers size={14} />, run: () => onSetMode('workspace') },
    { id: 'm-ov', label: 'Switch to Overlay / Game HUD', hint: 'Mode', icon: <Sparkles size={14} />, run: () => onSetMode('overlay') },
    { id: 'm-fc', label: 'Toggle Focus Mode (95% Clear Stage)', hint: 'Alt+H', icon: <Eye size={14} />, run: () => onSetMode('focus') },
    { id: 't-lb', label: 'Toggle Visual Blueprint Labels & Z-Layers', hint: 'L', icon: <Tag size={14} />, run: onToggleLabels },
    { id: 't-gh', label: 'Toggle Floating Window Ghost Opacity (45%)', hint: 'Ghost', icon: <Eye size={14} />, run: onToggleGhost },
    { id: 't-ct', label: 'Toggle Overlay Click-Through Lock', hint: 'Alt+Z', icon: <Lock size={14} />, run: onToggleClickThrough },
    { id: 'th-ob', label: 'Theme: Obsidian Glass', hint: 'Theme', icon: <Command size={14} />, run: () => onSetTheme('obsidian') },
    { id: 'th-tc', label: 'Theme: Tactical Cyan HUD', hint: 'Theme', icon: <Command size={14} />, run: () => onSetTheme('tactical') },
    { id: 'th-dl', label: 'Theme: Daylight Clean', hint: 'Theme', icon: <Command size={14} />, run: () => onSetTheme('daylight') },
    { id: 'exp', label: 'Export HUD Design Tokens (JSON)', hint: 'Export', icon: <Download size={14} />, run: onExportTokens },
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
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '14vh',
      }}
    >
      <div
        className="hud-elevated"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(480px, calc(100vw - 32px))',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: 12, borderBottom: '1px solid var(--hud-border)' }}>
          <input
            autoFocus
            className="hud-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Run a HUD command, switch mode, or export tokens..."
          />
        </div>
        <div style={{ maxHeight: 310, overflowY: 'auto', padding: 6 }}>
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
