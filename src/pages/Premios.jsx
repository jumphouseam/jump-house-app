import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { PRIZES } from '../lib/data.js';
import Nav from '../components/Nav.jsx';
export default function Premios() {
  const { user, profile, refresh } = useAuth(); const [stats, setStats] = useState({});
  useEffect(() => { (async () => {
    const c = (q) => q.then((r) => r.count || 0);
    const [jump, celulas, devos, vidas, campea] = await Promise.all([
      c(supabase.from('checkins').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('kind', 'jump').eq('status', 'ok')),
      c(supabase.from('checkins').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('kind', 'celula').eq('status', 'ok')),
      c(supabase.from('devotional_answers').select('*', { count: 'exact', head: true }).eq('user_id', user.id)),
      c(supabase.from('points').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('reason', 'nova_vida_g1')),
      supabase.from('settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => (data?.equipe_campea && data.equipe_campea === profile.team_id ? 1 : 0))
    ]);
    const s = { jump, celulas, devos, vidas, campea }; setStats(s);
    const un = {}; PRIZES.forEach((p) => { if (s[p.stat] >= p.goal) un[p.key] = true; });
    const cur = profile.avatar?.unlocked || {};
    if (Object.keys(un).some((k) => !cur[k])) { await supabase.from('profiles').update({ avatar: { ...(profile.avatar || {}), unlocked: { ...cur, ...un } } }).eq('id', user.id); refresh(); }
  })(); }, [user.id]);
  const total = PRIZES.filter((p) => (stats[p.stat] || 0) >= p.goal).length;
  return (
    <div className="screen">
      <div className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 6 }}>
        <span className="tag">Acamp Games · 19 a 21 de março</span><h1 className="h1" style={{ fontSize: 32 }}>Prêmios</h1>
        <p className="muted" style={{ maxWidth: 320, fontSize: 16 }}>Quem mais pontuar até o acampamento leva pra casa. Bora buscar o seu!</p>
        <img className="float" src="img/pedras.webp" alt="" style={{ width: 180 }} />
      </div>
      <div className="grid3" style={{ marginTop: 8 }}>{[['1º lugar geral', '#F5F04E'], ['Equipe campeã', '#F39A1E'], ['Maior pescador', '#B8F03A']].map(([t, c], i) => <div key={t} className="pop card" style={{ animationDelay: `${i * 0.15}s`, border: `2px solid ${c}`, textAlign: 'center', padding: '14px 8px', boxShadow: `0 0 24px ${c}44` }}><div style={{ fontSize: 30 }} aria-hidden="true">🏆</div><b className="tag" style={{ color: '#F4EEDC', fontSize: 15, display: 'block' }}>{t}</b><span style={{ fontSize: 12, fontWeight: 700, color: c }}>Em breve</span></div>)}</div>
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 24 }}><h2 className="h2">Itens exclusivos</h2><span className="muted" style={{ fontSize: 12 }}>{total} de {PRIZES.length} liberados</span></div>
      <p className="muted" style={{ fontSize: 14 }}>Cumpra as missões e libere itens pro seu avatar.</p>
      <div className="grid3">{PRIZES.map((p) => { const v = stats[p.stat] || 0; const ok = v >= p.goal; return (
        <div key={p.key} style={{ borderRadius: 18, padding: 10, background: ok ? 'rgba(245,240,78,.16)' : 'rgba(24,11,54,.92)', border: ok ? '2px solid #F5F04E' : '1px dashed rgba(200,170,255,.45)', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ height: 110, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', borderRadius: 12, background: ok ? 'radial-gradient(circle,rgba(245,240,78,.5),transparent 70%)' : 'radial-gradient(circle,rgba(122,40,210,.55),transparent 70%)' }}><img className="float" src={p.img} alt={p.name} style={{ height: 106, filter: ok ? 'none' : 'saturate(.85) brightness(.92)' }} /></div>
          <b style={{ fontSize: 14 }}>{p.name}</b><span className="muted" style={{ fontSize: 12.5, lineHeight: 1.35 }}>{p.mission}</span>
          <div className="bar" style={{ height: 6 }}><div style={{ width: `${Math.min(100, (v / p.goal) * 100)}%`, background: 'linear-gradient(90deg,#F5F04E,#F39A1E)' }} /></div>
          <span className="tag" style={{ fontSize: 13, color: ok ? '#B8F03A' : '#F5F04E' }}>{ok ? 'Desbloqueado' : p.falta || `${Math.floor(v)}/${p.goal}`}</span>
        </div>); })}</div>
      <Nav />
    </div>
  );
}
