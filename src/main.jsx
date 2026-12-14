import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// GitHub Pages: volta da página 404 para a rota certa
const redir = sessionStorage.getItem('jh_redir'); if (redir) { sessionStorage.removeItem('jh_redir'); history.replaceState(null, '', redir); }
import App from './App.jsx';
import './styles.css';
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
createRoot(document.getElementById('root')).render(<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}><App /></BrowserRouter>);
