import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS, TEM_MEDALHAS } from '../lib/data.js';
import Medalha from './Medalha.jsx';
// Só aparece pra quem é líder de squad: dá as medalhas pra galera dele.
export default function MeusSquads() {
  const [l, setL] = useState([]); const [ab, setAb] = useState(null); const [msg, setMsg] = useState(''); const [tira, setTira] = useState(null);
  const load = () => supabase.rpc('meus_squads').then(({ data }) => setL(data || []));
  useEffect(() => { load(); }, []);
  const da = async (m, p, on) => { const k = m.id + p.id; if (!on && tira !== k) { setTira(k); return; } setTira(null); const { error } = await supabase.rpc('dar_medalha', { p_medalha: m.id, p_user: p.id, p_on: on }); setMsg(error ? 'Não deu pra salvar agora.' : on ? `${p.nome.split(' ')[0]} ganhou a medalha!` : 'Medalha retirada.'); load(); };
  if (!l.length) return null;
  return <section className="stack" style={{ marginTop: 22 }}><h2 className="h2">Você lidera</h2>{msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
    {l.map((s) => <div key={s.id} className="card stack" style={{ borderColor: '#F5F04E' }}><button aria-expanded={ab === s.id} onClick={() => setAb(ab === s.id ? null : s.id)} className="row" style={{ background: 'none', border: 0, padding: 0, color: '#fff', textAlign: 'left' }}><span style={{ fontSize: 28 }} aria-hidden="true">{s.icone}</span><span style={{ flex: 1 }}><b style={{ fontSize: 17 }}>{s.nome}</b><br /><span className="muted">{s.pessoas.length} {s.pessoas.length === 1 ? 'pessoa' : 'pessoas'} no squad</span></span><span className="tag" style={{ fontSize: 14 }}>{ab === s.id ? 'FECHAR' : TEM_MEDALHAS ? 'DAR MEDALHAS' : 'VER A GALERA'}</span></button>
      {ab === s.id && <>{!s.pessoas.length && <p className="muted" style={{ margin: 0 }}>Ainda não tem ninguém no squad. Quem coloca as pessoas é a administração.</p>}
        {s.pessoas.map((p) => <div key={p.id} className="stack" style={{ gap: 8, borderTop: '1px solid rgba(201,184,240,.25)', paddingTop: 12 }}><span><b style={{ fontSize: 16 }}>{p.nome}</b> <span style={{ color: TEAMS[p.equipe]?.texto, fontSize: 14 }}>{TEAMS[p.equipe]?.name || 'Administração'}</span></span>{TEM_MEDALHAS && s.medalhas.map((m) => { const on = p.tem.includes(m.id); return <div key={m.id} className="row" style={{ gap: 10 }}><span style={{ opacity: on ? 1 : 0.35 }}><Medalha icone={m.icone} cor={m.cor} t={34} /></span><span style={{ flex: 1, fontSize: 14 }}>{m.nome}</span><button className={'chip' + (on ? '' : ' on')} onClick={() => da(m, p, !on)}>{on ? (tira === m.id + p.id ? 'Confirmar' : 'Tirar') : 'Dar'}</button></div>; })}</div>)}</>}</div>)}</section>;
}
