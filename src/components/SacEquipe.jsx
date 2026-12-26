import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Conversa, { quando } from './Conversa.jsx';

export function useSac() {
  const [v, setV] = useState({ sou: false, n: 0 });
  useEffect(() => { let on = true; const f = async () => { const { data } = await supabase.rpc('eh_sac'); if (data !== true) { if (on) setV({ sou: false, n: 0 }); return; } const r = await supabase.rpc('sac_lista'); if (on) setV({ sou: true, n: (r.data || []).filter((x) => x.espera).length }); }; f(); const t = setInterval(() => document.visibilityState === 'visible' && f(), 30000); return () => { on = false; clearInterval(t); }; }, []);
  return v;
}
export default function SacEquipe() {
  const [list, setList] = useState(null); const [c, setC] = useState(null); const [msgs, setMsgs] = useState([]); const [txt, setTxt] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const load = () => supabase.rpc('sac_lista').then(({ data, error }) => { if (error) setMsg('Não deu pra carregar agora.'); setList(data || []); });
  const abre = async (id) => { const { data, error } = await supabase.rpc('sac_conversa', { p_id: id }); if (error) return; if (!data) { setMsg('A pessoa apagou essa conversa.'); setC(null); load(); return; } setMsgs(data); };
  useEffect(() => { const f = () => (c ? abre(c.id) : load()); f(); const t = setInterval(() => document.visibilityState === 'visible' && f(), 20000); return () => clearInterval(t); }, [c?.id]);
  const responde = async () => { setBusy(true); setMsg(''); const { error } = await supabase.rpc('sac_responder', { p_id: c.id, p_texto: txt }); setBusy(false); if (error) { setMsg('A resposta não foi enviada. Tenta de novo.'); return; } setTxt(''); abre(c.id); };
  const encerra = async () => { const { error } = await supabase.rpc('sac_encerrar', { p_id: c.id }); if (error) setMsg('Não deu pra encerrar.'); else setC(null); };
  if (c) return <div className="stack"><button className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => { setMsg(''); setTxt(''); setC(null); }}>‹ Todas as conversas</button><b>Conversa {c.num}</b><Conversa msgs={msgs} eu="equipe" outro="Anônimo" />
    <label className="lbl" htmlFor="sr" style={{ margin: 0 }}>Sua resposta</label><textarea id="sr" className="field" style={{ height: 130, paddingTop: 12, lineHeight: 1.5 }} maxLength={3000} value={txt} onChange={(e) => setTxt(e.target.value)} /><button className="btn" disabled={!txt.trim() || busy} onClick={responde}>{busy ? 'ENVIANDO...' : 'RESPONDER'}</button><button className="btn ghost" onClick={encerra}>Encerrar atendimento</button>{msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}</div>;
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>🔒 Só quem é da equipe do SAC vê esta aba. As mensagens são anônimas: o app não guarda quem escreveu.</p>
    <div className="card" style={{ borderColor: '#FF8A7A', fontSize: 15, lineHeight: 1.5 }}><b>Se tiver risco de vida</b><br />Responde logo, passa o CVV (188) e o SAMU (192), ou a polícia (190) se alguém estiver machucando a pessoa, e pede pra pessoa dizer onde está. Pelo app não dá pra localizar.</div>
    {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}{list?.length === 0 && <p className="muted">Nenhuma mensagem ainda.</p>}
    {(list || []).map((x) => <button key={x.id} className="card" style={{ textAlign: 'left', color: '#fff', borderColor: x.espera ? '#F5F04E' : undefined, opacity: x.encerrada ? 0.75 : 1 }} onClick={() => { setMsg(''); setMsgs([]); setC(x); }}><span className="row" style={{ justifyContent: 'space-between' }}><b>Conversa {x.num}</b><b style={{ fontSize: 13, color: x.espera ? '#F5F04E' : '#C9B8F0' }}>{x.encerrada ? 'Encerrada' : x.espera ? 'Esperando resposta' : 'Respondida'}</b></span><span style={{ display: 'block', margin: '6px 0', fontSize: 15, lineHeight: 1.4, overflowWrap: 'anywhere' }}>{x.ultima}</span><span className="muted" style={{ fontSize: 13 }}>{quando(x.hora)}</span></button>)}</div>;
}
export function QuemResponde({ equipe }) {
  const [ids, setIds] = useState([]); const [msg, setMsg] = useState(''); const load = () => supabase.rpc('sac_quem').then(({ data }) => setIds(data || []));
  useEffect(() => { load(); }, []);
  const muda = async (id, on) => { const { error } = await supabase.rpc('sac_definir', { p_user: id, p_on: on }); setMsg(error ? 'Não deu pra mudar.' : ''); load(); };
  return <div className="card stack"><b>Quem recebe o SAC</b><span className="muted">Quem estiver marcado recebe, lê e responde as mensagens. O jovem não vê os nomes. O pastor responsável entra pelo link da administração, e aí é só marcar ele aqui.</span>
    {equipe.map((p) => <label key={p.id} className="row" style={{ minHeight: 40 }}><input type="checkbox" checked={ids.includes(p.id)} onChange={(e) => muda(p.id, e.target.checked)} style={{ width: 24, height: 24, accentColor: '#F5F04E' }} /><b>{p.full_name || 'Sem nome'}</b></label>)}{msg && <span role="status">{msg}</span>}</div>;
}
