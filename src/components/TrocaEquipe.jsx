import { vistas } from '../lib/abertura.js';
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS } from '../lib/data.js';
import { useConfig } from '../lib/pontos.js';
// Janela de transferências: chamada em tela cheia, pedido do jovem e aprovação no painel. O prazo fica em settings.troca_ate.
export const janelaAberta = (s) => Boolean(s?.troca_ate && Date.now() <= Date.parse(s.troca_ate));
const ate = (s) => new Date(s.troca_ate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Manaus' });
const o = (id) => ['jacare', 'camaleao'].includes(id); // o Jacaré, a Onça
const sem = (x) => (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RESP = { encerrado: 'A janela de transferências já fechou.', so_lider: 'Só líder de equipe pode pedir.', inscrito: 'Essa pessoa já está inscrita no Acamp, então não pode mais trocar.', ja_pediu: 'Já existe um pedido pra essa pessoa.', ja_e_da_equipe: 'Essa pessoa já é da sua equipe.', nao_achei: 'Não achei essa pessoa.', lider: 'Líder de equipe não troca pelo app.' };
const ST = { pendente: 'esperando a liderança', ok: 'já é da sua equipe', recusado: 'não aprovado' };
// O líder pede pra trazer alguém de outra equipe pra dele. Quem já está inscrito no Acamp não troca.
function TelaTroca({ s, l, load, onSair }) {
  const { profile, previa } = useAuth(); const [p, setP] = useState(null); const [q, setQ] = useState(''); const [m, setM] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const vai = async () => { if (previa) return; setBusy(true); setMsg(''); const { data, error } = await supabase.rpc('pedir_pra_trazer', { p_user: p.id, p_motivo: m.trim() || null }); setBusy(false); if (error || data !== 'enviado') { setMsg(RESP[data] || 'Não deu pra enviar. Confere a internet e tenta de novo.'); load(); return; } setMsg(`Pedido enviado! Quando a liderança aprovar, ${p.nome.split(' ')[0]} entra na sua equipe.`); setP(null); setM(''); setQ(''); load(); };
  const cancela = async (x) => { setBusy(true); await supabase.rpc('cancelar_pedido_meu', { p_id: x.pedido }); setBusy(false); load(); };
  const T = TEAMS[profile.team_id]; const aberta = janelaAberta(s); const peds = l.filter((x) => x.meu); const achou = q.trim().length > 1 ? l.filter((x) => !x.meu && sem(x.nome).includes(sem(q.trim()))).slice(0, 8) : []; const D = p && TEAMS[p.equipe];
  const Bicho = ({ x }) => <span style={{ flex: 1, padding: '10px 4px', borderRadius: 18, background: x.grad, color: '#fff', fontWeight: 800, fontSize: 15 }}><img src={x.img} alt="" style={{ height: 104, maxWidth: '100%', objectFit: 'contain', display: 'block', margin: '0 auto 6px' }} />{x.name}</span>;
  return <div className="overlay" role="dialog" aria-modal="true" aria-label="Trazer alguém pra minha equipe" style={{ justifyContent: 'flex-start', overflowY: 'auto', zIndex: 72, paddingTop: 'calc(env(safe-area-inset-top) + 28px)' }}><div className="stack" style={{ width: '100%', maxWidth: 380, flexShrink: 0, gap: 14 }}>
    <h2 className="h1" style={{ fontSize: 26, lineHeight: 1.15, margin: 0 }}>Trazer pra equipe</h2>
    {msg && <p role="status" className="card" style={{ margin: 0, fontWeight: 700 }}>{msg}</p>}
    {!p ? <>{aberta ? <><p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>Quem vem de outra equipe pra <b style={{ color: T?.texto }}>{T?.name}</b>? Dá pra pedir até {ate(s)}.</p>
        <input className="field" aria-label="Nome do jovem" placeholder="Digite o nome" value={q} onChange={(e) => setQ(e.target.value)} />
        {q.trim().length > 1 && !achou.length && <p style={{ margin: 0 }}>Ninguém com esse nome nas outras equipes.</p>}
        {achou.map((x) => <button key={x.id} className="card" disabled={x.inscrito || Boolean(x.pedido)} onClick={() => { setP(x); setMsg(''); }} style={{ textAlign: 'left', color: '#FFFDF6', minHeight: 56, padding: '10px 16px' }}><b style={{ fontSize: 16 }}>{x.nome}</b><br /><span style={{ fontSize: 14, fontWeight: 700, color: TEAMS[x.equipe].texto }}>{TEAMS[x.equipe].name}</span>{(x.inscrito || x.pedido) && <span style={{ fontSize: 14, color: '#FFC2A8' }}> · {x.inscrito ? 'já está no Acamp, não pode trocar' : 'já tem um pedido'}</span>}</button>)}</> : <p style={{ margin: 0 }}>A janela de transferências fechou.</p>}
        {peds.length > 0 && <b style={{ marginTop: 6 }}>Seus pedidos</b>}
        {peds.map((x) => <div key={x.id} className="card row" style={{ gap: 10, textAlign: 'left' }}><span style={{ flex: 1 }}><b>{x.nome}</b><br /><span style={{ fontSize: 14 }}>{o(x.de) ? 'do' : 'da'} {TEAMS[x.de].name}: {ST[x.status]}</span></span>{x.status === 'pendente' && <button className="chip" disabled={busy} onClick={() => cancela(x)}>Cancelar</button>}</div>)}</>
      : <><p style={{ margin: 0, fontSize: 19, lineHeight: 1.4 }}><b>{p.nome}</b></p>
        <div className="row" style={{ gap: 10 }}><Bicho x={D} /><b aria-label="vem para" style={{ fontSize: 34, color: '#F5F04E' }}>→</b><Bicho x={T} /></div>
        <label className="lbl" htmlFor="tm" style={{ margin: 0 }}>Motivo (opcional)</label><input id="tm" className="field" maxLength={200} value={m} onChange={(e) => setM(e.target.value)} />
        <p className="card" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>Confirma com a pessoa antes de pedir. A liderança aprova, os pontos vêm junto e só dá pra trocar uma vez.</p>
        <button className="btn" disabled={busy} onClick={vai}>{busy ? 'ENVIANDO...' : `PEDIR PRA TRAZER ${o(p.equipe) ? 'DO' : 'DA'} ${D.name.toUpperCase()}`}</button></>}
    <button className="btn ghost" onClick={() => (p ? setP(null) : onSair())}>{p ? 'Escolher outra pessoa' : 'Voltar pro app'}</button></div></div>;
}
// Vem depois das outras chamadas, toda vez que o app abre, até a janela fechar.
export function ChamadaTroca() {
  const { s } = useConfig(); const [fora, setFora] = useState(Boolean(vistas.troca));
  const sai = () => { vistas.troca = true; setFora(true); };
  if (fora || !janelaAberta(s)) return null;
  return <div role="dialog" data-chamada="1" aria-modal="true" aria-label="Janela de transferências aberta" style={{ position: 'fixed', inset: 0, zIndex: 69, background: '#0E1206', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', paddingBottom: 'calc(14px + env(safe-area-inset-bottom))' }}>
    <button onClick={sai} aria-label="Fechar" style={{ position: 'absolute', top: 'calc(12px + env(safe-area-inset-top))', right: 14, width: 44, height: 44, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 22, lineHeight: 1, zIndex: 1 }}>✕</button>
    <img src="img/troca2.webp" alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(.45)' }} />
    <img src="img/troca2.webp" alt="Vai virar a casaca? Você tem até dia 31 de dezembro pra fazer isso. Janela de transferências aberta." style={{ '--w': 'min(100vw, calc((100dvh - 150px) / 1.22))', position: 'absolute', left: '50%', top: 'min(0px, calc((100dvh - 150px - var(--w) * 1.25) / 2 - var(--w) * .392))', transform: 'translateX(-50%)', width: 'var(--w)', minHeight: '100%', objectFit: 'cover', display: 'block' }} />
    <div className="stack" style={{ width: '100%', maxWidth: 440, padding: '0 18px', gap: 8, marginTop: 'auto', position: 'relative' }}><p style={{ margin: 0, textAlign: 'center', fontSize: 15, fontWeight: 700, lineHeight: 1.4, color: '#fff', textShadow: '0 1px 6px #000' }}>Quer trocar? Fala com o líder da equipe pra onde você quer ir.<br />Quem já está no Acamp não troca mais.</p><button className="btn" style={{ background: '#C6F50B', color: '#141A02' }} onClick={sai}>IR PARA O APP</button></div></div>;
}
// Botão pequeno no fim da primeira página, só pra líder de equipe
export function BotaoTroca() {
  const { s } = useConfig(); const [l, setL] = useState(null); const [tela, setTela] = useState(false);
  const load = useCallback(() => supabase.rpc('sou_lider_equipe').then(({ data }) => (data ? supabase.rpc('pessoas_pra_trazer').then((x) => setL(x.data || [])) : null)), []);
  useEffect(() => { load(); }, [load]);
  if (!l || (!janelaAberta(s) && !l.some((x) => x.meu))) return null;
  return <div style={{ textAlign: 'center', marginTop: 14 }}><button className="chip" style={{ minHeight: 44 }} onClick={() => setTela(true)}>Trazer alguém pra minha equipe</button>{tela && <TelaTroca s={s} l={l} load={load} onSair={() => setTela(false)} />}</div>;
}
// ---------- Painel ----------
export function useTrocas() {
  const [n, setN] = useState(0);
  useEffect(() => { const l = () => supabase.from('pedidos_troca').select('id').eq('status', 'pendente').then(({ data }) => setN((data || []).length)); l(); const t = setInterval(l, 30000); return () => clearInterval(t); }, []);
  return n;
}
export function PedidosTroca() {
  const [l, setL] = useState(null); const [q, setQ] = useState({}); const [busy, setBusy] = useState(null); const [msg, setMsg] = useState(''); const { s } = useConfig();
  const load = useCallback(async () => {
    const [{ data }, { data: ps }] = await Promise.all([supabase.from('pedidos_troca').select('id,user_id,de,para,motivo,status,created_at,pedido_por').order('created_at'), supabase.from('profiles').select('id,full_name,team_id').not('team_id', 'is', null)]);
    const m = Object.fromEntries((ps || []).map((p) => [p.id, p])); const c = {}; (ps || []).forEach((p) => { c[p.team_id] = (c[p.team_id] || 0) + 1; }); setQ(c); setL((data || []).map((x) => ({ ...x, nome: m[x.user_id]?.full_name || 'Sem nome', quem: m[x.pedido_por]?.full_name })));
  }, []);
  useEffect(() => { load(); }, [load]);
  const decide = async (x, ok) => { setBusy(x.id); const { data, error } = await supabase.rpc('decidir_troca', { p_id: x.id, p_ok: ok }); setBusy(null); setMsg(error ? 'Não deu pra salvar. Tenta de novo.' : data === 'ja_decidido' ? 'Esse pedido já foi resolvido ou cancelado.' : data === 'inscrito' ? `${x.nome} já está no Acamp e não pode trocar. Recusa o pedido.` : ok ? `${x.nome} agora é da equipe ${TEAMS[x.para].name}.` : `Pedido de ${x.nome} recusado.`); load(); };
  const pend = (l || []).filter((x) => x.status === 'pendente'); const saldo = (k) => pend.filter((x) => x.para === k).length - pend.filter((x) => x.de === k).length;
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>{janelaAberta(s) ? `A janela fica aberta até ${ate(s)}.` : 'A janela está fechada.'} Ao aprovar, os pontos da pessoa vão junto.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6 }}>{Object.values(TEAMS).map((x) => <div key={x.id} className="card" style={{ padding: '10px 2px', textAlign: 'center' }}><b style={{ color: x.texto, fontSize: 13 }}>{x.name}</b><br /><b style={{ fontFamily: 'Unbounded', fontSize: 22 }}>{q[x.id] || 0}</b><br /><span style={{ fontSize: 13 }}>{saldo(x.id) ? `${saldo(x.id) > 0 ? '+' : ''}${saldo(x.id)} pedindo` : 'sem mudança'}</span></div>)}</div>
    {msg && <p role="status" className="card" style={{ margin: 0 }}>{msg}</p>}{l && !pend.length && <p className="muted">Nenhum pedido esperando.</p>}
    {pend.map((x) => <div key={x.id} className="card stack" style={{ gap: 10 }}><b style={{ fontSize: 18 }}>{x.nome}</b><span style={{ fontWeight: 800, fontSize: 16 }}><span style={{ color: TEAMS[x.de].texto }}>{TEAMS[x.de].name}</span> → <span style={{ color: TEAMS[x.para].texto }}>{TEAMS[x.para].name}</span></span>{x.quem && <span className="muted" style={{ fontSize: 14 }}>Pedido por {x.quem}</span>}{x.motivo && <span style={{ fontSize: 15 }}>“{x.motivo}”</span>}<div className="row"><button className="btn" disabled={busy === x.id} onClick={() => decide(x, true)}>APROVAR</button><button className="btn ghost" disabled={busy === x.id} onClick={() => decide(x, false)}>Recusar</button></div></div>)}</div>;
}
