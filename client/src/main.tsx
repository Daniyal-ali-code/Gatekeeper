import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Remove the access token written by earlier builds before starting the app.
// Current sessions are restored exclusively from the httpOnly server cookie.
try {
  localStorage.removeItem('uap-token');
} catch {
  // Storage can be unavailable in restricted browser contexts.
}

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root was not found in index.html');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
