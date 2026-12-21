import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import { CampusProvider } from './context/CampusContext';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <CampusProvider>
        <App />
        <Toaster position="top-right" richColors />
      </CampusProvider>
    </BrowserRouter>
  </React.StrictMode>
);
