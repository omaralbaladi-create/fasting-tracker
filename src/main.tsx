import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);

/**
 * Register Service Worker for Offline Support
 * Using globalThis for Deno environment compliance and modern web standards.
 */
if ('serviceWorker' in globalThis.navigator) {
  globalThis.addEventListener('load', () => {
    globalThis.navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('✅ FastTrack SW Registered at scope:', reg.scope);
      })
      .catch((err) => {
        console.error('❌ FastTrack SW Registration failed:', err);
      });
  });
}