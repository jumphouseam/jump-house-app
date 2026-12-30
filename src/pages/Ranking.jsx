import { Link, useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS, TEM_MEDALHAS } from '../lib/data.js';
import Extrato from '../components/Extrato.jsx';
import SeloLider, { useLideres } from '../components/SeloLider.jsx';
import Laco, { useLacos } from '../components/Laco.jsx';
import Nav from '../components/Nav.jsx';
export default function Ranking() {
  const { user, profile } = useAuth(); const nav = useNavigate(); const T = TEAMS[profile.team_id];
  const [lids] = useLideres(); const [lacos] = useLacos(); const [ver, setVer] = useState(null); const [tab, setTab] = useState(0); const [ind, setInd] = useState([]); const [teams, setTeams] = useState([]);
  useEffect(() => {
    supabase.from('ranking_individual').select('*').order('total', { ascending: false }).limit(300).then(({ data }) => setInd(data || []));
    supabase.from('ranking_equipes').select('*').order('total', { ascending: false }).then(({ data }) => setTeams(data || []));
  }, []);
  const myPos = ind.findIndex((r) => r.id === user.id) + 1; const me = ind[myPos - 1];
  const rows = tab === 0 ? ind : tab === 1 ? ind.filter((r) => r.team_id === profile.team_id) : teams.map((t) => ({ id: t.id, full_name: t.name, bairro: 'Membros + provas', team_id: t.id, total: t.total }));
  const medal = ['#F5F04E', '#C9CED6', '#D08A4E'];
  return (
    <div className="screen">
      {!T ? <div className="row" style={{ justifyContent: 'space-between' }}><h1 className="h1" style={{ fontSize: 26 }}>Ranking</h1><Link to="/" className="chip on" style={{ textDecoration: 'none' }}>Painel</Link></div> : <div style={{ position: 'relative', height: 250, borderRadius: 28, overflow: 'hidden', background: T.grad, border: '2px solid #E8C766' }}>
        <div style={{ height: 34, background: 'rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}><span className="tag" style={{ color: '#fff', fontSize: 14 }}>Credencial · Acamp Games</span><span className="tag" style={{ fontSize: 14 }}>Nº {String(myPos || 0).padStart(4, '0')}</span></div>
        <img className="float" src={T.img} alt="" style={{ position: 'absolute', right: -20, top: 34, height: 260 }} />
        <div className="stack" style={{ position: 'absolute', left: 18, top: 50, width: 200, gap: 6 }}><img src={T.title} alt={T.name} style={{ width: 130 }} /><b style={{ fontFamily: 'Unbounded', fontSize: 20, textTransform: 'uppercase', lineHeight: 1.05 }}>{profile.full_name}</b><span style={{ fontSize: 12, color: '#FFE9C2' }}>{profile.bairro}</span></div>
        <div className="grid3" style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>{[[Number(me?.total || 0).toLocaleString('pt-BR'), 'PONTOS'], ['#' + (myPos || '-'), 'GERAL'], [T.name.toUpperCase(), 'EQUIPE']].map(([v, l]) => <div key={l} style={{ padding: '8px 0', borderRadius: 14, background: 'rgba(10,6,20,.62)', textAlign: 'center' }}><div style={{ fontFamily: 'Big Shoulders Display', fontWeight: 900, fontSize: 24, color: '#F5F04E', lineHeight: 1 }}>{v}</div><div className="tag" style={{ fontSize: 12, color: '#fff' }}>{l}</div></div>)}</div>
      </div>}
      <div className="card" style={{ marginTop: 12, padding: 4, display: 'grid', gridTemplateColumns: T ? 'repeat(3,1fr)' : 'repeat(2,1fr)', gap: 4 }}>{(T ? ['Geral', 'Minha equipe', 'Equipes'] : ['Geral', 'Equipes']).map((l, j) => { const i = T ? j : j * 2; return <button key={l} onClick={() => setTab(i)} style={{ height: 40, border: 0, borderRadius: 12, fontWeight: 800, fontSize: 13, background: tab === i ? '#F5F04E' : 'transparent', color: tab === i ? '#1A0B2E' : '#D9D3BE' }}>{l}</button>; })}</div>
      <p className="muted" style={{ margin: '10px 4px 0', fontSize: 13 }}>{tab === 2 ? 'Toca na equipe pra ver de onde vêm os pontos.' : `Toca no nome pra ver o perfil${TEM_MEDALHAS ? ' e as medalhas' : ''}.`}</p>
      <div className="stack" style={{ marginTop: 10, gap: 8 }}>
        {rows.map((r, i) => { const mine = r.id === user.id; return (
          <button key={r.id} onClick={() => (tab === 2 ? setVer(r) : nav(`/perfil/${r.id}`))} className="fade row" style={{ width: '100%', textAlign: 'left', color: '#FFFDF6', cursor: 'pointer', animationDelay: `${Math.min(i, 10) * 50}ms`, height: 54, borderRadius: 16, padding: '0 14px', background: mine ? '#3A3416' : '#1E0E42', border: mine ? '1px solid #F5F04E' : '1px solid rgba(200,170,255,.15)' }}>
            <b style={{ width: 26, fontFamily: 'Unbounded', color: i < 3 ? medal[i] : '#A9A38E' }}>{i + 1}</b>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: TEAMS[r.team_id]?.texto }} />
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><b style={{ minWidth: 0, fontSize: 15, color: tab === 2 ? TEAMS[r.team_id]?.texto : '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.full_name || 'Sem nome'}</b>{tab !== 2 && lids.some((l) => l.id === r.id) && <SeloLider mini />}{tab !== 2 && lacos.includes(r.id) && <Laco t={20} />}</span><span className="muted" style={{ fontSize: 12.5 }}>{tab === 2 ? r.bairro : <><b style={{ color: TEAMS[r.team_id]?.texto }}>{TEAMS[r.team_id]?.name || ''}</b> · {r.bairro || ''}</>}</span></span>
            <b style={{ fontFamily: 'Unbounded', color: '#F5F04E' }}>{Number(r.total).toLocaleString('pt-BR')}</b>
          </button>); })}
        {!rows.length && <p className="muted">O ranking começa no primeiro check-in. Bora!</p>}
      </div>
      {ver && <Extrato alvo={ver} onClose={() => setVer(null)} />}
      <Nav />
    </div>
  );
}
