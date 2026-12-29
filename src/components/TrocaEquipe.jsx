import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS } from '../lib/data.js';
import { useConfig } from '../lib/pontos.js';
import { CARGO_LIDER } from './SeloLider.jsx';
// Janela de transferências: chamada em tela cheia, pedido do jovem e aprovação no painel. O prazo fica em settings.troca_ate.
export const janelaAberta = (s) => Boolean(s?.troca_ate && Date.now() <= Date.parse(s.troca_ate));
const ate = (s) => new Date(s.troca_ate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'America/Manaus' });
const o = (id) => ['jacare', 'camaleao'].includes(id);
const RESP = { encerrado: 'A janela de transferências já fechou.', lider: 'Líder de equipe não troca pelo app. Fala com a liderança da rede.', mesma_equipe: 'Você já é dessa equipe.', ja_pediu: 'Você já fez o seu pedido.', sem_equipe: 'Só quem já tem equipe pode pedir a troca.' };
export function useTroca() {
  const { user } = useAuth(); const { s } = useConfig(); const [t, setT] = useState(undefined);
  const load = useCallback(() => supabase.from('pedidos_troca').select('id,para,status').eq('user_id', user.id).maybeSingle().then(({ data }) => setT(data || null)), [user.id]);
  useEffect(() => { load(); }, [load]); return { s, t, load };
}
export function TelaTroca({ s, t, load, onSair }) {
  const { profile, previa } = useAuth(); const [eq, setEq] = useState(null); const [m, setM] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const vai = async () => { if (previa) { setErr('Na prévia o pedido não é enviado.'); return; } setBusy(true); setErr(''); const { data, error } = await supabase.rpc('pedir_troca', { p_para: eq, p_motivo: m.trim() || null }); setBusy(false); if (error || data !== 'enviado') { setErr(RESP[data] || 'Não deu pra enviar. Confere a internet e tenta de novo.'); return; } load(); };
  const cancela = async () => { setBusy(true); await supabase.rpc('cancelar_troca'); setBusy(false); setEq(null); load(); };
  const T = TEAMS[profile.team_id]; const N = TEAMS[t?.para || eq];
  return <div className="overlay" role="dialog" aria-modal="true" aria-label="Trocar de equipe" style={{ justifyContent: 'flex-start', overflowY: 'auto', zIndex: 72, paddingTop: 'calc(env(safe-area-inset-top) + 28px)' }}><div className="stack" style={{ width: '100%', maxWidth: 380, flexShrink: 0, gap: 14 }}>
    <h2 className="h1" style={{ fontSize: 26, lineHeight: 1.15, margin: 0 }}>{t ? (t.status === 'pendente' ? 'Pedido enviado' : t.status === 'ok' ? 'Troca feita' : 'Troca não aprovada') : 'Trocar de equipe'}</h2>
    {t ? <><img src={N.img} alt="" style={{ height: 210, objectFit: 'contain' }} />
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{t.status === 'pendente' ? <>Você pediu pra ir pra equipe <b>{N.name}</b>. Até a liderança responder, você continua na equipe {T?.name}.</> : t.status === 'ok' ? <>Agora você é da equipe <b>{N.name}</b>, e seus pontos foram junto.</> : 'Você continua na sua equipe. Se quiser conversar, procura a liderança.'}</p>
      {t.status === 'pendente' && <button className="btn ghost" disabled={busy} onClick={cancela}>Desistir do pedido</button>}</>
      : <><p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>Hoje você é da equipe <b style={{ color: T?.texto }}>{T?.name}</b>. Pra qual você quer ir?</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>{Object.values(TEAMS).filter((x) => x.id !== profile.team_id).map((x) => <button key={x.id} aria-pressed={eq === x.id} onClick={() => setEq(x.id)} style={{ padding: '10px 4px', borderRadius: 18, border: `3px solid ${eq === x.id ? '#F5F04E' : 'transparent'}`, background: x.grad, color: '#fff', fontWeight: 800, fontSize: 14 }}><img src={x.img} alt="" style={{ height: 92, maxWidth: '100%', objectFit: 'contain', display: 'block', margin: '0 auto 6px' }} />{x.name}</button>)}</div>
        <label className="lbl" htmlFor="tm" style={{ margin: 0 }}>Por que você quer trocar? (opcional)</label><input id="tm" className="field" maxLength={200} value={m} onChange={(e) => setM(e.target.value)} />
        <p className="card" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>Dá pra trocar <b>uma vez só</b>, até {ate(s)}. A liderança aprova o pedido, e seus pontos vão junto.</p>
        <button className="btn" disabled={!eq || busy} onClick={vai}>{busy ? 'ENVIANDO...' : eq ? `PEDIR PRA IR ${o(eq) ? 'PRO' : 'PRA'} ${N.name.toUpperCase()}` : 'ESCOLHA A EQUIPE'}</button></>}
    {err && <p role="alert" style={{ margin: 0, fontWeight: 700, color: '#FFC2A8' }}>{err}</p>}
    <button className="btn ghost" onClick={onSair}>{t ? 'Voltar pro app' : 'Ficar na minha equipe'}</button></div></div>;
}
// Vem depois da chamada da virada, toda vez que o app abre, até a pessoa pedir a troca ou a janela fechar.
let vista = false;
export function ChamadaTroca() {
  const { profile } = useAuth(); const { s, t, load } = useTroca(); const [fora, setFora] = useState(vista); const [tela, setTela] = useState(false); const adm = !profile.team_id;
  const sai = () => { vista = true; setFora(true); };
  if (tela) return <TelaTroca s={s} t={t} load={load} onSair={() => { setTela(false); sai(); }} />;
  if (fora || t === undefined || t || !janelaAberta(s)) return null;
  return <div role="dialog" aria-modal="true" aria-label="Janela de transferências aberta" style={{ position: 'fixed', inset: 0, zIndex: 69, background: '#0E1206', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', paddingBottom: 'calc(14px + env(safe-area-inset-bottom))' }}>
    <button onClick={sai} aria-label="Fechar" style={{ position: 'absolute', top: 'calc(12px + env(safe-area-inset-top))', right: 14, width: 44, height: 44, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 22, lineHeight: 1, zIndex: 1 }}>✕</button>
    <img src="img/troca2.webp" alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(.45)' }} />
    <img src="img/troca2.webp" alt="Vai virar a casaca? Você tem até dia 31 de dezembro pra fazer isso. Janela de transferências aberta." style={{ '--w': 'min(100vw, calc((100dvh - 150px) / 1.22))', position: 'absolute', left: '50%', top: 'min(0px, calc((100dvh - 150px - var(--w) * 1.25) / 2 - var(--w) * .392))', transform: 'translateX(-50%)', width: 'var(--w)', minHeight: '100%', objectFit: 'cover', display: 'block' }} />
    <div className="stack" style={{ width: '100%', maxWidth: 440, padding: '0 18px', gap: 8, marginTop: 'auto', position: 'relative' }}>{adm ? <button className="btn" onClick={sai}>ENTRAR NO PAINEL</button> : <><button className="btn" style={{ background: '#C6F50B', color: '#141A02' }} onClick={() => setTela(true)}>QUERO TROCAR DE EQUIPE</button><button className="btn ghost" style={{ background: 'rgba(8,12,3,.78)' }} onClick={sai}>Fico {o(profile.team_id) ? 'no' : 'na'} {TEAMS[profile.team_id]?.name}</button></>}</div></div>;
}
// No perfil da própria pessoa, enquanto a janela estiver aberta ou se já tiver pedido
export function BotaoTroca({ cargo }) {
  const { s, t, load } = useTroca(); const [tela, setTela] = useState(false);
  if (t === undefined || cargo === CARGO_LIDER || (!t && !janelaAberta(s))) return null;
  return <><button className="btn ghost" style={{ marginTop: 10 }} onClick={() => setTela(true)}>{!t ? 'Trocar de equipe' : t.status === 'pendente' ? 'Ver meu pedido de troca' : 'Resultado da minha troca'}</button>{tela && <TelaTroca s={s} t={t} load={load} onSair={() => setTela(false)} />}</>;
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
    const [{ data }, { data: ps }] = await Promise.all([supabase.from('pedidos_troca').select('id,user_id,de,para,motivo,status,created_at').order('created_at'), supabase.from('profiles').select('id,full_name,team_id').not('team_id', 'is', null)]);
    const m = Object.fromEntries((ps || []).map((p) => [p.id, p])); const c = {}; (ps || []).forEach((p) => { c[p.team_id] = (c[p.team_id] || 0) + 1; }); setQ(c); setL((data || []).map((x) => ({ ...x, nome: m[x.user_id]?.full_name || 'Sem nome' })));
  }, []);
  useEffect(() => { load(); }, [load]);
  const decide = async (x, ok) => { setBusy(x.id); const { data, error } = await supabase.rpc('decidir_troca', { p_id: x.id, p_ok: ok }); setBusy(null); setMsg(error ? 'Não deu pra salvar. Tenta de novo.' : data === 'ja_decidido' ? 'Esse pedido já foi resolvido ou cancelado.' : ok ? `${x.nome} agora é da equipe ${TEAMS[x.para].name}.` : `Pedido de ${x.nome} recusado.`); load(); };
  const pend = (l || []).filter((x) => x.status === 'pendente'); const saldo = (k) => pend.filter((x) => x.para === k).length - pend.filter((x) => x.de === k).length;
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>{janelaAberta(s) ? `A janela fica aberta até ${ate(s)}.` : 'A janela está fechada.'} Ao aprovar, os pontos da pessoa vão junto.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6 }}>{Object.values(TEAMS).map((x) => <div key={x.id} className="card" style={{ padding: '10px 2px', textAlign: 'center' }}><b style={{ color: x.texto, fontSize: 13 }}>{x.name}</b><br /><b style={{ fontFamily: 'Unbounded', fontSize: 22 }}>{q[x.id] || 0}</b><br /><span style={{ fontSize: 13 }}>{saldo(x.id) ? `${saldo(x.id) > 0 ? '+' : ''}${saldo(x.id)} pedindo` : 'sem mudança'}</span></div>)}</div>
    {msg && <p role="status" className="card" style={{ margin: 0 }}>{msg}</p>}{l && !pend.length && <p className="muted">Nenhum pedido esperando.</p>}
    {pend.map((x) => <div key={x.id} className="card stack" style={{ gap: 10 }}><b style={{ fontSize: 18 }}>{x.nome}</b><span style={{ fontWeight: 800, fontSize: 16 }}><span style={{ color: TEAMS[x.de].texto }}>{TEAMS[x.de].name}</span> → <span style={{ color: TEAMS[x.para].texto }}>{TEAMS[x.para].name}</span></span>{x.motivo && <span style={{ fontSize: 15 }}>“{x.motivo}”</span>}<div className="row"><button className="btn" disabled={busy === x.id} onClick={() => decide(x, true)}>APROVAR</button><button className="btn ghost" disabled={busy === x.id} onClick={() => decide(x, false)}>Recusar</button></div></div>)}</div>;
}
