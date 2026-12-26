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
const P = [['pv-jovem', 'Jovem', { full_name: 'Lia Reis', role: 'jovem', team_id: 'aguia', invite_code: 'lia00001', aut_religioso: true, did_new_life: true, did_full: true, avatar: AV({ hair: 'liso', eyes: 'cilios', skin: 3, camisa: 'newlife' }) }], ['pv-lider', 'Líder da mídia', { full_name: 'Caio Prado', role: 'jovem', team_id: 'onca', invite_code: 'caio0001', aut_religioso: true, did_new_life: true, avatar: AV({ hair: 'degrade', acc: {}, camisa: 'atualizei' }) }], ['pv-adm', 'Administrador', { full_name: 'Gohan', role: 'admin', wants_admin: true, did_new_life: true, avatar: AV({ hair: 'curto', acc: { bone: true } }) }]];
const X = [['pv-helcio', { full_name: 'Helcio Maia Neto', role: 'admin', wants_admin: true, avatar: AV({ hair: 'social', camisa: 'pastores' }) }], ['pv-larissa', { full_name: 'Larissa Terra Nova Maia', role: 'observador', wants_admin: true, avatar: AV({ hair: 'ondulado', eyes: 'cilios', skin: 2, hairColor: 1, camisa: 'pastores' }) }], ['pv-rene', { full_name: 'Apóstolo René Terra Nova', role: 'observador', wants_admin: true, avatar: AV({ hair: 'social', camisa: 'apostolo' }) }], ['pv-ana', { full_name: 'Ana Exemplo', role: 'observador', wants_admin: true, avatar: AV({ hair: 'ondulado', eyes: 'cilios', hairColor: 3 }) }]];
[...P.map(([id, , o]) => [id, o]), ...X].forEach(([id, o]) => { if (!db.profiles.some((x) => x.id === id)) db.profiles.push({ id, ...base, ...o }); });
if (!db.pv) {
  const cab = ['topete', 'cachoslongos', 'dreads', 'social', 'trancalado', 'mullet', 'puff', 'degrade', 'ondulado', 'chiquinhas', 'curto', 'lisofranja'], hj = (n) => new Date(Date.now() - n * 864e5).toISOString();
  db.profiles.filter((p) => /^demo/.test(p.id)).forEach((p, i) => { p.role = 'jovem'; p.avatar = AV({ hair: cab[i % 12], skin: (i * 3) % 10, hairColor: i % 4, eyes: i % 2 ? 'cilios' : 'normal' }); });
  db.sac_equipe = ['pv-helcio', 'pv-adm'];
  db.squads = [{ id: 1, nome: 'Mídia', icone: '🎥' }, { id: 2, nome: 'Louvor', icone: '🎤' }, { id: 3, nome: 'Dança', icone: '💃' }];
  db.squad_membros = [[1, 'pv-lider', true], [1, 'pv-jovem'], [1, 'demo1'], [1, 'demo2'], [3, 'pv-jovem'], [2, 'demo0'], [1, 'demo0'], [2, 'pv-ana', true], [3, 'demo4', true]].map(([squad_id, user_id, lider = false]) => ({ squad_id, user_id, lider }));
  db.medalhas = [{ id: 1, squad_id: 1, nome: 'Apto a servir: Mídia', descricao: 'Passou pelo treinamento de Mídia e está apto a servir.', icone: 'camera', cor: '#2E62F0', padrao: true }, { id: 2, squad_id: 2, nome: 'Apto a servir: Louvor', descricao: 'Passou pelo treinamento de Louvor e está apto a servir.', icone: 'musica', cor: '#E0457B', padrao: true }, { id: 3, squad_id: 3, nome: 'Apto a servir: Dança', descricao: 'Passou pelo treinamento de Dança e está apto a servir.', icone: 'danca', cor: '#1F9D6B', padrao: true }, { id: 4, squad_id: null, nome: 'Honra ao serviço', descricao: 'Exemplo de medalha especial, dada pela administração.', icone: 'escudo', cor: '#7A28D2' }];
  db.medalha_pessoas = [[3, 'pv-jovem', 'demo4', 3], [1, 'demo0', 'pv-lider', 9], [2, 'demo0', 'pv-ana', 20], [4, 'demo0', 'pv-adm', 1], [1, 'pv-lider', 'pv-adm', 30], [4, 'pv-helcio', 'pv-adm', 2]].map(([medalha_id, user_id, dado_por, n]) => ({ medalha_id, user_id, dado_por, em: hj(n) }));
  db.perfil_extra = { 'pv-helcio': { cargo: 'Líder da rede Jump', foto: 'img/helcio.webp', camisa: 'pastores' }, 'pv-larissa': { cargo: 'Pastora da rede Jump', camisa: 'pastores' }, 'pv-rene': { cargo: 'Apóstolo', camisa: 'apostolo' }, 'pv-adm': { cargo: 'Administrador do app' }, 'pv-ana': { cargo: 'Líder do louvor' } }; db.pv = 1;
}
const entra = (id) => { db.session = { user: { id, email: 'previa@jumphouse.app' } }; M.guarda(); };
entra('pv-jovem');
function Previa() {
  const [quem, setQuem] = useState('pv-jovem'); const [n, setN] = useState(0);
  const vai = (id) => { entra(id); setQuem(id); setN(n + 1); window.scrollTo(0, 0); };
  return <><style>{':root{--demo:58px}'}</style>
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 300, paddingTop: 'env(safe-area-inset-top)', background: '#F5F04E' }}><div role="group" aria-label="Ver o app como" style={{ maxWidth: 480, margin: '0 auto', padding: 6, display: 'flex', gap: 6 }}>{P.map(([id, l]) => <button key={id} aria-pressed={quem === id} onClick={() => vai(id)} style={{ flex: id === 'pv-jovem' ? 0.6 : 1, minHeight: 44, borderRadius: 14, border: '2px solid #1A0B2E', fontFamily: 'Sora', fontWeight: 800, fontSize: 13, padding: '0 4px', background: quem === id ? '#1A0B2E' : 'transparent', color: quem === id ? '#F5F04E' : '#1A0B2E' }}>{l}</button>)}</div></div>
    <MemoryRouter key={n}><App /></MemoryRouter></>;
}
createRoot(document.getElementById('root')).render(<Previa />);
