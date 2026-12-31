import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
// Painel: só administrador geral. Marca quem pagou o Acamp; até 03/01/2027 também lança os pontos.
const FIM = Date.parse('2027-01-03T23:59:59-04:00'); const V = { cota: 20, completa: 40 }; const N = { cota: 'Cota', completa: 'Completa' };
const sem = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export default function InscricoesAcamp() {
  const [ps, setPs] = useState([]); const [ins, setIns] = useState({}); const [q, setQ] = useState(''); const [promo, setPromo] = useState(Date.now() <= FIM); const [conf, setConf] = useState(null); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const [{ data: a }, { data: b }] = await Promise.all([supabase.from('profiles').select('id,full_name,team_id').eq('role', 'jovem').not('team_id', 'is', null).order('full_name'), supabase.from('inscricoes_acamp').select('user_id,tipo,pontos')]); setPs(a || []); setIns(Object.fromEntries((b || []).map((x) => [x.user_id, x]))); }, []);
  useEffect(() => { load(); }, [load]);
  const marca = async (p, tipo) => {
    const k = p.id + tipo; if (conf !== k) { setConf(k); setMsg(''); return; } setConf(null); setBusy(true);
    const { data, error } = await supabase.rpc('marcar_inscricao', { p_user: p.id, p_tipo: tipo, p_promo: promo }); setBusy(false);
    setMsg(error || !['ok', 'tirada'].includes(data) ? 'Não deu pra salvar. Tenta de novo.' : data === 'tirada' ? `Inscrição de ${p.full_name} retirada, com os pontos.` : `${p.full_name}: inscrição ${N[tipo].toLowerCase()} salva.`); if (!error) setQ(''); load();
  };
  const lista = q.trim().length > 1 ? ps.filter((p) => sem(p.full_name).includes(sem(q.trim()))).slice(0, 8) : ps.filter((p) => ins[p.id]);
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>Marca aqui quem pagou o Acamp. Quem está marcado não pode mais trocar de equipe.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6 }}>{Object.values(TEAMS).map((t) => { const l = ps.filter((p) => p.team_id === t.id && ins[p.id]); return <div key={t.id} className="card" style={{ padding: '10px 2px', textAlign: 'center' }}><b style={{ color: t.texto, fontSize: 13 }}>{t.name}</b><br /><b style={{ fontFamily: 'Unbounded', fontSize: 22 }}>{l.length}</b><br /><span style={{ fontSize: 13 }}>+{l.reduce((s, p) => s + Number(ins[p.id].pontos), 0)}</span></div>; })}</div>
    <label className="card row" style={{ gap: 12, minHeight: 52, cursor: 'pointer' }}><input type="checkbox" checked={promo} onChange={(e) => { setPromo(e.target.checked); setConf(null); }} style={{ width: 24, height: 24, flexShrink: 0 }} /><span><b>Pagou até 03/01</b><br /><span style={{ fontSize: 14 }}>{promo ? 'Vale os pontos: cota +20, completa +40.' : 'Só marca a inscrição, sem pontos novos.'}</span></span></label>
    <input className="field" aria-label="Procurar jovem" placeholder="Digite o nome do jovem" value={q} onChange={(e) => { setQ(e.target.value); setConf(null); setMsg(''); }} />
    {msg && <p role="status" className="card" style={{ margin: 0 }}>{msg}</p>}{!lista.length && <p className="muted" style={{ margin: 0 }}>{q.trim().length > 1 ? 'Ninguém com esse nome.' : 'Ninguém marcado ainda.'}</p>}
    {lista.map((p) => { const i = ins[p.id]; return <div key={p.id} className="card stack" style={{ gap: 10 }}><span><b style={{ fontSize: 17 }}>{p.full_name}</b><br /><b style={{ color: TEAMS[p.team_id]?.texto, fontSize: 14 }}>{TEAMS[p.team_id]?.name}</b>{i && <span style={{ fontSize: 14 }}> · {N[i.tipo]}{Number(i.pontos) > 0 ? `, +${Number(i.pontos)}` : ''}</span>}</span>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>{['cota', 'completa'].filter((k) => i?.tipo !== k && !(i?.tipo === 'completa' && k === 'cota')).map((k) => <button key={k} className={'chip' + (conf === p.id + k ? ' on' : '')} disabled={busy} style={{ minHeight: 44 }} onClick={() => marca(p, k)}>{conf === p.id + k ? `Confirmar ${N[k].toLowerCase()}` : i ? 'Completou o pagamento' : `${N[k]}${promo ? ` +${V[k]}` : ''}`}</button>)}
        {i && <button className={'chip' + (conf === p.id + null ? ' on' : '')} disabled={busy} style={{ minHeight: 44 }} onClick={() => marca(p, null)}>{conf === p.id + null ? 'Confirmar' : 'Tirar'}</button>}</div></div>; })}</div>;
}
