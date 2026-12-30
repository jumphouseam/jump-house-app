import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS, ADM, TEM_MEDALHAS, TEM_SQUADS } from '../lib/data.js';
import { fmt } from '../lib/pontos.js';
import Medalha, { iconeDoSquad } from '../components/Medalha.jsx';
import FotoPerfil, { enviarFoto } from '../components/FotoPerfil.jsx';
import MeusSquads from '../components/MeusSquads.jsx';
import Extrato from '../components/Extrato.jsx';
import Laco, { MeuLaco, useLacos } from '../components/Laco.jsx';
import SeloLider, { CARGO_LIDER } from '../components/SeloLider.jsx';
import Nav from '../components/Nav.jsx';
const Boneco = lazy(() => import('../components/Boneco.jsx'));
const dia = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Manaus' });

export default function Perfil() {
  const { id } = useParams(); const { user } = useAuth(); const nav = useNavigate(); const alvo = id || user.id; const eu = alvo === user.id;
  const [p, setP] = useState(undefined); const [m, setM] = useState(null); const [pts, setPts] = useState(false); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const arq = useRef(null);
  const load = () => supabase.rpc('ver_perfil', { p_id: alvo }).then(({ data, error }) => setP(error ? null : data));
  const [lacos, verLacos] = useLacos();
  useEffect(() => { setP(undefined); setM(null); setPts(false); window.scrollTo(0, 0); load(); }, [alvo]);
  const troca = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); setMsg(''); try { await enviarFoto(user.id, f); load(); } catch (x) { setMsg('Não deu pra trocar a foto. Tenta com outra.'); } setBusy(false); };
  if (p === undefined) return <div className="screen"><p className="muted">Carregando...</p><Nav /></div>;
  if (!p) return <div className="screen stack"><p>Não achamos esse perfil.</p><button className="btn ghost" onClick={() => nav(-1)}>Voltar</button><Nav /></div>;
  const T = TEAMS[p.equipe] || ADM; const lid = p.squads.filter((s) => s.lider);
  const mural = [...lid.map((s) => ({ id: 'l' + s.id, nome: `Líder: ${s.nome}`, descricao: `Lidera o squad de ${s.nome}.`, icone: iconeDoSquad(s.nome), cor: '#C89A1C', lider: true })), ...(p.lider_celula ? [{ id: 'cel', nome: 'Líder de célula', descricao: 'Lidera uma célula da rede.', icone: 'livro', cor: '#1F9D6B', lider: true }] : []), ...p.medalhas];
  const sel = mural.find((x) => x.id === m);
  return <div className="screen">
    <div className="row" style={{ justifyContent: 'space-between' }}>{id ? <button className="chip" onClick={() => nav(-1)}>‹ Voltar</button> : <span className="tag">Meu perfil</span>}{eu && <Link to="/avatar" className="chip on" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Editar avatar</Link>}</div>
    <div style={{ position: 'relative', marginTop: 12, borderRadius: 28, overflow: 'hidden', border: `2px solid ${p.adm ? '#F5F04E' : T.texto}`, background: `radial-gradient(90% 70% at 50% 32%, ${T.color}, #12082A 85%)` }}>
      <div style={{ height: 270 }}><Suspense fallback={null}><Boneco key={p.id} avatar={p.avatar} nome={p.nome} T={T} /></Suspense></div>
      <div className="stack" style={{ gap: 8, padding: '0 18px 18px', alignItems: 'center', textAlign: 'center' }}>
        {p.adm && <FotoPerfil foto={p.foto} nome={p.nome} t={92} />}
        <h1 className="h1" style={{ fontSize: 25, lineHeight: 1.1, margin: 0 }}>{p.nome}{lacos.includes(p.id) && <span style={{ marginLeft: 10, display: 'inline-block', verticalAlign: '-6px' }}><Laco t={34} /></span>}</h1>
        <span style={{ padding: '7px 16px', borderRadius: 999, fontWeight: 800, fontSize: 15, background: p.adm ? '#F5F04E' : 'rgba(10,6,20,.65)', color: p.adm ? '#1A0B2E' : T.texto }}>{p.adm ? p.cargo || 'Administração' : `Equipe ${T.name}`}</span>
        {!p.adm && p.cargo && (p.cargo === CARGO_LIDER ? <SeloLider /> : <b>{p.cargo}</b>)}
      </div>
    </div>
    {eu && p.adm && <><input ref={arq} type="file" accept="image/*" hidden onChange={troca} /><button className="btn ghost" style={{ marginTop: 10 }} disabled={busy} onClick={() => arq.current.click()}>{busy ? 'ENVIANDO...' : p.foto ? 'Trocar foto' : 'Colocar minha foto'}</button><p className="muted" style={{ margin: '6px 4px 0', fontSize: 14 }}>Essa foto aparece pra todo mundo que usa o app.</p></>}{msg && <p role="status">{msg}</p>}
    <div style={{ marginTop: 12, display: 'grid', gap: 8, gridTemplateColumns: `repeat(${Math.max(1, (p.adm ? 0 : 1) + (TEM_SQUADS ? 1 : 0) + (TEM_MEDALHAS ? 1 : 0))},minmax(0,1fr))` }}>{[...(p.adm ? [] : [[fmt(p.pontos), 'Pontos']]), ...(TEM_MEDALHAS ? [[mural.length, mural.length === 1 ? 'Medalha' : 'Medalhas']] : []), ...(TEM_SQUADS ? [[p.squads.length, p.squads.length === 1 ? 'Squad' : 'Squads']] : [])].map(([v, l]) => <div key={l} className="card" style={{ textAlign: 'center', padding: '12px 4px' }}><div style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 24, color: '#F5F04E' }}>{v}</div><div style={{ fontSize: 14 }}>{l}</div></div>)}</div>
    {eu && !p.adm && <MeuLaco onMuda={verLacos} />}
    {!p.adm && <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => setPts(true)}>Ver de onde vêm os pontos</button>}
    {TEM_MEDALHAS && <><h2 className="h2" style={{ marginTop: 24 }}>Mural de medalhas</h2>
    {mural.length ? <div className="card" style={{ marginTop: 10, padding: '18px 8px', background: 'linear-gradient(180deg,rgba(90,30,160,.55),rgba(26,11,46,.9))' }}><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '18px 6px' }}>{mural.map((x) => <button key={x.id} aria-pressed={m === x.id} onClick={() => setM(m === x.id ? null : x.id)} style={{ background: 'none', border: 0, padding: 0, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}><Medalha icone={x.icone} cor={x.cor} lider={x.lider} t={76} /><span style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.25 }}>{x.nome}</span></button>)}</div>
      {sel && <div className="fade" role="status" style={{ margin: '16px 8px 0', padding: 14, borderRadius: 16, background: 'rgba(10,6,20,.6)' }}><b style={{ fontSize: 16 }}>{sel.nome}</b>{sel.descricao && <p style={{ margin: '4px 0 0', fontSize: 15, lineHeight: 1.5 }}>{sel.descricao}</p>}{sel.em && <p className="muted" style={{ margin: '6px 0 0', fontSize: 14 }}>Recebida em {dia(sel.em)}{sel.por ? `, de ${sel.por}` : ''}</p>}</div>}</div>
      : <p className="muted" style={{ marginTop: 8 }}>{eu ? 'Suas medalhas vão aparecer aqui. Serve num squad, passa pelo treinamento e conquista a primeira!' : 'Ainda não tem medalhas.'}</p>}</>}
    {TEM_SQUADS && p.squads.length > 0 && <><h2 className="h2" style={{ marginTop: 24 }}>Onde serve</h2><div className="stack" style={{ marginTop: 10, gap: 8 }}>{p.squads.map((s) => <div key={s.id} className="card row" style={{ padding: '12px 14px', borderColor: s.lider ? '#F5F04E' : undefined }}><span style={{ fontSize: 26 }} aria-hidden="true">{s.icone}</span><b style={{ flex: 1, fontSize: 16 }}>{s.nome}</b><span style={{ fontWeight: 800, fontSize: 14, color: s.lider ? '#F5F04E' : '#D9CCF5' }}>{s.lider ? 'Líder' : 'Faz parte'}</span></div>)}</div></>}
    {(TEM_SQUADS || TEM_MEDALHAS) && p.escondido && <p className="muted" style={{ marginTop: 12, fontSize: 14 }}>🔒 {eu ? `Só você e a administração veem ${TEM_MEDALHAS ? 'suas medalhas e squads' : 'seus squads'}, porque no cadastro você não autorizou mostrar informações da sua caminhada na igreja.` : `${TEM_MEDALHAS ? 'As medalhas e os' : 'Os'} squads dessa pessoa só aparecem pra ela e pra administração. Ela não autorizou mostrar no cadastro.`}</p>}
    {TEM_SQUADS && eu && <MeusSquads />}
    {pts && <Extrato alvo={{ id: p.id, full_name: p.nome, team_id: p.equipe, total: p.pontos }} onClose={() => setPts(false)} />}
    <Nav /></div>;
}
