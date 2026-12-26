import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { ADM, TEAMS } from '../lib/data.js';
import AvatarScene, { CAMISAS } from '../lib/AvatarScene.js';
import Nav from '../components/Nav.jsx';

const SK = ['#FBE2CF', '#F3D2B8', '#EBC09D', '#DDA77E', '#C98B5E', '#B47548', '#9A5F38', '#7E4A2A', '#653920', '#4D2A17', '#3B1F11', '#F0C9A8'];
const HC = ['#14100E', '#3A2418', '#5C3A22', '#8A5A2B', '#B98547', '#E2C27A', '#C4472B', '#E7E3DC', '#6B3FD0', '#2E6BE0'];
const EC = ['#4A2C1A', '#6E4421', '#2F6FD6', '#3C8F4A', '#7A4FD0', '#7D8A99', '#C9952E'];
const PC = ['#231A3A', '#141414', '#3B4A6B', '#6B7A8F', '#D9CBB0', '#4E5B31', '#5A3A22', '#F4EEDC'];
const SC = ['#F7F3EA', '#141414', '#F5F04E', '#5B16A0', '#E0402F', '#2E6BE0', '#7DB043', '#F39A1E'];
const SO = ['#2A0B52', '#F7F3EA', '#141414', '#F5F04E', '#E0402F', '#F39A1E'];
const HAIRS = [
  ['Curtos', [['curto', 'Curto'], ['baixinho', 'Baixinho'], ['degrade', 'Degradê'], ['social', 'Social'], ['topete', 'Topete'], ['franja', 'Franja'], ['espetado', 'Espetado'], ['raspado', 'Raspado'], ['moicano', 'Moicano'], ['cacheado', 'Cacheado'], ['blackpower', 'Black power']]],
  ['Médios e longos', [['chanel', 'Chanel'], ['mullet', 'Mullet'], ['liso', 'Liso longo'], ['lisomedio', 'Liso médio'], ['lisofranja', 'Liso e franja'], ['longo', 'Volumoso'], ['ondulado', 'Ondulado'], ['cachoslongos', 'Cachos']]],
  ['Presos, tranças e dreads', [['rabo', 'Rabo'], ['coque', 'Coque'], ['samurai', 'Samurai'], ['chiquinhas', 'Chiquinhas'], ['puff', 'Puff'], ['trancalado', 'Trança'], ['trancas', 'Trancinhas'], ['dreads', 'Dreads']]]
];
const ITEMS = [['bone', 'Boné'], ['gorro', 'Gorro'], ['faixa', 'Faixa'], ['fone', 'Fone'], ['oculos', 'Óculos redondo'], ['quadrado', 'Óculos quadrado'], ['escuro', 'Óculos escuros']];
const LOCKED = [['bonejump', 'Boné da Jump'], ['ouro', 'Moletom dourado'], ['neon', 'Tênis neon'], ['coroa', 'Coroa'], ['aura', 'Aura'], ['trofeu', 'Troféu']];
const CHAPEU = ['bone', 'bonefull', 'bonejump', 'gorro', 'faixa', 'coroa'], OCULOS = ['oculos', 'quadrado', 'escuro'];
const EXCL = Object.fromEntries([CHAPEU, OCULOS].flatMap((g) => g.map((k) => [k, g.filter((x) => x !== k && !(k === 'faixa' && x === 'coroa') && !(k === 'coroa' && x === 'faixa'))])));
const DEF = { skin: 3, hair: 'franja', hairColor: 1, eyes: 'brilho', eyeColor: 0, mouth: 'sorriso', barba: 'sem', sardas: false, pants: 0, shoe: 0, sole: 0, acc: {} };

