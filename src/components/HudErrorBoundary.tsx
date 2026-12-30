import React from 'react';

interface HudErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class HudErrorBoundary extends React.Component<
  { children: React.ReactNode },
  HudErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): HudErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            padding: 24,
            background: '#050a18',
            color: '#eaf6ff',
            fontFamily: 'Inter, system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: '#fb7185' }}>
            HUD Stage Recovery Mode
          </div>
          <p style={{ margin: 0, maxWidth: 420, fontSize: 13, color: '#8fb0cc' }}>
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid #22d3ee',
              background: 'rgba(34, 211, 238, 0.16)',
              color: '#eaf6ff',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload HUD Stage
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
