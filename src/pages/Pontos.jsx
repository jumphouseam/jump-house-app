import React from 'react';
import { Link } from 'react-router-dom';
import { useConfig, fmt } from '../lib/pontos.js';
import Nav from '../components/Nav.jsx';
const Item = ({ i, t, d, v }) => (
  <div className="card row" style={{ gap: 14 }}>
    <span style={{ fontSize: 28 }} aria-hidden="true">{i}</span>
    <span style={{ flex: 1 }}><b>{t}</b><br /><span className="muted" style={{ fontSize: 13 }}>{d}</span></span>
    <b style={{ fontFamily: 'Unbounded', fontSize: 22, color: '#F5F04E', whiteSpace: 'nowrap' }}>{v}</b>
  </div>
);
export default function Pontos() {
  const { p } = useConfig();
  return (
    <div className="screen">
      <div className="stack">
        <span className="tag">Tabela de pontos</span>
        <h1 className="h1">Quanto vale <span style={{ color: '#F5F04E' }}>cada passo</span></h1>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>Tudo o que você faz soma pra você e pra sua equipe.</p>
        <Item i="📸" t="Presença na Jump House" d="Check-in com selfie, no sábado, das 19h15 às 20h30" v={`+${fmt(p.presenca_jump)}`} />
        <Item i="⛪" t="Culto de domingo" d="Check-in com selfie, das 17h às 19h" v={`+${fmt(p.presenca_domingo)}`} />
        <Item i="📖" t="Devocional do dia" d="Acertando todas as perguntas. Abre depois do primeiro check-in" v={`+${fmt(p.devocional)}`} />
        <Item i="🏠" t="Célula realizada" d="Só pro líder, 1 por semana, com aprovação" v={`+${fmt(p.celula)}`} />
        <Item i="💙" t="Inclusão" d="Pra equipe, quando uma pessoa autista (TEA) ou cadeirante vem e faz o primeiro check-in. Vale uma vez por pessoa. A liderança confirma em particular, e o nome não aparece no placar" v={`+${fmt(p.inclusao)}`} />
        <Link to="/acamp" className="card" style={{ textDecoration: 'none', color: '#FFFDF6', borderColor: 'rgba(245,240,78,.5)' }}><div className="row" style={{ gap: 14 }}><span style={{ fontSize: 28 }} aria-hidden="true">🏆</span><span style={{ flex: 1 }}><b>Provas do Acamp Games</b><br /><span className="muted" style={{ fontSize: 13 }}>Os pontos vão direto pra equipe</span></span><span className="tag" style={{ fontSize: 14 }}>REGRAS ›</span></div><div className="row" style={{ marginTop: 12, justifyContent: 'space-between' }}>{[1, 2, 3, 4].map((n) => <span key={n} style={{ textAlign: 'center' }}><span className="muted" style={{ fontSize: 12 }}>{n}º lugar</span><br /><b style={{ fontFamily: 'Unbounded', color: '#F5F04E' }}>+{fmt(p['podio_' + n])}</b></span>)}</div></Link>
        <h2 className="h2" style={{ marginTop: 10 }}>Sua rede de convites</h2>
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#C9B8F0' }}><span style={{ flex: 1 }}>QUEM CHEGOU</span><span style={{ width: 72, textAlign: 'right' }}>1ª VEZ</span><span style={{ width: 72, textAlign: 'right' }}>SEMPRE</span></div>
          {[['Você convidou', 1], ['O convidado dele', 2], ['E o próximo', 3]].map(([t, g]) => <div key={g} className="row" style={{ marginTop: 12 }}><b style={{ flex: 1, paddingLeft: (g - 1) * 12 }}>{t}</b>{['nova_vida_g', 'presenca_g'].map((k) => <b key={k} style={{ width: 72, textAlign: 'right', fontFamily: 'Unbounded', color: '#F5F04E' }}>+{fmt(p[k + g])}</b>)}</div>)}
        </div>
        <p className="muted" style={{ margin: 0 }}>"1ª vez" é o primeiro check-in da pessoa num sábado da Jump House. "Sempre" é cada sábado depois disso.</p>
        <Link to="/ranking" className="btn">VER O RANKING</Link>
      </div>
      <Nav />
    </div>
  );
}