export default function AvatarPage() {
  const { user, profile, refresh, previa } = useAuth(); const T = TEAMS[profile.team_id] || ADM;
  const cv = useRef(null); const sc = useRef(null);
  const [st, setSt] = useState({ ...DEF, ...(profile.avatar || {}), nome: profile.full_name.split(' ')[0] });
  const [tab, setTab] = useState('cabelo'); const [unlocked, setUnlocked] = useState({}); const [saved, setSaved] = useState(false); const [cams, setCams] = useState([]); const [full, setFull] = useState(false); const [prova, setProva] = useState(null);
  useEffect(() => { supabase.rpc('minhas_camisas').then(({ data }) => { const l = (data || []).filter((k) => CAMISAS[k]); setCams(l); setFull((data || []).includes('bonefull')); const esp = l.find((k) => ['pastores', 'jaqueta', 'apostolo'].includes(k)); if (esp) setSt((o) => (o.camisa ? o : { ...o, camisa: esp })); }); }, [user.id]);
  useEffect(() => { sc.current = new AvatarScene(cv.current, st, T); return () => sc.current.dispose(); }, []);
  useEffect(() => { sc.current && sc.current.set(st); setSaved(false); setProva(null); }, [st]);
  // Item bloqueado: aparece no boneco por uns segundos, só pra ver. Não entra no avatar salvo.
  useEffect(() => { if (!prova || !sc.current) return; const { item, camisa } = prova; sc.current.set(camisa ? { ...st, camisa } : { ...st, acc: { ...st.acc, ...Object.fromEntries((EXCL[item] || []).map((x) => [x, false])), [item]: true } }); const t = setTimeout(() => { sc.current?.set(st); setProva(null); }, 6000); return () => clearTimeout(t); }, [prova]);
  const Dica = () => prova && <p role="status" style={{ margin: 0, fontSize: 15 }}><b>🔒 {prova.camisa ? `Camisa ${CAMISAS[prova.camisa].nome}` : 'Boné Atualizei'}.</b> {prova.camisa ? `Faz o Atualizei ${prova.camisa === 'atualizei' ? 'Full' : 'New Life'} e ela é tua.` : 'Faz o Atualizei Full e ele é teu.'} Já fez? Fala com a liderança pra liberar.</p>;
  const trancadas = ['newlife', 'atualizei'].filter((k) => !cams.includes(k));
  useEffect(() => { supabase.from('profiles').select('avatar').eq('id', user.id).maybeSingle().then(({ data }) => setUnlocked(data?.avatar?.unlocked || {})); }, [user.id]);
  const up = (k, v) => setSt((o) => ({ ...o, [k]: v }));
  const toggle = (k) => setSt((o) => { const a = { ...o.acc, [k]: !o.acc[k] }; if (a[k]) (EXCL[k] || []).forEach((x) => { a[x] = false; }); return { ...o, acc: a }; });
  const save = async () => { if (previa) { setSaved(true); return; } const { nome, ...rest } = st; await supabase.from('profiles').update({ avatar: { ...rest, unlocked } }).eq('id', user.id); setSaved(true); refresh(); };
  const Sw = ({ list, k }) => <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>{list.map((c, i) => <button key={c} aria-label={`Cor ${i + 1}`} aria-pressed={st[k] === i} onClick={() => up(k, i)} style={{ width: 34, height: 34, borderRadius: '50%', background: c, border: st[k] === i ? '3px solid #F5F04E' : '2px solid rgba(255,255,255,.2)', padding: 0 }} />)}</div>;
  const Ch = ({ list, k, cols = 4 }) => <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 6 }}>{list.map(([v, l]) => <button key={v} className={'chip' + (st[k] === v ? ' on' : '')} style={{ height: 34, padding: '0 4px', fontSize: 12 }} onClick={() => up(k, v)}>{l}</button>)}</div>;
  const drag = { onPointerDown: (e) => { sc.current.drag = { x: e.clientX, r: sc.current.rotY }; }, onPointerMove: (e) => { const d = sc.current.drag; if (d) sc.current.rotY = d.r + (e.clientX - d.x) * 0.012; }, onPointerUp: () => { sc.current.drag = null; }, onPointerLeave: () => { sc.current.drag = null; } };
  return (
    <div className="screen">
      <div className="row" style={{ justifyContent: 'space-between' }}><span><span className="tag" style={{ color: T.texto }}>{T === ADM ? T.name : `Equipe ${T.name}`}</span><h1 className="h1" style={{ fontSize: 24 }}>Seu avatar</h1></span><button className="chip on" onClick={save}>{saved ? 'SALVO ✓' : 'SALVAR'}</button></div>
      <canvas ref={cv} width={780} height={700} {...drag} role="img" aria-label="Seu avatar 3D, arraste para girar" style={{ width: '100%', maxWidth: 420, aspectRatio: '390/350', display: 'block', margin: '0 auto', touchAction: 'none' }} />
      <div className="card" style={{ padding: 4, display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 3 }}>{[['pele', 'Pele'], ['cabelo', 'Cabelo'], ['olhos', 'Olhos'], ['rosto', 'Rosto'], ['estilo', 'Estilo'], ['itens', 'Itens']].map(([k, l]) => <button key={k} onClick={() => setTab(k)} style={{ height: 38, border: 0, borderRadius: 12, fontWeight: 800, fontSize: 11, background: tab === k ? '#F5F04E' : 'transparent', color: tab === k ? '#1A0B2E' : '#D9D3BE' }}>{l}</button>)}</div>
      <div className="card stack" style={{ marginTop: 10 }}>
        {tab === 'pele' && <Sw list={SK} k="skin" />}
        {tab === 'cabelo' && <>{HAIRS.map(([t, l]) => <React.Fragment key={t}><span className="muted">{t}</span><Ch list={l} k="hair" /></React.Fragment>)}<span className="muted">Cor do cabelo</span><Sw list={HC} k="hairColor" /></>}
        {tab === 'olhos' && <><Ch list={[['brilho', 'Brilho'], ['cilios', 'Cílios'], ['normal', 'Normal'], ['feliz', 'Feliz'], ['serio', 'Sério']]} k="eyes" cols={5} /><span className="muted">Cor dos olhos</span><Sw list={EC} k="eyeColor" /></>}
        {tab === 'rosto' && <><span className="muted">Boca</span><Ch list={[['sorriso', 'Sorriso'], ['sorrisao', 'Sorrisão'], ['risada', 'Risada'], ['neutro', 'Neutro'], ['lingua', 'Língua']]} k="mouth" cols={3} /><span className="muted">Barba</span><Ch list={[['sem', 'Sem'], ['rala', 'Rala'], ['bigode', 'Bigode'], ['cavanhaque', 'Cavanhaque'], ['curta', 'Barba'], ['cheia', 'Barbona']]} k="barba" cols={3} /><button className={'chip' + (st.sardas ? ' on' : '')} style={{ height: 44 }} onClick={() => up('sardas', !st.sardas)}>Sardas</button></>}
        {tab === 'estilo' && <><span className="muted">Blusa</span><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 6 }}>{[['equipe', T === ADM ? 'Moletom da Jump' : 'Moletom da equipe'], ...cams.map((k) => [k, CAMISAS[k].nome])].map(([k, l]) => <button key={l} aria-pressed={(st.camisa || 'equipe') === k} className={'chip' + ((st.camisa || 'equipe') === k ? ' on' : '')} style={{ height: 44 }} onClick={() => up('camisa', k)}>{l}</button>)}{trancadas.map((k) => <button key={k} className="chip" style={{ height: 44, opacity: 0.6 }} onClick={() => setProva({ camisa: k })}>🔒 {CAMISAS[k].nome}</button>)}</div>{prova?.camisa && <Dica />}<span className="muted">Calça</span><Sw list={PC} k="pants" /><span className="muted">Tênis</span><Sw list={SC} k="shoe" /><span className="muted">Sola</span><Sw list={SO} k="sole" /></>}
        {tab === 'itens' && <>{prova?.item && <Dica />}<div className="grid3">{[ITEMS[0], ['bonefull', full ? 'Boné Atualizei' : '🔒 Boné Atualizei'], ...ITEMS.slice(1)].map(([k, l]) => { const preso = k === 'bonefull' && !full; return <button key={k} className={'chip' + (st.acc[k] && !preso ? ' on' : '')} style={{ height: 44, borderRadius: 14, opacity: preso ? 0.6 : 1 }} onClick={() => (preso ? setProva({ item: k }) : toggle(k))}>{l}</button>; })}{LOCKED.map(([k, l]) => <button key={k} className={'chip' + (st.acc[k] ? ' on' : '')} disabled={!unlocked[k]} style={{ height: 44, borderRadius: 14, opacity: unlocked[k] ? 1 : 0.5 }} onClick={() => toggle(k)}>{unlocked[k] ? l : '🔒 ' + l}</button>)}</div></>}
      </div>
      <Nav />
    </div>
  );
}
