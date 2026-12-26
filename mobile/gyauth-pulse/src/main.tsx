import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { DemoProvider } from './state/DemoContext';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoProvider>
      <App />
    </DemoProvider>
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline shell registration is best-effort; the demo itself never needs a network.
    });
  });
}
