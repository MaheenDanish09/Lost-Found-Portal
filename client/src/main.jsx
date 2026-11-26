import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: { borderRadius: '14px', padding: '12px 16px', fontWeight: 500, color: '#12263f', boxShadow: '0 12px 32px rgba(0,48,95,.18)', borderLeft: '4px solid #66b032' },
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);
