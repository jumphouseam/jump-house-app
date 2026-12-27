import React from 'react';
import { TEAMS, LEADERS } from '../lib/data.js';
import { useAuth } from '../lib/auth.jsx';
import { Link } from 'react-router-dom';
import { useLideres } from '../components/SeloLider.jsx';
import Nav from '../components/Nav.jsx';
const Plate = ({ t, n, purple }) => (
  <div style={{ width: '100%', marginTop: -8, position: 'relative', padding: '8px 6px', borderRadius: 12, background: purple ? '#2A0B52' : '#16261A', border: `2px solid ${purple ? '#F5F04E' : '#CDB98A'}`, textAlign: 'center' }}>
    <div className="tag" style={{ fontSize: 13, color: purple ? '#F5F04E' : '#A9C98A' }}>{t}</div>
    <div style={{ fontFamily: 'Big Shoulders Display', fontWeight: 900, fontSize: 18, lineHeight: 1, color: '#F3E7C6', textTransform: 'uppercase' }}>{n}</div>
  </div>
);
// Liga a foto do líder ao cadastro dele: mesma equipe e pelo menos um nome igual.
const partes = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/\s+/).filter((x) => x.length > 3);
const achaPerfil = (lids, team, n) => { const a = partes(n); return lids.filter((l) => l.equipe === team).map((l) => [partes(l.nome).filter((x) => a.includes(x)).length, l.id]).sort((x, y) => y[0] - x[0]).find((x) => x[0] > 0)?.[1]; };
export default function Sobre() {
  const [lids] = useLideres();
  const { signOut } = useAuth();
  return (
    <div className="screen">
      <div className="stack">
        <img src="img/logo.png" alt="Jump House" style={{ width: 54 }} />
        <span className="tag">Rede de jovens · MIR Sede</span>
        <h1 className="h1">Conheça a <span style={{ color: '#F5F04E' }}>Jump House</span></h1>
        <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.6, color: "#F6F1FF", fontWeight: 500 }}>Somos a Jump House, a rede de jovens do Ministério Internacional da Restauração, sede do Modelo dos 12 no Brasil. Aqui cada jovem encontra uma casa: um lugar pra conhecer Jesus de verdade, fazer amizades que duram e descobrir o propósito que Deus tem pra sua vida. Toda semana a gente se reúne pra adorar, crescer em célula e alcançar a nossa geração.</p>
        <div className="row" style={{ flexWrap: 'wrap' }}><span className="chip on" style={{ display: 'inline-flex', alignItems: 'center' }}>Todo sábado · 19h30</span><span className="chip" style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid rgba(245,240,78,.6)' }}>MIR Sede · Ponta Negra</span></div>
        <img className="float" src="img/grupo.webp" alt="Mascotes das equipes" style={{ width: '100%' }} />
      </div>
      <div className="stack" style={{ marginTop: 20 }}>
        <h2 className="h2" style={{ fontSize: 22 }}>O que é <span style={{ color: '#F5F04E' }}>JUMP</span></h2>
        {[['J', 'Jovens'], ['U', 'em Unidade'], ['M', 'Multiplicando'], ['P', 'Poder']].map(([l, w]) => <div key={l} className="row" style={{ gap: 14 }}><span style={{ width: 54, height: 54, borderRadius: 16, background: '#F5F04E', color: '#2A0B52', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 28 }}>{l}</span><b style={{ fontFamily: 'Unbounded', fontSize: 19, textTransform: 'uppercase' }}>{w}</b></div>)}
      </div>
      <div className="card stack" style={{ marginTop: 24, background: 'radial-gradient(90% 70% at 50% 40%, rgba(122,40,210,.7), transparent 75%), rgba(28,10,58,.7)', borderColor: 'rgba(245,240,78,.35)' }}>
        <h2 className="h2">Nosso apóstolo</h2>
        <div className="stack" style={{ alignItems: 'center', gap: 0 }}><img className="float" src="img/rene.webp" alt="Apóstolo Renê Terra Nova" style={{ width: '100%', height: 330, objectFit: 'contain', objectPosition: 'bottom' }} /><Plate t="LÍDER DA VISÃO CELULAR M12" n="Ap. Renê Terra Nova" purple /></div>
        <h2 className="h2" style={{ marginTop: 18 }}>Nossos pastores</h2>
        <div className="grid2">{[['Helcio Maia', 'PASTOR', 'img/helcio.webp'], ['Larissa Terra Nova Maia', 'PASTORA', 'img/larissa.webp']].map(([n, t, img]) => <div key={n} className="stack" style={{ alignItems: 'center', gap: 0 }}><img className="float" src={img} alt={n} style={{ width: '100%', height: 240, objectFit: 'contain', objectPosition: 'bottom' }} /><Plate t={t} n={n} purple /></div>)}</div>
      </div>
      <div className="stack" style={{ marginTop: 24, gap: 22 }}>
        <h2 className="h2" style={{ fontSize: 22 }}>Líderes das equipes</h2>
        {LEADERS.map(({ team, people }) => { const T = TEAMS[team]; return (
          <section key={team} className="card stack" style={{ alignItems: 'center', background: `radial-gradient(90% 70% at 50% 35%, ${T.color}88, transparent 75%), rgba(10,26,14,.55)`, borderColor: 'rgba(205,185,138,.35)' }}>
            <img src={T.title} alt={`Equipe ${T.name}`} style={{ height: 44 }} />
            <div className="grid2" style={{ width: '100%' }}>{people.map(([n, img], i) => { const pid = achaPerfil(lids, team, n); const Tag = pid ? Link : 'div'; return <Tag key={n} {...(pid ? { to: `/perfil/${pid}`, 'aria-label': `Ver o perfil de ${n}` } : {})} className="stack" style={{ alignItems: 'center', gap: 0, color: 'inherit', textDecoration: 'none' }}><img className="float" src={img} alt={n} style={{ width: '100%', height: 200, objectFit: 'contain', objectPosition: 'bottom', animationDelay: `${i * 0.8}s` }} /><Plate t="LÍDER" n={n} />{pid && <span style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: '#F5F04E' }}>Ver perfil ›</span>}</Tag>; })}</div>
          </section>); })}
      </div>
      <button className="btn ghost" style={{ marginTop: 24 }} onClick={signOut}>Sair da conta</button>
      <Nav />
    </div>
  );
}
