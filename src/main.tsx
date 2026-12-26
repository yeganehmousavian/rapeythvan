import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/vazirmatn';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/layout.css';
import './styles/modules.css';
import './styles/modules-b.css';
import './styles/overlays.css';
import './styles/responsive.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
