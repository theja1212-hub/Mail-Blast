import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1c2330',
            color: '#e6edf3',
            border: '1px solid #30363d',
            borderRadius: '6px',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '13px',
            fontWeight: '400',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            padding: '11px 15px',
            letterSpacing: '0.1px',
          },
          success: {
            iconTheme: { primary: '#3fb950', secondary: '#1c2330' },
          },
          error: {
            iconTheme: { primary: '#f85149', secondary: '#1c2330' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);