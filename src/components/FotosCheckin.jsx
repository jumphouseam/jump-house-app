import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
// Só administrador geral: confere, pela foto, quem fez check-in no culto.
const TIPO = { jump: 'Jump House', domingo: 'Culto de domingo', evento: 'Culto da Virada' };
const hora = (d) => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Manaus' });
const metros = (a, b, c, d) => { if ([a, b, c, d].some((x) => x == null)) return null; const r = Math.PI / 180, h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2; return Math.round(12742000 * Math.asin(Math.sqrt(h))); };
const links = async (ps) => { const out = {}; for (let i = 0; i < ps.length; i += 100) { const { data } = await supabase.storage.from('selfies').createSignedUrls(ps.slice(i, i + 100), 3600); (data || []).forEach((x) => { if (x.signedUrl) out[x.path] = x.signedUrl; }); } return out; };
export default function FotosCheckin() {
  const [dias, setDias] = useState(null); const [dia, setDia] = useState(null); const [list, setList] = useState(null); const [eq, setEq] = useState(''); const [ab, setAb] = useState(null); const [igreja, setIgreja] = useState({});
  useEffect(() => {
    supabase.from('checkins').select('event_date,kind').neq('kind', 'celula').order('event_date', { ascending: false }).limit(1000).then(({ data }) => { const u = [...new Map((data || []).map((x) => [x.event_date + x.kind, x])).values()].slice(0, 8); setDias(u); setDia(u[0] || null); });
    supabase.from('settings').select('church_lat,church_lng').eq('id', 1).maybeSingle().then(({ data }) => setIgreja(data || {}));
  }, []);
  useEffect(() => {
    if (!dia) return undefined; let vivo = true; setList(null); setAb(null);
    (async () => {
      const { data } = await supabase.from('checkins').select('id,user_id,created_at,selfie_path,lat,lng').eq('event_date', dia.event_date).eq('kind', dia.kind).order('created_at');
      const ids = (data || []).map((x) => x.user_id); const { data: ps } = ids.length ? await supabase.from('profiles').select('id,full_name,team_id,selfie_path').in('id', ids) : { data: [] };
      const P = Object.fromEntries((ps || []).map((p) => [p.id, p])); const u = await links([...(data || []).map((x) => x.selfie_path), ...(ps || []).map((p) => p.selfie_path)].filter(Boolean));
      if (vivo) setList((data || []).map((x) => ({ ...x, p: P[x.user_id] || {}, url: u[x.selfie_path], perfil: u[P[x.user_id]?.selfie_path] })));
    })();
    return () => { vivo = false; };
  }, [dia]);
  const ver = (list || []).filter((x) => !eq || x.p.team_id === eq); const longe = (x) => metros(igreja.church_lat, igreja.church_lng, x.lat, x.lng);
  const Linha = ({ x }) => { const m = longe(x); return <span className="muted" style={{ fontSize: 13, color: m == null ? '#FFB547' : undefined }}>{hora(x.created_at)} · {m == null ? 'lançado sem GPS' : `a ${m} m`}</span>; };
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>Toca na foto pra ver grande e comparar com a do cadastro. Só os administradores gerais veem esta aba.</p>
    {dias && !dias.length && <p className="muted">Nenhum check-in ainda.</p>}
    <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{(dias || []).map((d) => <button key={d.event_date + d.kind} aria-pressed={d === dia} className={'chip' + (d === dia ? ' on' : '')} onClick={() => setDia(d)}>{d.event_date.split('-').reverse().slice(0, 2).join('/')} · {TIPO[d.kind] || d.kind}</button>)}</div>
    <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{[['', 'Todas'], ...Object.values(TEAMS).map((t) => [t.id, t.name])].map(([k, l]) => <button key={k} aria-pressed={eq === k} className={'chip' + (eq === k ? ' on' : '')} onClick={() => setEq(k)}>{l}{list ? ` ${k ? list.filter((x) => x.p.team_id === k).length : list.length}` : ''}</button>)}</div>
    {dia && !list && <p className="muted">Carregando as fotos...</p>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>{ver.map((x) => <button key={x.id} aria-label={`Ver a foto de ${x.p.full_name}`} onClick={() => setAb(x)} style={{ textAlign: 'left', color: '#fff', padding: 0, border: `2px solid ${TEAMS[x.p.team_id]?.texto || '#fff'}`, borderRadius: 18, overflow: 'hidden', background: '#1E0E42' }}>
      {x.url ? <img src={x.url} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} /> : <span style={{ display: 'flex', aspectRatio: '3/4', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 10 }} className="muted">Sem foto</span>}
      <span style={{ display: 'block', padding: '8px 10px' }}><b style={{ display: 'block', fontSize: 14.5, lineHeight: 1.25, overflowWrap: 'anywhere' }}>{x.p.full_name || 'Sem nome'}</b><Linha x={x} /></span></button>)}</div>
    {ab && <div role="dialog" aria-modal="true" aria-label={`Foto de ${ab.p.full_name}`} onClick={() => setAb(null)} style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(10,4,24,.95)', overflowY: 'auto', padding: '20px 16px 32px' }}><div className="stack" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460, margin: '0 auto' }}>
      <div><b style={{ fontSize: 20 }}>{ab.p.full_name}</b><br /><b style={{ color: TEAMS[ab.p.team_id]?.texto }}>{TEAMS[ab.p.team_id]?.name}</b> <Linha x={ab} /></div>
      {ab.url ? <img src={ab.url} alt="Foto do check-in" style={{ width: '100%', borderRadius: 18 }} /> : <p className="muted">Esse check-in não tem foto. Foi lançado pela administração.</p>}
      {ab.perfil && <div className="row" style={{ gap: 12 }}><img src={ab.perfil} alt="Foto do cadastro" style={{ width: 110, height: 140, objectFit: 'cover', borderRadius: 14 }} /><span className="muted">Foto do cadastro, pra comparar se é a mesma pessoa.</span></div>}
      <button className="btn" onClick={() => setAb(null)}>FECHAR</button></div></div>}</div>;
}
