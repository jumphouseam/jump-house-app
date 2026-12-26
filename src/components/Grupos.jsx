import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
const RE = /https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9?=&_/-]{10,120}/;
export default function Grupos() {
  const [v, setV] = useState({}); const [msg, setMsg] = useState({});
  useEffect(() => { supabase.from('team_links').select('*').then(({ data }) => setV(Object.fromEntries((data || []).map((x) => [x.team_id, x.url])))); }, []);
  const salva = async (t) => { const u = (v[t] || '').match(RE)?.[0]; const { error } = u ? await supabase.from('team_links').upsert({ team_id: t, url: u }, { onConflict: 'team_id' }) : { error: true }; if (u) setV({ ...v, [t]: u }); setMsg({ [t]: error ? 'Não deu pra salvar. Confere o link.' : 'Salvo! Já aparece pra equipe.' }); };
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>Cola o link de convite do grupo de cada equipe. O botão aparece na tela inicial, e só quem é da equipe vê.</p>
    <div className="card"><b>Como pegar o link</b><p style={{ margin: '4px 0 0', fontSize: 15, lineHeight: 1.6 }}>No WhatsApp, abre o grupo, toca no nome dele, depois em <b>Convidar via link</b> e em <b>Copiar link</b>. Só quem é admin do grupo consegue.</p></div>
    {Object.values(TEAMS).map((t) => <div key={t.id} className="card stack" style={{ borderColor: t.color }}><label className="row" htmlFor={'g' + t.id}><img src={t.img} alt="" style={{ height: 40, width: 40, objectFit: 'contain' }} /><b style={{ color: t.texto }}>{t.name}</b></label><input id={'g' + t.id} className="field" inputMode="url" placeholder="https://chat.whatsapp.com/..." value={v[t.id] || ''} onChange={(e) => { setMsg({}); setV({ ...v, [t.id]: e.target.value }); }} /><button className="btn" style={{ height: 46 }} disabled={!RE.test(v[t.id] || '')} onClick={() => salva(t.id)}>SALVAR</button>{msg[t.id] && <p className="muted" style={{ margin: 0 }}>{msg[t.id]}</p>}</div>)}</div>;
}
export function GrupoDaEquipe({ team }) {
  const [u, setU] = useState(null); const T = TEAMS[team];
  useEffect(() => { supabase.from('team_links').select('*').eq('team_id', team).maybeSingle().then(({ data }) => setU(data?.url || null)); }, [team]);
  if (!u || !RE.test(u)) return null;
  return <a href={u} target="_blank" rel="noreferrer" className="row" style={{ marginTop: 12, minHeight: 60, padding: '10px 16px', borderRadius: 20, gap: 12, textDecoration: 'none', color: '#fff', background: '#0F6B3A', border: '1px solid #25D366' }}><span style={{ fontSize: 26 }} aria-hidden="true">💬</span><span style={{ flex: 1 }}><b>Grupo da equipe {T.name}</b><br /><span style={{ fontSize: 13 }}>Entra no WhatsApp da galera</span></span><b>ENTRAR ›</b></a>;
}
