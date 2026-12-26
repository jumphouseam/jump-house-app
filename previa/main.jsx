// Prévia do app com dados de exemplo. Não fala com o banco de verdade.
import './antes.js';
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import '../src/styles.css';
import { mockSupabase as M } from '../src/lib/mock.js';
import { TEAMS } from '../src/lib/data.js';
import aguia from '../public/img/aguia.webp?inline';
import onca from '../public/img/onca.webp?inline';
import jacare from '../public/img/jacare.webp?inline';
import camaleao from '../public/img/camaleao.webp?inline';
Object.entries({ aguia, onca, jacare, camaleao }).forEach(([k, v]) => { TEAMS[k].img = v; });
const db = M.banco(); const base = { whatsapp: '92999998888', bairro: 'Centro', avatar: {}, aut_status: 'ok', aut_checkin: true, onboarding_done: true, is_cell_leader: false };
const P = [['pv-jovem', 'Jovem', { full_name: 'Lia Reis', role: 'jovem', team_id: 'aguia', invite_code: 'lia00001' }], ['pv-pastor', 'Pastor do SAC', { full_name: 'Pastor Responsável', role: 'observador', wants_admin: true }], ['pv-adm', 'Administrador', { full_name: 'Gohan', role: 'admin', wants_admin: true }]];
P.forEach(([id, , o]) => { if (!db.profiles.some((x) => x.id === id)) db.profiles.push({ id, ...base, ...o }); });
if (!db.profiles.some((x) => x.id === 'pv-helcio')) db.profiles.push({ id: 'pv-helcio', ...base, full_name: 'Pastor Helcio', role: 'admin', wants_admin: true });
Object.assign(db.profiles.find((x) => x.id === 'pv-pastor'), { full_name: 'Pastor Responsável' });
if (db.sac_v !== 2) { db.sac_equipe = ['pv-pastor', 'pv-helcio', 'pv-adm']; db.sac_v = 2; }
const entra = (id) => { db.session = { user: { id, email: 'previa@jumphouse.app' } }; M.guarda(); };
entra('pv-jovem');
function Previa() {
  const [quem, setQuem] = useState('pv-jovem'); const [n, setN] = useState(0);
  const vai = (id) => { entra(id); setQuem(id); setN(n + 1); window.scrollTo(0, 0); };
  return <><style>{':root{--demo:58px}'}</style>
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 300, paddingTop: 'env(safe-area-inset-top)', background: '#F5F04E' }}><div role="group" aria-label="Ver o app como" style={{ maxWidth: 480, margin: '0 auto', padding: 6, display: 'flex', gap: 6 }}>{P.map(([id, l]) => <button key={id} aria-pressed={quem === id} onClick={() => vai(id)} style={{ flex: id === 'pv-jovem' ? 0.7 : 1, minHeight: 44, borderRadius: 14, border: '2px solid #1A0B2E', fontFamily: 'Sora', fontWeight: 800, fontSize: 13, padding: '0 4px', background: quem === id ? '#1A0B2E' : 'transparent', color: quem === id ? '#F5F04E' : '#1A0B2E' }}>{l}</button>)}</div></div>
    <MemoryRouter key={n}><App /></MemoryRouter></>;
}
createRoot(document.getElementById('root')).render(<Previa />);
