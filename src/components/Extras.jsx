import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
import { useConfig, fmt, sinal } from '../lib/pontos.js';
import { EXTRAS, PENAS, ITENS, AGRESSAO, ehPena } from '../lib/extras.js';
const VERM = '#FF8A7A';
// Painel: só o admin geral lança. O banco também confere.
export default function Extras() {
  const { p: v } = useConfig(); const [pena, setPena] = useState(false); const [team, setTeam] = useState(''); const [item, setItem] = useState(''); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const [list, setList] = useState([]); const [del, setDel] = useState(null);
  const load = () => supabase.from('points').select('id,team_id,amount,reason,created_at').eq('ref_id', 'extra').order('id', { ascending: false }).limit(60).then(({ data }) => setList(data || []));
  useEffect(() => { load(); }, []);
  const muda = (f) => { setOk(false); setMsg(''); f(); };
  const lanca = async () => { if (!ok) { setOk(true); return; } setBusy(true); const { error } = await supabase.rpc('lancar_extra', { p_team: team, p_chave: item }); setBusy(false); setOk(false); if (error) { setMsg('Não deu pra lançar. Confere a lista antes de tentar de novo.'); load(); return; } setMsg(`Lançado pra ${TEAMS[team].name}! O placar já mudou.`); setTeam(''); setItem(''); load(); };
  const apaga = async (id) => { if (del !== id) { setDel(id); return; } const { error } = await supabase.rpc('apagar_extra', { p_id: id }); setDel(null); setMsg(error ? 'Não deu pra apagar.' : 'Lançamento apagado e placar corrigido.'); load(); };
  const cor = pena ? VERM : '#F5F04E'; const val = item ? `${pena ? '−' : '+'}${fmt(v[item])}` : '';
  return <div className="stack">
    <div className="card" style={{ padding: 4, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>{[[false, 'Pontos extras', '#F5F04E'], [true, 'Penalidades', VERM]].map(([k, l, c]) => <button key={l} aria-pressed={pena === k} onClick={() => muda(() => { setPena(k); setItem(''); })} style={{ height: 46, border: 0, borderRadius: 12, fontWeight: 800, fontSize: 15, background: pena === k ? c : 'transparent', color: pena === k ? '#1A0B2E' : '#D9D3BE' }}>{l}</button>)}</div>
    <b>Qual equipe?</b>
    <div className="grid2">{Object.values(TEAMS).map((t) => <button key={t.id} aria-pressed={team === t.id} onClick={() => muda(() => setTeam(t.id))} className="card row" style={{ color: team === t.id ? '#1A0B2E' : '#F4EEDC', background: team === t.id ? cor : undefined, borderColor: team === t.id ? cor : t.color, borderWidth: 2, padding: '10px 12px', gap: 10 }}><img src={t.img} alt="" style={{ height: 40, width: 40, objectFit: 'contain' }} /><b>{t.name}</b></button>)}</div>
    <b>{pena ? 'O que aconteceu?' : 'Por qual motivo?'}</b>
    {(pena ? PENAS : EXTRAS).map(([k, i, n]) => { const on = item === k; return <button key={k} aria-pressed={on} onClick={() => muda(() => setItem(k))} className="card row" style={{ color: '#F4EEDC', textAlign: 'left', gap: 12, padding: '12px 14px', borderColor: on ? cor : undefined, borderWidth: on ? 2 : 1 }}><span style={{ fontSize: 22 }} aria-hidden="true">{i}</span><b style={{ flex: 1, fontSize: 15 }}>{n}</b><b style={{ fontFamily: 'Unbounded', color: cor }}>{pena ? '−' : '+'}{fmt(v[k])}</b></button>; })}
    {pena && <p className="muted" style={{ margin: 0 }}>{AGRESSAO} Não tem pontos: a decisão é da direção.</p>}
    <button className="btn" disabled={!team || !item || busy} onClick={lanca} style={pena ? { background: VERM } : undefined}>{busy ? 'LANÇANDO...' : ok ? `CONFIRMAR ${val} PRA ${TEAMS[team].name.toUpperCase()}` : pena ? 'APLICAR PENALIDADE' : 'LANÇAR PONTOS EXTRAS'}</button>
    {msg && <p className="muted" role="status" style={{ margin: 0 }}>{msg}</p>}
    {list.length > 0 && <b style={{ marginTop: 8 }}>Últimos lançamentos</b>}
    {list.map((x) => <div key={x.id} className="card row" style={{ gap: 10, padding: '10px 14px' }}><span style={{ flex: 1 }}><b style={{ color: TEAMS[x.team_id]?.texto }}>{TEAMS[x.team_id]?.name}</b> <b style={{ color: ehPena(x.reason) ? VERM : '#F5F04E' }}>{sinal(x.amount)}</b><br /><span className="muted" style={{ fontSize: 13 }}>{ITENS[x.reason]?.[1]}</span></span><button className="chip" onClick={() => apaga(x.id)}>{del === x.id ? 'Confirmar' : 'Apagar'}</button></div>)}
  </div>;
}
// Tabela pros jovens, na página do Acamp
export function TabelaExtras({ p }) {
  const T = ({ l, pena }) => <div className="card stack" style={{ gap: 12 }}>{l.map(([k, i, n]) => <div key={k} className="row" style={{ gap: 12 }}><span style={{ fontSize: 20 }} aria-hidden="true">{i}</span><span style={{ flex: 1, fontSize: 15 }}>{n}</span><b style={{ fontFamily: 'Unbounded', color: pena ? VERM : '#F5F04E' }}>{pena ? '−' : '+'}{fmt(p[k])}</b></div>)}{pena && <p style={{ margin: 0, fontSize: 15, color: VERM }}>{AGRESSAO}</p>}</div>;
  return <><h2 className="h2" style={{ marginTop: 10 }}>Pontos extras</h2><T l={EXTRAS} /><h2 className="h2" style={{ marginTop: 10 }}>Penalidades</h2><T l={PENAS} pena /></>;
}
