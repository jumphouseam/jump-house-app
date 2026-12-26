import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { ADM } from '../lib/data.js';
import FotoPerfil, { enviarFoto } from './FotoPerfil.jsx';
import MiniAvatar from './MiniAvatar.jsx';
const Boneco = lazy(() => import('./Boneco.jsx'));
// Topo do painel: a pessoa da administração vê a própria foto e o próprio avatar, mexe neles e abre o perfil dos outros.
export default function MeuEspaco() {
  const { profile } = useAuth(); const [l, setL] = useState(null); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const arq = useRef(null);
  const load = () => supabase.rpc('quem_faz').then(({ data }) => setL(data?.adm || [])); useEffect(() => { load(); }, []);
  const eu = l?.find((p) => p.id === profile.id); const outros = (l || []).filter((p) => p.id !== profile.id); const nome = profile.full_name || 'Administração';
  const tem = Object.keys(profile.avatar || {}).some((k) => k !== 'unlocked');
  const troca = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); setMsg(''); try { await enviarFoto(profile.id, f); await load(); } catch (x) { setMsg('Não deu pra trocar a foto. Tenta com outra.'); } setBusy(false); };
  return <section aria-label="Meu espaço" style={{ marginBottom: 18 }}>
    <div style={{ borderRadius: 28, overflow: 'hidden', border: '2px solid #F5F04E', background: 'radial-gradient(90% 60% at 50% 30%, #7A28D2, #1B0A38 90%)' }}>
      <Link to="/avatar" aria-label="Mexer no meu avatar" style={{ display: 'block', height: 250 }}>{eu && <Suspense fallback={null}><Boneco avatar={eu.avatar} nome={nome} T={ADM} /></Suspense>}</Link>
      <div className="row" style={{ padding: '0 16px', gap: 12 }}>
        <button onClick={() => arq.current.click()} disabled={busy} aria-label={eu?.foto ? 'Trocar minha foto' : 'Colocar minha foto'} style={{ background: 'none', border: 0, padding: 0, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><FotoPerfil foto={eu?.foto} nome={nome} t={76} /><span style={{ fontSize: 13, fontWeight: 700, color: '#F5F04E', whiteSpace: 'nowrap' }}>{busy ? 'Enviando...' : eu?.foto ? 'Trocar foto' : 'Pôr foto'}</span></button>
        <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontFamily: 'Unbounded', fontSize: 20, lineHeight: 1.2, display: 'block', overflowWrap: 'anywhere' }}>{nome}</b><span style={{ display: 'block', marginTop: 4, fontSize: 15, fontWeight: 700, color: '#F5F04E' }}>{eu?.cargo || 'Administração'}</span></span></div>
      <input ref={arq} type="file" accept="image/*" hidden onChange={troca} />
      <div className="stack" style={{ padding: 16, gap: 10 }}>{msg && <span role="alert">{msg}</span>}<Link to="/avatar" className="btn">{tem ? 'MEXER NO MEU AVATAR' : 'CRIAR MEU AVATAR'}</Link><Link to="/perfil" className="btn ghost">MEU PERFIL</Link></div>
    </div>
    {outros.length > 0 && <><h2 className="h2" style={{ fontSize: 17, margin: '18px 0 10px' }}>Quem está comigo na administração</h2><div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 6 }}>{outros.map((p) => <Link key={p.id} to={`/perfil/${p.id}`} style={{ width: 96, flexShrink: 0, textDecoration: 'none', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 6 }}><MiniAvatar avatar={p.avatar} T={ADM} nome={p.nome} t={88} /><b style={{ fontSize: 14, lineHeight: 1.25 }}>{p.nome.split(' ').slice(0, 2).join(' ')}</b></Link>)}</div></>}
  </section>;
}
