import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/archivo';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/configurator.css';
import './styles/theme.css';
import { App } from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root nicht gefunden.');

createRoot(container).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
