import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// GitHub Pages: volta da página 404 para a rota certa
if (new URLSearchParams(location.search).get('adm') === '1') localStorage.setItem('jh_adm', '1');
if (new URLSearchParams(location.search).get('boss') === '1') localStorage.setItem('jh_vip', 'helcio');
if (new URLSearchParams(location.search).get('lider') === '1') localStorage.setItem('jh_vip', 'lider');
const qc = new URLSearchParams(location.search).get('c'); if (qc && /^[a-z0-9]{4,16}$/i.test(qc)) localStorage.setItem('jh_convite', qc.toLowerCase());
const redir = sessionStorage.getItem('jh_redir'); if (redir) { sessionStorage.removeItem('jh_redir'); history.replaceState(null, '', redir); }
import './lib/instalar.js';
import { NATIVO } from './lib/nativo.js';
import App from './App.jsx';
import './styles.css';
if (!NATIVO && 'serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
createRoot(document.getElementById('root')).render(<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}><App /></BrowserRouter>);
