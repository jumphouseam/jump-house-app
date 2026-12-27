import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
import { hora } from '../lib/pontos.js';
import Camera from './Camera.jsx';
const hojeAM = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
const diaAM = () => new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Manaus' });
const RESP = { sem_equipe: 'Termina o cadastro e escolhe sua equipe primeiro.', sem_foto: 'A foto não subiu. Confere a internet e tenta de novo.', fora_do_horario: 'A ajuda só abre no dia do culto, do começo do check-in até 2 horas depois que ele fecha.', recusado: 'Seu pedido de hoje já foi avaliado e não foi aprovado. Fala com a liderança.' };
// Foto tirada pela câmera do próprio celular, pra quem não conseguiu abrir a do app
const reduz = (f) => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 1280 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob((b) => (b ? ok(b) : no()), 'image/jpeg', 0.8); }; i.onerror = no; i.src = u; });

export function useAjuda(uid, ativo) {
  const [a, setA] = useState(null);
  const load = useCallback(() => (ativo ? supabase.from('ajuda_checkin').select('id,status').eq('user_id', uid).eq('event_date', hojeAM()).maybeSingle().then(({ data }) => setA(data || null)) : Promise.resolve()), [uid, ativo]);
  useEffect(() => { load(); if (!ativo) return undefined; const t = setInterval(load, 20000); return () => clearInterval(t); }, [load, ativo]);
  return [a, load];
}
export const diaDeCulto = () => ['Sat', 'Sun'].includes(diaAM());
export function BotaoAjuda({ a, onAbrir }) {
  if (a?.status === 'pendente') return <div role="status" className="card" style={{ marginTop: 10, borderColor: '#F5F04E' }}><b style={{ fontSize: 16 }}>⏳ Pedido de ajuda enviado</b><br /><span style={{ fontSize: 15 }}>Um administrador vai olhar a sua foto. Quando ele aprovar, seu check-in aparece aqui.</span></div>;
  if (a?.status === 'recusado') return <div role="status" className="card" style={{ marginTop: 10 }}><b style={{ fontSize: 16 }}>Pedido de ajuda não aprovado</b><br /><span style={{ fontSize: 15 }}>Fala com a liderança da Jump House.</span></div>;
  return <button className="btn ghost" style={{ marginTop: 10, height: 'auto', minHeight: 54, padding: '10px 14px' }} onClick={onAbrir}>🆘 NÃO CONSEGUIU? PEDIR AJUDA</button>;
}
export default function AjudaCheckin({ uid, onFim, onSair }) {
  const [m, setM] = useState(''); const [foto, setFoto] = useState(null); const [url, setUrl] = useState(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { if (!foto) { setUrl(null); return undefined; } const u = URL.createObjectURL(foto); setUrl(u); return () => URL.revokeObjectURL(u); }, [foto]);
  const envia = async () => {
    setBusy(true); setErr('');
    const path = `${uid}/ajuda-${Date.now()}.jpg`; const up = await supabase.storage.from('selfies').upload(path, foto, { contentType: 'image/jpeg' });
    const { data, error } = up.error ? { data: 'sem_foto' } : await supabase.rpc('pedir_ajuda_checkin', { p_foto: path, p_motivo: m.trim() || null });
    setBusy(false);
    if (error) { setErr('Não deu pra enviar agora. Confere a internet e tenta de novo.'); return; }
    if (data === 'enviado' || data === 'ja_fez_hoje') { onFim(data); return; }
    setErr(RESP[data] || 'Não deu pra enviar agora.');
  };
  return <div className="overlay" role="dialog" aria-modal="true" aria-label="Pedir ajuda no check-in" style={{ justifyContent: 'flex-start', overflowY: 'auto', paddingTop: 'calc(env(safe-area-inset-top) + 40px)', zIndex: 45 }}><div className="stack" style={{ width: '100%', maxWidth: 340, flexShrink: 0, gap: 14 }}>
    <h2 className="h1" style={{ fontSize: 25, lineHeight: 1.15, margin: 0 }}>Ajuda no check-in</h2>
    <p style={{ fontSize: 17, lineHeight: 1.5, margin: 0 }}>Tira uma foto agora, com o seu rosto e a igreja aparecendo atrás. Um administrador vai olhar e aprovar.</p>
    {!foto ? <><Camera onShot={(b) => setFoto(b)} label="TIRAR FOTO" />
      <label className="btn ghost" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'auto', minHeight: 52, padding: '8px 14px' }}>A câmera não abriu? Usa a do celular<input type="file" accept="image/*" capture="user" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} onChange={(e) => { const f = e.target.files?.[0]; if (f) reduz(f).then(setFoto, () => setErr('Não deu pra abrir essa foto. Tenta de novo.')); }} /></label></>
      : <><img src={url} alt="Sua foto" style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 20, border: '3px solid #F5F04E' }} />
        <label className="lbl" htmlFor="am">O que aconteceu? (opcional)</label><input id="am" className="field" maxLength={200} value={m} onChange={(e) => setM(e.target.value)} placeholder="Ex.: a localização não funciona" />
        <button className="btn" disabled={busy} onClick={envia}>{busy ? 'ENVIANDO...' : 'ENVIAR PRA APROVAÇÃO'}</button><button className="btn ghost" disabled={busy} onClick={() => setFoto(null)}>Tirar outra</button></>}
    {err && <p role="alert" style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#FFC2A8' }}>{err}</p>}
    <button className="btn ghost" disabled={busy} onClick={onSair}>Voltar</button>
  </div></div>;
}

