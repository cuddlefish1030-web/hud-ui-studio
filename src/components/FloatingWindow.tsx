import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  DockSide,
  FloatingBounds,
  HUD_METRICS,
  NoteItem,
  WindowDisplayState,
  Z_LAYERS,
} from '../types/hud';

interface FloatingWindowProps {
  bounds: FloatingBounds;
  displayState: WindowDisplayState;
  dockSide: DockSide;
  pinned: boolean;
  ghostMode: boolean;
  clickThrough: boolean;
  showLabels: boolean;
  notes: NoteItem[];
  onBoundsChange: (next: FloatingBounds) => void;
  onDisplayStateChange: (next: WindowDisplayState) => void;
  onDockSideChange: (side: DockSide) => void;
  onTogglePin: () => void;
  onToggleGhost: () => void;
  onAddNote: (text: string) => void;
  onToggleNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onToast: (message: string) => void;
}

function clampBounds(next: FloatingBounds): FloatingBounds {
  const m = HUD_METRICS.safeMargin;
  const maxW = Math.min(HUD_METRICS.maxWidth, Math.max(HUD_METRICS.minWidth, window.innerWidth - m * 2));
  const maxH = Math.min(HUD_METRICS.maxHeight, Math.max(HUD_METRICS.minHeight, window.innerHeight - m * 2));
  const width = Math.max(HUD_METRICS.minWidth, Math.min(next.width, maxW));
  const height = Math.max(HUD_METRICS.minHeight, Math.min(next.height, maxH));
  const x = Math.max(m, Math.min(next.x, window.innerWidth - width - m));
  const y = Math.max(m, Math.min(next.y, window.innerHeight - height - m));
  return { x, y, width, height };
}

