import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { assetUrl } from './assetUrl.ts';

const landscapeBg = new URL(assetUrl('/arena-landscape.webp'), window.location.href).href;
const portraitBg = new URL(assetUrl('/arena-portrait.webp'), window.location.href).href;
document.documentElement.style.setProperty('--arena-bg-landscape', `url("${landscapeBg}")`);
document.documentElement.style.setProperty('--arena-bg-portrait', `url("${portraitBg}")`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