// ---------- Painel ----------
export function usePedidos() {
  const [n, setN] = useState(0);
  useEffect(() => { const l = () => supabase.from('ajuda_checkin').select('id').eq('status', 'pendente').then(({ data }) => setN((data || []).length)); l(); const t = setInterval(l, 15000); return () => clearInterval(t); }, []);
  return n;
}
export function PedidosAjuda() {
  const [list, setList] = useState(null); const [busy, setBusy] = useState(null); const [msg, setMsg] = useState(''); const [conf, setConf] = useState(null);
  const load = useCallback(async () => {
    const { data } = await supabase.from('ajuda_checkin').select('id,user_id,kind,event_date,foto,motivo,created_at').eq('status', 'pendente').order('created_at').limit(60);
    const ids = [...new Set((data || []).map((x) => x.user_id))]; const { data: ps } = ids.length ? await supabase.from('profiles').select('id,full_name,team_id,selfie_path').in('id', ids) : { data: [] };
    const m = Object.fromEntries((ps || []).map((p) => [p.id, p])); const link = async (p) => (p ? (await supabase.storage.from('selfies').createSignedUrl(p, 3600)).data?.signedUrl : null);
    setList(await Promise.all((data || []).map(async (x) => ({ ...x, p: m[x.user_id], url: await link(x.foto), perfil: await link(m[x.user_id]?.selfie_path) }))));
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);
  const decide = async (x, ok) => {
    if (!ok && conf !== x.id) { setConf(x.id); return; } setConf(null); setBusy(x.id);
    const { data, error } = await supabase.rpc('decidir_ajuda_checkin', { p_id: x.id, p_ok: ok }); setBusy(null); const nome = x.p?.full_name || 'a pessoa';
    setMsg(error ? (/sem_autorizacao/.test(error.message || '') ? `O responsável de ${nome} ainda não assinou, então o check-in não entra.` : 'Não deu pra salvar. Tenta de novo.') : data === 'ja_decidido' ? 'Outro administrador já resolveu esse pedido.' : ok ? `Check-in de ${nome} aprovado.` : `Pedido de ${nome} recusado.`); load();
  };
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>Quem está na igreja e não consegue fazer o check-in manda uma foto por aqui. Aprovar conta a presença e os pontos.</p>
    {msg && <p role="status" className="card" style={{ margin: 0 }}>{msg}</p>}{list?.length === 0 && <p className="muted">Nenhum pedido esperando.</p>}
    {(list || []).map((x) => <div key={x.id} className="card stack">{x.url ? <img src={x.url} alt={`Foto enviada por ${x.p?.full_name || 'alguém'}`} style={{ width: '100%', borderRadius: 14 }} /> : <p className="muted">A foto não abriu.</p>}
      <div className="row" style={{ gap: 12 }}>{x.perfil && <img src={x.perfil} alt="Foto do cadastro, pra comparar" style={{ width: 64, height: 64, borderRadius: 14, objectFit: 'cover' }} />}<span><b style={{ fontSize: 17 }}>{x.p?.full_name}</b><br /><span className="muted">{TEAMS[x.p?.team_id]?.name} · {x.kind === 'domingo' ? 'culto de domingo' : 'Jump House'} · {x.event_date.split('-').reverse().slice(0, 2).join('/')} às {hora(x.created_at)}</span></span></div>
      {x.motivo && <span style={{ fontSize: 15 }}>“{x.motivo}”</span>}
      <div className="row"><button className="btn" disabled={busy === x.id} onClick={() => decide(x, true)}>APROVAR</button><button className="btn ghost" disabled={busy === x.id} onClick={() => decide(x, false)}>{conf === x.id ? 'Toque de novo' : 'Recusar'}</button></div></div>)}</div>;
}
