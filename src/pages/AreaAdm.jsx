import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { ADM } from '../lib/data.js';
import { useConfig, fmt, hora } from '../lib/pontos.js';
import { useOcupado } from '../lib/atualiza.js';
import Nav from '../components/Nav.jsx';
import Camera from '../components/Camera.jsx';
import Confetti from '../components/Confetti.jsx';
import MiniAvatar from '../components/MiniAvatar.jsx';
import PedirLocal, { pegarLocal } from '../components/PedirLocal.jsx';
// Área dos ADMs: eles pontuam só entre si. Nada daqui soma no placar das equipes.
// Diminui a foto do grupo sem cortar ninguém
const encolher = (arq, lado) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => { const k = Math.min(1, lado / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); c.toBlob((b) => (b ? ok(b) : erro(new Error('foto'))), 'image/jpeg', 0.82); }; i.onerror = () => erro(new Error('foto')); i.src = URL.createObjectURL(arq); });
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CULTO = { jump: 'Jump House', domingo: 'culto de domingo', evento: 'culto especial' };
const MOT = { jump: 'Presença na Jump House', domingo: 'Presença no culto de domingo', evento: 'Presença em culto especial', devocional: 'Devocionais', celula: 'Células feitas' };
const SUG = [['🎥', 'Mídia'], ['🎤', 'Louvor'], ['💃', 'Dança'], ['👋', 'Recepção'], ['🙏', 'Intercessão'], ['🎭', 'Teatro'], ['💡', 'Som e luz'], ['🧹', 'Organização'], ['🍔', 'Cantina']];
const pts = (n) => `${fmt(n)} ${Number(n) === 1 ? 'ponto' : 'pontos'}`;
const hm = (t) => (t || '').slice(0, 5).replace(':', 'h').replace('h00', 'h');
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
export function usePainelAdm() {
  const [d, setD] = useState(null); const [erro, setErro] = useState(false);
  const load = () => supabase.rpc('adm_painel').then(({ data, error }) => { setErro(Boolean(error)); if (data) setD(data); });
  useEffect(() => { load(); const v = () => { if (!document.hidden) load(); }; const t = setInterval(v, 60000); document.addEventListener('visibilitychange', v); return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); }; }, []);
  return [d, load, erro];
}
const Valor = ({ n }) => <span style={{ flexShrink: 0, padding: '6px 12px', borderRadius: 999, background: '#F5F04E', color: '#1A0B2E', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 16 }}>+{fmt(n)}</span>;
// Chamada no topo do painel
export function ChamadaAreaAdm() {
  const { profile } = useAuth(); const [d] = usePainelAdm(); if (!d) return null;
  const i = d.ranking.findIndex((x) => x.id === profile.id); const antes = Date.now() < Date.parse(d.comeca);
  return <Link to="/minha-area" className="card row" style={{ textDecoration: 'none', color: '#FFFDF6', marginBottom: 18, borderColor: '#F5F04E', borderWidth: 2, gap: 14 }}><span style={{ fontSize: 34 }} aria-hidden="true">🏆</span><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontFamily: 'Unbounded', fontSize: 17, display: 'block' }}>Área dos ADMs</b><span className="muted">{antes ? 'Começa sábado, 2 de janeiro. Já dá pra cadastrar a célula.' : `Você está em ${i + 1}º, com ${pts(d.ranking[i]?.pontos)}.`}</span></span><b style={{ color: '#F5F04E', fontSize: 26 }} aria-hidden="true">›</b></Link>;
}
function MinhaCelula({ d, load, v, antes, uid }) {
  const c = d.celula; const r = c?.relato; const [f, setF] = useState(null); const [rel, setRel] = useState(null); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const arq = useRef(null);
  const abre = () => { setMsg(''); setF(c ? { nome: c.nome, dia: c.dia, hora: c.hora.slice(0, 5), bairro: c.bairro, pessoas: String(c.pessoas) } : { nome: '', dia: null, hora: '19:30', bairro: '', pessoas: '' }); };
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value }); const ok = f && f.nome.trim().length > 1 && f.bairro.trim().length > 1 && f.dia !== null && f.hora && f.pessoas !== '';
  const salva = async () => { setBusy(true); const { error } = await supabase.rpc('adm_salvar_celula', { p_nome: f.nome, p_dia: f.dia, p_hora: f.hora, p_bairro: f.bairro, p_pessoas: Number(f.pessoas) }); setBusy(false); if (error) { setMsg('Não deu pra salvar. Tenta de novo.'); return; } setF(null); setMsg('Célula salva!'); load(); };
  const pega = async (e) => { const x = e.target.files?.[0]; e.target.value = ''; if (!x) return; try { const b = await encolher(x, 1280); setRel((r) => r && { ...r, b, u: URL.createObjectURL(b) }); setMsg(''); } catch (er) { setMsg('Não deu pra abrir essa foto. Tenta com outra.'); } };
  const envia = async () => {
    setBusy(true); setMsg(''); const p = `${uid}/celula-${Date.now()}.jpg`; const s = await supabase.storage.from('selfies').upload(p, rel.b, { contentType: 'image/jpeg' });
    const { data, error } = s.error ? { error: s.error } : await supabase.rpc('adm_relatar_celula', { p_foto: p, p_presentes: Number(rel.p), p_visitantes: Number(rel.vi || 0) }); setBusy(false);
    if (error || !['enviado', 'ja_aprovado'].includes(data)) { setMsg('Não deu pra enviar. Confere a internet e tenta de novo.'); return; } setRel(null); setMsg('Enviado! Os pontos caem quando um administrador geral aprovar.'); load();
  };
  return <section className="card stack"><div className="row"><span style={{ flex: 1 }}><h2 className="h2">Minha célula</h2></span><Valor n={v.celula} /></div>
    {!c && !f && <><p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>Cadastre a sua célula. Toda semana que ela acontecer, você manda a foto e ganha {pts(v.celula)}.</p><button className="btn" onClick={abre}>CADASTRAR MINHA CÉLULA</button></>}
    {c && !f && <><div><b style={{ fontSize: 19 }}>{c.nome}</b><br /><span style={{ fontSize: 16 }}>{DIAS[c.dia]}, {hm(c.hora)} · {c.bairro}</span><br /><span className="muted">{c.pessoas} pessoas</span></div>
      {!rel && (r?.status === 'ok' ? <p style={{ margin: 0, fontSize: 16 }}>✅ <b>Célula desta semana aprovada.</b> {r.presentes} presentes, {r.visitantes} visitantes.</p> : r?.status === 'pendente' ? <p style={{ margin: 0, fontSize: 16 }}>⏳ <b>Enviada.</b> Falta um administrador geral aprovar.</p> : <>{r && <p style={{ margin: 0, fontSize: 16 }}>A última foto não foi aprovada. Pode mandar outra.</p>}<button className="btn" disabled={antes} onClick={() => { setMsg(''); setRel({ p: '', vi: '' }); }}>{antes ? 'COMEÇA SÁBADO' : 'FIZ A CÉLULA ESTA SEMANA'}</button></>)}
      {rel && <><input ref={arq} type="file" accept="image/*" hidden onChange={pega} />{rel.u && <img src={rel.u} alt="Foto da célula" style={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 16 }} />}<button className={'btn' + (rel.u ? ' ghost' : ' purple')} onClick={() => arq.current.click()}>{rel.u ? 'Trocar a foto' : 'FOTO DO GRUPO'}</button>
        <div className="grid2"><label className="lbl" style={{ margin: 0 }}>Quantos vieram?<input className="field" type="number" inputMode="numeric" min="1" max="500" value={rel.p} onChange={(e) => setRel({ ...rel, p: e.target.value })} /></label><label className="lbl" style={{ margin: 0 }}>Visitantes<input className="field" type="number" inputMode="numeric" min="0" max="500" placeholder="0" value={rel.vi} onChange={(e) => setRel({ ...rel, vi: e.target.value })} /></label></div>
        <button className="btn" disabled={busy || !rel.b || !(Number(rel.p) > 0)} onClick={envia}>{busy ? 'ENVIANDO...' : 'ENVIAR'}</button><button className="btn ghost" disabled={busy} onClick={() => setRel(null)}>Cancelar</button></>}
      {!rel && <button className="btn ghost" onClick={abre}>Mudar os dados da célula</button>}</>}
    {f && <div><label className="lbl" style={{ marginTop: 0 }}>Nome da célula<input className="field" maxLength={60} value={f.nome} onChange={up('nome')} /></label>
      <span className="lbl">Dia da semana</span><div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{DIAS.map((n, i) => <button key={n} aria-pressed={f.dia === i} className={'chip' + (f.dia === i ? ' on' : '')} onClick={() => setF({ ...f, dia: i })}>{n}</button>)}</div>
      <div className="grid2"><label className="lbl">Horário<input className="field" type="time" value={f.hora} onChange={up('hora')} /></label><label className="lbl">Quantas pessoas?<input className="field" type="number" inputMode="numeric" min="0" max="500" value={f.pessoas} onChange={up('pessoas')} /></label></div>
      <label className="lbl">Bairro<input className="field" maxLength={80} value={f.bairro} onChange={up('bairro')} /></label>
      <div className="stack" style={{ marginTop: 16 }}><button className="btn" disabled={!ok || busy} onClick={salva}>{busy ? 'SALVANDO...' : 'SALVAR CÉLULA'}</button><button className="btn ghost" onClick={() => setF(null)}>Cancelar</button></div></div>}
    {msg && <p role="status" style={{ margin: 0, fontSize: 16 }}>{msg}</p>}</section>;
}
function Squads({ d, load, geral }) {
  const [ab, setAb] = useState(null); const [conf, setConf] = useState(null); const [msg, setMsg] = useState(''); const [nome, setNome] = useState(''); const [cria, setCria] = useState(false);
  const faz = async (pr, ok) => { const { error } = await pr; setMsg(error ? 'Não deu pra salvar. Tenta de novo.' : ok); setConf(null); load(); return !error; };
  const novo = async (i, n) => { if (await faz(supabase.from('squads').insert({ nome: n.trim(), icone: i }), `Squad ${n.trim()} criado. Agora escolhe quem lidera.`)) { setNome(''); setCria(false); } };
  const falta = SUG.filter(([, n]) => !d.squads.some((s) => s.nome.toLowerCase() === n.toLowerCase()));
  return <section className="card stack"><h2 className="h2">Líderes de squad</h2>
    {!d.squads.length && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>{geral ? 'Cria os squads e escolhe quem lidera cada um.' : 'Os squads ainda não foram cadastrados.'}</p>}
    {d.squads.map((s) => <div key={s.id} style={{ borderTop: '1px solid rgba(200,170,255,.22)', paddingTop: 12 }}><div className="row" style={{ gap: 12 }}><span style={{ fontSize: 28 }} aria-hidden="true">{s.icone}</span><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 17 }}>{s.nome}</b><br /><span className="muted">{s.lideres.length ? s.lideres.map((l) => l.nome).join(', ') : 'Sem líder ainda'}</span></span>{geral && <button className="chip" aria-expanded={ab === s.id} onClick={() => { setConf(null); setMsg(''); setAb(ab === s.id ? null : s.id); }}>{ab === s.id ? 'Fechar' : 'Escolher'}</button>}</div>
      {ab === s.id && <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>{d.ranking.map((p) => { const on = s.lideres.some((l) => l.id === p.id); return <button key={p.id} aria-pressed={on} className={'chip' + (on ? ' on' : '')} onClick={() => faz(supabase.rpc('adm_lider_squad', { p_squad: s.id, p_user: p.id, p_on: !on }), on ? `${p.nome} não lidera mais ${s.nome}.` : `${p.nome} agora lidera ${s.nome}.`)}>{on ? '✓ ' : ''}{p.nome}</button>; })}
        <button className="chip" style={{ color: '#FFB4B4' }} onClick={() => (conf === s.id ? faz(supabase.from('squads').delete().eq('id', s.id), 'Squad apagado.') : setConf(s.id))}>{conf === s.id ? 'Toque de novo pra apagar' : 'Apagar squad'}</button></div>}</div>)}
    {geral && (cria || !d.squads.length ? <><div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{falta.map(([i, n]) => <button key={n} className="chip" onClick={() => novo(i, n)}>{i} {n}</button>)}</div><div className="row"><input className="field" aria-label="Outro squad" placeholder="Outro nome" maxLength={40} value={nome} onChange={(e) => setNome(e.target.value)} /><button className="chip on" disabled={nome.trim().length < 2} onClick={() => novo('⭐', nome)}>Criar</button></div></> : <button className="btn ghost" onClick={() => setCria(true)}>Criar outro squad</button>)}
    {msg && <p role="status" style={{ margin: 0, fontSize: 16 }}>{msg}</p>}</section>;
}
function Aprovar({ d, load, uid }) {
  const [fotos, setFotos] = useState({}); const [busy, setBusy] = useState(null); const [msg, setMsg] = useState(''); const [f, setF] = useState(null); const l = d.esperando || []; const ch = l.map((x) => x.foto).join();
  useEffect(() => { if (ch) supabase.storage.from('selfies').createSignedUrls(ch.split(','), 3600).then(({ data }) => setFotos(Object.fromEntries((data || []).map((x) => [x.path, x.signedUrl])))); }, [ch]);
  const decide = async (x, ok) => { setBusy(x.id); const { data, error } = await supabase.rpc('adm_decidir_celula', { p_id: x.id, p_ok: ok }); setBusy(null); setMsg(error ? 'Não deu pra salvar. Tenta de novo.' : data === 'propria' ? 'A sua célula precisa ser aprovada pelo outro administrador geral.' : ok ? 'Aprovada! Os pontos já caíram.' : 'Recusada. A pessoa pode mandar outra foto.'); load(); };
  const lanca = async () => { setBusy('l'); const { data, error } = await supabase.rpc('adm_lancar', { p_user: f.u, p_kind: f.k, p_dia: f.d }); setBusy(null); setMsg(error ? 'Não deu pra lançar.' : { ok: 'Presença lançada!', ja_tem: 'Essa pessoa já tem a presença desse dia.', dia_errado: f.k === 'jump' ? 'O dia precisa ser um sábado que já chegou.' : 'O dia precisa ser um domingo que já chegou.' }[data]); if (data === 'ok') { setF(null); load(); } };
  return <section className="card stack" style={{ borderColor: '#F5F04E' }}><h2 className="h2">Só administrador geral</h2>
    <b style={{ fontSize: 17 }}>Células pra aprovar</b>{!l.length && <p className="muted" style={{ margin: 0 }}>Nenhuma esperando.</p>}
    {l.map((x) => <div key={x.id} className="stack" style={{ gap: 8, borderTop: '1px solid rgba(200,170,255,.22)', paddingTop: 12 }}>{fotos[x.foto] && <img src={fotos[x.foto]} alt={`Foto da célula ${x.nome}`} style={{ width: '100%', borderRadius: 16 }} />}<span><b style={{ fontSize: 17 }}>{x.nome}</b><br />{x.lider}<br /><span className="muted">{x.presentes} presentes · {x.visitantes} visitantes</span></span>{x.minha ? <p className="muted" style={{ margin: 0 }}>Essa é a sua. Quem aprova é o outro administrador geral.</p> : <div className="grid2"><button className="btn" disabled={busy === x.id} onClick={() => decide(x, true)}>APROVAR</button><button className="btn ghost" disabled={busy === x.id} onClick={() => decide(x, false)}>Recusar</button></div>}</div>)}
    <b style={{ fontSize: 17, borderTop: '1px solid rgba(200,170,255,.22)', paddingTop: 12 }}>O celular de alguém não deixou?</b>
    {!f ? <button className="btn ghost" onClick={() => { setMsg(''); setF({ u: '', k: 'jump', d: hoje() }); }}>Lançar presença</button> : <><label className="lbl" style={{ margin: 0 }}>Quem?<select className="field" value={f.u} onChange={(e) => setF({ ...f, u: e.target.value })}><option value="">Escolhe a pessoa</option>{d.ranking.filter((p) => p.id !== uid).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></label>
      <div className="row" style={{ gap: 6 }}>{[['jump', 'Sábado'], ['domingo', 'Domingo']].map(([k, n]) => <button key={k} aria-pressed={f.k === k} className={'chip' + (f.k === k ? ' on' : '')} onClick={() => setF({ ...f, k })}>{n}</button>)}</div>
      <label className="lbl" style={{ margin: 0 }}>Dia<input className="field" type="date" max={hoje()} value={f.d} onChange={(e) => setF({ ...f, d: e.target.value })} /></label><button className="btn" disabled={!f.u || !f.d || busy === 'l'} onClick={lanca}>{busy === 'l' ? 'LANÇANDO...' : 'LANÇAR PRESENÇA'}</button><button className="btn ghost" onClick={() => setF(null)}>Cancelar</button></>}
    {msg && <p role="status" style={{ margin: 0, fontSize: 16 }}>{msg}</p>}</section>;
}
export default function AreaAdm() {
  useOcupado(); const { user, profile } = useAuth(); const { s, p: v } = useConfig(); const [d, load, erro] = usePainelAdm(); const geral = profile.role === 'admin';
  const [ck, setCk] = useState(null); const [local, setLocal] = useState(null); const [festa, setFesta] = useState(0); const [msg, setMsg] = useState(''); const [todos, setTodos] = useState(false);
  if (!d) return <div className="screen"><h1 className="h1" style={{ fontSize: 26 }}>Área dos ADMs</h1>{erro ? <div className="stack" style={{ marginTop: 16 }}><p style={{ margin: 0 }}>Não deu pra carregar agora.</p><button className="btn" onClick={load}>TENTAR DE NOVO</button></div> : <p className="muted">Carregando...</p>}<Nav /></div>;
  const antes = Date.now() < Date.parse(d.comeca); const i = d.ranking.findIndex((x) => x.id === user.id); const eu = d.ranking[i]; const ab = d.aberto; const feito = ab && d.feitos.includes(ab); const val = { jump: v.presenca_jump, domingo: v.presenca_domingo, evento: v.presenca_evento };
  const falha = (b) => (motivo) => { setCk(null); setLocal((x) => ({ motivo, b, vezes: (x?.vezes || 0) + 1 })); };
  const checkin = (b) => { setCk('loc'); pegarLocal(async (pos) => {
    setCk('send'); const f = `${user.id}/checkin-${Date.now()}.jpg`; const up = await supabase.storage.from('selfies').upload(f, b, { contentType: 'image/jpeg' });
    const { data, error } = await supabase.rpc('adm_checkin', { p_lat: pos.coords.latitude, p_lng: pos.coords.longitude, p_selfie: up.error ? null : f }); setCk(null);
    if (error || data === 'sem_selfie') { falha(b)('erro'); return; } if (data === 'fora_do_local') { falha(b)('longe'); return; } setLocal(null);
    if (data === 'ok') setFesta(Number(val[ab])); else setMsg({ ja_fez_hoje: 'Você já fez o check-in de hoje.', fora_do_horario: 'O check-in já fechou.', ainda_nao: 'Começa sábado, 2 de janeiro.' }[data] || 'Não deu certo. Tenta de novo.'); load();
  }, falha(b)); };
  const dv = d.devocional; const lista = todos ? d.ranking : d.ranking.slice(0, 10); const M = ['#F5F04E', '#C9CED6', '#D08A4E'];
  return <div className="screen">
    {msg && <div className="toast" role="status" onClick={() => setMsg('')}>{msg}</div>}
    {festa > 0 && <div className="overlay" onClick={() => setFesta(0)}><Confetti /><span className="tag">Check-in feito</span><h1 className="h1 pop" style={{ fontSize: 50 }}>UHUL!</h1><div className="pop" style={{ padding: '12px 22px', borderRadius: 20, background: '#F5F04E', color: '#1A0B2E', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 32 }}>+{fmt(festa)} PONTOS</div><button className="btn ghost" style={{ marginTop: 20 }}>Fechar</button></div>}
    {local && <PedirLocal motivo={local.motivo} vezes={local.vezes} busy={ck === 'loc' || ck === 'send'} onTentar={() => checkin(local.b)} onSair={() => setLocal(null)} />}
    {ck === 'cam' && <div className="overlay"><h2 className="h2">Selfie do check-in</h2><Camera onShot={checkin} label="FAZER CHECK-IN" /><button className="btn ghost" onClick={() => setCk(null)}>Cancelar</button></div>}
    <h1 className="h1" style={{ fontSize: 27 }}>Área dos ADMs</h1><p style={{ margin: '8px 0 14px', fontSize: 16, lineHeight: 1.5 }}>Aqui os pontos são só entre a administração. Eles não entram no placar das equipes.</p>
    <div className="stack" style={{ gap: 14 }}>
      {antes && <div style={{ borderRadius: 22, padding: 18, background: '#F5F04E', color: '#1A0B2E' }}><b style={{ fontFamily: 'Unbounded', fontSize: 19, lineHeight: 1.25, display: 'block' }}>Começa sábado, 2 de janeiro</b><span style={{ fontSize: 16, lineHeight: 1.45, fontWeight: 600 }}>Todo mundo sai do zero. Aproveite e já deixe a sua célula cadastrada.</span></div>}
      <section style={{ borderRadius: 26, border: '2px solid #F5F04E', background: ADM.grad, padding: 18, display: 'flex', alignItems: 'center', gap: 16 }}><MiniAvatar avatar={profile.avatar} T={ADM} nome={profile.full_name} t={84} /><span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 18, display: 'block', overflowWrap: 'anywhere' }}>{profile.full_name}</b><span style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 34, color: '#F5F04E', lineHeight: 1.2 }}>{fmt(eu?.pontos)}</span><span style={{ fontWeight: 700 }}> {Number(eu?.pontos) === 1 ? 'ponto' : 'pontos'}</span>{!antes && <span style={{ display: 'block', fontSize: 16 }}>{i + 1}º lugar</span>}</span></section>
      <section className="card stack"><div className="row"><h2 className="h2" style={{ flex: 1 }}>Check-in</h2>{ab && <Valor n={val[ab]} />}</div>
        {feito ? <p style={{ margin: 0, fontSize: 16 }}>✅ <b>Feito!</b> A sua presença de hoje já está contada.</p> : ab && !antes ? <><p style={{ margin: 0, fontSize: 16 }}>Está aberto agora: <b>{CULTO[ab]}</b>.</p><button className="btn pulse" disabled={Boolean(ck)} onClick={() => setCk('cam')}>{ck ? 'ENVIANDO...' : 'FAZER CHECK-IN'}</button></> : <div style={{ fontSize: 16, lineHeight: 1.7 }}><b>Sábado:</b> das {hm(s?.checkin_start || '19:15')} às {hm(s?.checkin_end || '20:30')} · <b style={{ color: '#F5F04E' }}>+{fmt(v.presenca_jump)}</b><br /><b>Domingo:</b> das {hm(s?.domingo_inicio || '17:00')} às {hm(s?.domingo_fim || '19:00')} · <b style={{ color: '#F5F04E' }}>+{fmt(v.presenca_domingo)}</b><br /><span className="muted">Com selfie e no MIR, igual aos jovens.</span></div>}</section>
      <section className="card stack"><div className="row"><h2 className="h2" style={{ flex: 1 }}>Devocional</h2><Valor n={v.devocional} /></div>
        {!dv ? <p className="muted" style={{ margin: 0 }}>O de hoje ainda não foi publicado.</p> : <><b style={{ fontSize: 17 }}>{dv.titulo}</b>{dv.nota != null ? <><p style={{ margin: 0, fontSize: 16 }}>✅ Feito, com +{fmt(dv.nota)}.</p><Link to="/devocional" className="btn ghost">Ler de novo</Link></> : <Link to="/devocional" className="btn">{antes ? 'LER O DE HOJE' : 'FAZER O DEVOCIONAL'}</Link>}</>}</section>
      <MinhaCelula d={d} load={load} v={v} antes={antes} uid={user.id} />
      <section className="card stack"><h2 className="h2">Ranking dos ADMs</h2>{antes && <p className="muted" style={{ margin: 0 }}>Fica zerado até sábado.</p>}
        {lista.map((x, n) => <Link key={x.id} to={`/perfil/${x.id}`} className="row" style={{ textDecoration: 'none', color: '#FFFDF6', minHeight: 56, borderRadius: 16, padding: '4px 12px', background: x.id === user.id ? '#3A3416' : '#1E0E42', border: x.id === user.id ? '1px solid #F5F04E' : '1px solid rgba(200,170,255,.15)' }}><b style={{ width: 26, fontFamily: 'Unbounded', color: n < 3 && !antes ? M[n] : '#A9A38E' }}>{antes ? '·' : n + 1}</b><MiniAvatar avatar={x.avatar} T={ADM} t={42} /><b style={{ flex: 1, minWidth: 0, fontSize: 16, overflowWrap: 'anywhere', lineHeight: 1.2 }}>{x.nome}</b><b style={{ fontFamily: 'Unbounded', color: '#F5F04E' }}>{fmt(x.pontos)}</b></Link>)}
        {d.ranking.length > 10 && <button className="btn ghost" onClick={() => setTodos(!todos)}>{todos ? 'Mostrar menos' : `Ver todos (${d.ranking.length})`}</button>}
        {d.meus.length > 0 && <div style={{ borderTop: '1px solid rgba(200,170,255,.22)', paddingTop: 12 }}><b style={{ fontSize: 17 }}>De onde vêm os meus pontos</b>{d.meus.map((m) => <div key={m.motivo} className="row" style={{ marginTop: 8, fontSize: 16 }}><span style={{ flex: 1 }}>{MOT[m.motivo]} <span className="muted">({m.vezes}x)</span></span><b style={{ color: '#F5F04E' }}>+{fmt(m.total)}</b></div>)}</div>}</section>
      <Squads d={d} load={load} geral={geral} />
      {d.celulas.length > 0 && <section className="card stack"><h2 className="h2">Células dos ADMs</h2>{d.celulas.map((c) => <div key={c.id} style={{ borderTop: '1px solid rgba(200,170,255,.22)', paddingTop: 10 }}><b style={{ fontSize: 17 }}>{c.nome}</b><br />{c.lider}<br /><span className="muted">{DIAS[c.dia]}, {hm(c.hora)} · {c.bairro}</span></div>)}</section>}
      {geral && <Aprovar d={d} load={load} uid={user.id} />}
    </div><Nav /></div>;
}
