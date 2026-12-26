import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { ADM } from '../lib/data.js';
import MiniAvatar from './MiniAvatar.jsx';
export default function QuemFaz() {
  const [d, setD] = useState(null);
  useEffect(() => { supabase.rpc('quem_faz').then(({ data }) => setD(data)); }, []);
  if (!d) return null; const L = { textDecoration: 'none', color: '#fff' };
  return <div className="stack" style={{ marginTop: 24 }}><h2 className="h2" style={{ fontSize: 22 }}>Quem faz a Jump</h2>
    {d.adm.map((p) => <Link key={p.id} to={`/perfil/${p.id}`} className="card row" style={{ ...L, gap: 14 }}><MiniAvatar avatar={p.avatar} T={ADM} nome={p.nome} t={68} /><span style={{ flex: 1 }}><b style={{ fontSize: 16 }}>{p.nome}</b><br /><span style={{ fontSize: 14, color: '#F5F04E' }}>{p.cargo || 'Administração'}</span></span><b>›</b></Link>)}
    {d.squads.length > 0 && <h2 className="h2" style={{ marginTop: 10 }}>Nossos squads</h2>}
    {d.squads.map((s) => <div key={s.id} className="card stack" style={{ gap: 8 }}><div className="row"><span style={{ fontSize: 28 }} aria-hidden="true">{s.icone}</span><span><b style={{ fontSize: 17 }}>{s.nome}</b><br /><span className="muted" style={{ fontSize: 14 }}>{s.pessoas} {s.pessoas === 1 ? 'pessoa servindo' : 'pessoas servindo'}</span></span></div>{s.lideres.map((p) => <Link key={p.id} to={`/perfil/${p.id}`} style={{ ...L, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(201,184,240,.25)', fontSize: 15 }}><span>Líder: <b>{p.nome}</b></span><b>›</b></Link>)}</div>)}</div>;
}