export const FloatingWindow: React.FC<FloatingWindowProps> = ({
  bounds,
  displayState,
  dockSide,
  pinned,
  ghostMode,
  clickThrough,
  showLabels,
  notes,
  onBoundsChange,
  onDisplayStateChange,
  onDockSideChange,
  onTogglePin,
  onToggleGhost,
  onAddNote,
  onToggleNote,
  onDeleteNote,
  onToast,
}) => {
  const [draft, setDraft] = useState('');
  const [snapPreview, setSnapPreview] = useState<DockSide | null>(null);
  const [pillPos, setPillPos] = useState<{ x: number; y: number } | null>(null);
  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const resizeOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startW: number;
    startH: number;
  } | null>(null);

  const pendingCount = notes.filter((n) => !n.done).length;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (clickThrough) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: bounds.x,
      startY: bounds.y,
      moved: false,
    };
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    const dx = e.clientX - origin.pointerX;
    const dy = e.clientY - origin.pointerY;
    if (Math.hypot(dx, dy) >= HUD_METRICS.clickDragThreshold) {
      origin.moved = true;
    }

    const rawX = origin.startX + dx;
    const rawY = origin.startY + dy;
    const clamped = clampBounds({ ...bounds, x: rawX, y: rawY });
    onBoundsChange(clamped);

    if (rawX <= HUD_METRICS.snapThreshold) {
      setSnapPreview('left');
    } else if (rawX + bounds.width >= window.innerWidth - HUD_METRICS.snapThreshold) {
      setSnapPreview('right');
    } else {
      setSnapPreview(null);
    }
  };

  const handleHeaderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
    if (snapPreview) {
      onDockSideChange(snapPreview);
      onDisplayStateChange('docked');
      onToast(`Docked to ${snapPreview} edge`);
      setSnapPreview(null);
    }
    dragOrigin.current = null;
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (clickThrough) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startW: bounds.width,
      startH: bounds.height,
    };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = resizeOrigin.current;
    if (!origin) return;
    const nextW = origin.startW + (e.clientX - origin.pointerX);
    const nextH = origin.startH + (e.clientY - origin.pointerY);
    onBoundsChange(clampBounds({ ...bounds, width: nextW, height: nextH }));
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeOrigin.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    resizeOrigin.current = null;
  };

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (clickThrough) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: rect.left,
      startY: rect.top,
      moved: false,
    };
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    const dx = e.clientX - origin.pointerX;
    const dy = e.clientY - origin.pointerY;
    if (Math.hypot(dx, dy) >= HUD_METRICS.clickDragThreshold) {
      origin.moved = true;
      const m = HUD_METRICS.safeMargin;
      const x = Math.max(m, Math.min(origin.startX + dx, window.innerWidth - 208 - m));
      const y = Math.max(m, Math.min(origin.startY + dy, window.innerHeight - 48 - m));
      setPillPos({ x, y });
    }
  };

  const handlePillPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const wasClick = !origin.moved;
    dragOrigin.current = null;
    if (wasClick) {
      onDisplayStateChange('expanded');
    }
  };

  const submitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setDraft('');
  };

  const zIndex = pinned ? Z_LAYERS.floatingActive : Z_LAYERS.floatingWindow;

  if (displayState === 'pill') {
    const style: React.CSSProperties = pillPos
      ? { left: pillPos.x, top: pillPos.y, zIndex }
      : { right: 20, bottom: 88, zIndex };

    return (
      <div
        role="button"
        tabIndex={0}
        aria-label="Expand floating panel"
        onPointerDown={handlePillPointerDown}
        onPointerMove={handlePillPointerMove}
        onPointerUp={handlePillPointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onDisplayStateChange('expanded');
          }
        }}
        className={`hud-elevated hud-interactive ${ghostMode ? 'hud-floating-ghost' : ''} ${clickThrough ? 'hud-clickthrough' : ''}`}
        style={{
          position: 'fixed',
          ...style,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          height: 44,
          padding: '0 14px',
          borderRadius: 999,
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -24, right: 0 }}>
            6 · Mini Pill <span className="z-pill">z:{zIndex}</span>
          </span>
        )}
        <span className="hud-pulse-dot" />
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>HUD Notes · {pendingCount} open</span>
        <Maximize2 size={14} style={{ color: 'var(--hud-primary)' }} />
      </div>
    );
  }

  if (displayState === 'docked') {
    const isLeft = dockSide === 'left';
    return (
      <div
        className={`hud-elevated hud-interactive ${ghostMode ? 'hud-floating-ghost' : ''} ${clickThrough ? 'hud-clickthrough' : ''}`}
        style={{
          position: 'fixed',
          top: '50%',
          transform: 'translateY(-50%)',
          [isLeft ? 'left' : 'right']: 0,
          zIndex,
          width: 54,
          padding: '12px 8px',
          borderRadius: isLeft ? '0 14px 14px 0' : '14px 0 0 14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        {showLabels && (
          <span
            className="hud-zone-badge"
            style={{ top: -26, [isLeft ? 'left' : 'right']: 4 }}
          >
            6 · Edge Dock <span className="z-pill">z:{zIndex}</span>
          </span>
        )}

        {/* Peek pull tab */}
        <button
          type="button"
          title="Undock & expand floating window"
          onClick={() => onDisplayStateChange('expanded')}
          className="hud-btn active"
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%)',
            [isLeft ? 'right' : 'left']: -18,
            width: 18,
            height: 44,
            padding: 0,
            borderRadius: isLeft ? '0 8px 8px 0' : '8px 0 0 8px',
          }}
        >
          <span
            style={{
              width: 3,
              height: 18,
              borderRadius: 99,
              background: 'var(--hud-primary)',
            }}
          />
        </button>

        <button
          type="button"
          className="hud-btn hud-icon-btn active"
          title="Expand Floating Window"
          onClick={() => onDisplayStateChange('expanded')}
        >
          <Maximize2 size={15} />
        </button>
        <button
          type="button"
          className={`hud-btn hud-icon-btn ${pinned ? 'active' : ''}`}
          title="Toggle Always-on-Top Pin"
          onClick={onTogglePin}
        >
          {pinned ? <Pin size={15} /> : <PinOff size={15} />}
        </button>
        <button
          type="button"
          className={`hud-btn hud-icon-btn ${ghostMode ? 'active' : ''}`}
          title="Toggle Ghost Opacity"
          onClick={onToggleGhost}
        >
          {ghostMode ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <button
          type="button"
          className="hud-btn hud-icon-btn"
          title="Collapse to Mini Pill"
          onClick={() => onDisplayStateChange('pill')}
        >
          <Minimize2 size={15} />
        </button>
        <span className="hud-pulse-dot" title={`${pendingCount} open items`} />
      </div>
    );
  }

  return (
    <>
      {snapPreview && (
        <div
          className="hud-snap-preview"
          style={{ [snapPreview]: 12 }}
          aria-hidden="true"
        />
      )}

      <section
        aria-label="Floating Utility Window"
        className={`hud-elevated hud-interactive ${ghostMode ? 'hud-floating-ghost' : ''} ${clickThrough ? 'hud-clickthrough' : ''}`}
        style={{
          position: 'fixed',
          left: bounds.x,
          top: bounds.y,
          width: bounds.width,
          height: bounds.height,
          zIndex,
          borderRadius: 14,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'visible',
          borderColor: pinned ? 'var(--hud-primary)' : 'var(--hud-border-strong)',
        }}
      >
        {showLabels && (
          <span className="hud-zone-badge" style={{ top: -24, left: 8 }}>
            6 · Floating Panel <span className="z-pill">z:{zIndex}</span>
          </span>
        )}

        {/* 1. Drag Title Bar */}
        <header
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onDoubleClick={() => onDisplayStateChange('pill')}
          title="Drag to move • Drag to screen edge to dock • Double-click to collapse"
          style={{
            height: 40,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--hud-header)',
            borderBottom: '1px solid var(--hud-border)',
            borderRadius: '13px 13px 0 0',
            cursor: 'grab',
            userSelect: 'none',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <GripHorizontal size={15} style={{ color: 'var(--hud-muted)', flexShrink: 0 }} />
            <span className="hud-pulse-dot" />
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Floating HUD Notes
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className={`hud-btn hud-icon-btn ${pinned ? 'active' : ''}`}
              title={pinned ? 'Pinned on top' : 'Pin on top'}
              onClick={onTogglePin}
            >
              {pinned ? <Pin size={14} /> : <PinOff size={14} />}
            </button>
            <button
              type="button"
              className={`hud-btn hud-icon-btn ${ghostMode ? 'active' : ''}`}
              title="Ghost opacity (45% unfocused)"
              onClick={onToggleGhost}
            >
              {ghostMode ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button
              type="button"
              className="hud-btn hud-icon-btn"
              title="Collapse to Mini Pill"
              onClick={() => onDisplayStateChange('pill')}
            >
              <Minimize2 size={14} />
            </button>
          </div>
        </header>

        {/* 2. Focused Body */}
        <div
          style={{
            flex: 1,
            padding: 12,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            minHeight: 0,
          }}
        >
          <form onSubmit={submitNote} style={{ display: 'flex', gap: 6 }}>
            <input
              className="hud-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Capture UI note or HUD spec..."
              aria-label="Capture UI note"
            />
            <button
              type="submit"
              className="hud-btn primary hud-icon-btn"
              style={{ width: 34, height: 34, flexShrink: 0 }}
              title="Add note"
            >
              <Plus size={15} />
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {notes.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '7px 9px',
                  borderRadius: 8,
                  background: 'var(--hud-card)',
                  border: '1px solid var(--hud-border)',
                  fontSize: 12.5,
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggleNote(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: 'transparent',
                    border: 'none',
                    color: item.done ? 'var(--hud-muted)' : 'var(--hud-text)',
                    textDecoration: item.done ? 'line-through' : 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    padding: 0,
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  {item.done ? (
                    <CheckCircle2 size={15} style={{ color: 'var(--hud-success)', flexShrink: 0 }} />
                  ) : (
                    <Circle size={15} style={{ color: 'var(--hud-muted)', flexShrink: 0 }} />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.text}</span>
                </button>
                <button
                  type="button"
                  className="hud-btn hud-icon-btn"
                  style={{ width: 22, height: 22, opacity: 0.7 }}
                  title="Remove item"
                  onClick={() => onDeleteNote(item.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Sticky Action Footer + Corner Resize Grip */}
        <footer
          style={{
            height: 40,
            padding: '0 26px 0 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--hud-border)',
            fontSize: 11.5,
            color: 'var(--hud-muted)',
            flexShrink: 0,
            position: 'relative',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="hud-kbd">{Math.round(bounds.width)}×{Math.round(bounds.height)}</span>
            <span>{pendingCount} open</span>
          </span>
          <button
            type="button"
            className="hud-btn"
            style={{ padding: '4px 8px', fontSize: 11.5 }}
            onClick={() => {
              onDockSideChange('right');
              onDisplayStateChange('docked');
              onToast('Docked to right edge');
            }}
          >
            Dock Edge
          </button>

          {/* Generous >= 20x20px corner resize hit target */}
          <div
            role="separator"
            aria-label="Resize floating window"
            title="Drag corner to resize"
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            style={{
              position: 'absolute',
              right: 2,
              bottom: 2,
              width: 22,
              height: 22,
              cursor: 'nwse-resize',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
              padding: 4,
            }}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden="true">
              <line x1="2" y1="10" x2="10" y2="2" stroke="var(--hud-muted)" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="6" y1="10" x2="10" y2="6" stroke="var(--hud-muted)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
        </footer>
      </section>
    </>
  );
};
