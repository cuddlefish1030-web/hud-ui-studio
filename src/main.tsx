import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { HudErrorBoundary } from './components/HudErrorBoundary';
import './styles/hud.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HudErrorBoundary>
      <App />
    </HudErrorBoundary>
  </React.StrictMode>,
);
