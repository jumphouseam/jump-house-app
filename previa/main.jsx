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
const AV = (o) => ({ skin: 4, hairColor: 0, eyes: 'normal', mouth: 'sorriso', ...o });
const P = [['pv-ana', 'ADM', { full_name: 'Ana Exemplo', role: 'observador', wants_admin: true, avatar: AV({ hair: 'ondulado', eyes: 'cilios', hairColor: 3 }) }], ['pv-adm', 'ADM geral', { full_name: 'Gohan', role: 'admin', wants_admin: true, avatar: AV({ hair: 'curto', acc: { bone: true } }) }], ['pv-jovem', 'Jovem', { full_name: 'Lia Reis', role: 'jovem', team_id: 'aguia', invite_code: 'lia00001', aut_religioso: true, did_new_life: true, avatar: AV({ hair: 'liso', eyes: 'cilios', skin: 3, camisa: 'newlife' }) }]];
const X = [['Marcos Exemplo', 'social', 4], ['Júlia Exemplo', 'cachoslongos', 2], ['Paulo Exemplo', 'degrade', 7], ['Rebeca Exemplo', 'puff', 8], ['Tiago Exemplo', 'topete', 1]].map(([n, hair, skin], i) => ['pv-x' + i, { full_name: n, role: 'observador', wants_admin: true, avatar: AV({ hair, skin, hairColor: i % 4, eyes: i % 2 ? 'cilios' : 'normal' }) }]);
[...P.map(([id, , o]) => [id, o]), ...X].forEach(([id, o]) => { if (!db.profiles.some((x) => x.id === id)) db.profiles.push({ id, ...base, ...o }); });
if (!db.pv) {
  const cab = ['topete', 'cachoslongos', 'dreads', 'social', 'trancalado', 'mullet', 'puff', 'degrade', 'ondulado', 'chiquinhas', 'curto', 'lisofranja'], hj = (n) => new Date(Date.now() - n * 864e5).toISOString();
  db.profiles.filter((p) => /^demo/.test(p.id)).forEach((p, i) => { p.role = 'jovem'; p.avatar = AV({ hair: cab[i % 12], skin: (i * 3) % 10, hairColor: i % 4, eyes: i % 2 ? 'cilios' : 'normal' }); });
  db.sac_equipe = []; db.squads = [{ id: 1, nome: 'Mídia', icone: '🎥' }, { id: 2, nome: 'Louvor', icone: '🎤' }, { id: 3, nome: 'Recepção', icone: '👋' }];
  db.squad_membros = [[1, 'pv-x0'], [2, 'pv-x1']].map(([squad_id, user_id]) => ({ squad_id, user_id, lider: true }));
  db.adm_pontos = [['pv-x1', 'jump', 10], ['pv-x1', 'domingo', 5], ['pv-x1', 'celula', 20], ['pv-x1', 'devocional', 1], ['pv-x0', 'jump', 10], ['pv-x0', 'domingo', 5], ['pv-x0', 'devocional', 1], ['pv-ana', 'domingo', 5], ['pv-ana', 'devocional', 1], ['pv-adm', 'domingo', 5], ['pv-x2', 'jump', 10], ['pv-x3', 'devocional', 0.75]].map(([user_id, reason, amount]) => ({ user_id, reason, amount }));
  db.adm_celulas = [{ id: 1, lider: 'pv-x0', nome: 'Célula Exemplo Norte', dia: 2, hora: '19:30', bairro: 'Cidade Nova', pessoas: 14 }, { id: 2, lider: 'pv-x1', nome: 'Célula Exemplo Sul', dia: 4, hora: '20:00', bairro: 'Japiim', pessoas: 9 }];
  db.adm_relatos = [{ id: 1, c: 1, foto: 'img/grupo.webp', presentes: 12, visitantes: 3, status: 'pendente' }, { id: 2, c: 2, foto: 'img/grupo.webp', presentes: 9, visitantes: 1, status: 'ok' }];
  db.inclusao = ['pv-jovem']; db.lacos = ['demo1'];
  db.perfil_extra = { 'pv-adm': { cargo: 'Administrador do app' } }; db.pv = 1;
}
const entra = (id) => { db.session = { user: { id, email: 'previa@jumphouse.app' } }; M.guarda(); };
entra('pv-ana');
function Previa() {
  const [quem, setQuem] = useState('pv-ana'); const [n, setN] = useState(0);
  const vai = (id) => { entra(id); setQuem(id); setN(n + 1); window.scrollTo(0, 0); };
  return <><style>{':root{--demo:58px}'}</style>
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 300, paddingTop: 'env(safe-area-inset-top)', background: '#F5F04E' }}><div role="group" aria-label="Ver o app como" style={{ maxWidth: 480, margin: '0 auto', padding: 6, display: 'flex', gap: 6 }}>{P.map(([id, l]) => <button key={id} aria-pressed={quem === id} onClick={() => vai(id)} style={{ flex: 1, minHeight: 44, borderRadius: 14, border: '2px solid #1A0B2E', fontFamily: 'Sora', fontWeight: 800, fontSize: 13, padding: '0 4px', background: quem === id ? '#1A0B2E' : 'transparent', color: quem === id ? '#F5F04E' : '#1A0B2E' }}>{l}</button>)}</div></div>
    <MemoryRouter key={n} initialEntries={[quem === 'pv-jovem' ? '/ranking' : '/minha-area']}><App /></MemoryRouter></>;
}
createRoot(document.getElementById('root')).render(<Previa />);
