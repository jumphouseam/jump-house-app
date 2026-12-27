import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// GitHub Pages: volta da página 404 para a rota certa
const qa = new URLSearchParams(location.search).get('adm'); if (qa === '1' || qa === 'max') { localStorage.setItem('jh_adm', '1'); if (qa === 'max') localStorage.setItem('jh_adm_nome', 'Max'); else localStorage.removeItem('jh_adm_nome'); }
if (new URLSearchParams(location.search).get('boss') === '1') localStorage.setItem('jh_vip', 'helcio');
if (new URLSearchParams(location.search).get('lider') === '1') localStorage.setItem('jh_vip', 'lider');
const qc = new URLSearchParams(location.search).get('c'); if (qc && /^[a-z0-9]{4,16}$/i.test(qc)) localStorage.setItem('jh_convite', qc.toLowerCase());
const qv = new URLSearchParams(location.search).get('v'); if (qv && /^[a-f0-9]{32}$/i.test(qv)) { ['jh_convite', 'jh_vip', 'jh_adm'].forEach((k) => localStorage.removeItem(k)); localStorage.setItem('jh_cv', qv.toLowerCase()); }
const redir = sessionStorage.getItem('jh_redir'); if (redir) { sessionStorage.removeItem('jh_redir'); history.replaceState(null, '', redir); }
import './lib/instalar.js';
import { vigiarVersao } from './lib/atualiza.js';
import App from './App.jsx';
import './styles.css';
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
createRoot(document.getElementById('root')).render(<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}><App /></BrowserRouter>);

if (import.meta.env.PROD) vigiarVersao();
