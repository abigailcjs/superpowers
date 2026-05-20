import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import './index.css';
import { initScheduler } from './lib/scheduler.js';

registerSW({ immediate: true });

// Best-effort: kick off the nudge scheduler after first render.
// Re-runs whenever the page is regained focus, so a phone that wakes up
// re-syncs missed nudges instead of waiting for a fresh launch.
setTimeout(() => {
  initScheduler();
  window.addEventListener('focus', () => initScheduler());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') initScheduler();
  });
}, 500);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
