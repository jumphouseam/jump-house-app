import React, { useState } from 'react';
import { MODALIDADES, GERAIS, PENALIDADE } from '../lib/acamp.js';
import { useConfig, fmt } from '../lib/pontos.js';
import { TabelaExtras } from '../components/Extras.jsx';
import Nav from '../components/Nav.jsx';
const Lista = ({ l }) => <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, lineHeight: 1.6 }}>{l.map((r) => <li key={r} style={{ marginBottom: 4 }}>{r}</li>)}</ul>;
export default function Acamp() {
  const { p } = useConfig(); const [open, setOpen] = useState(null);
  return (
    <div className="screen">
      <div className="stack">
        <span className="tag">19 a 21 de março</span>
        <h1 className="h1">Acamp <span style={{ color: '#F5F04E' }}>Games</span></h1>
        <img className="float" src="img/grupo.webp" alt="Mascotes das quatro equipes" style={{ width: '100%' }} />
        <h2 className="h2">Quanto vale cada prova</h2>
        <div className="grid2" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>{[1, 2, 3, 4].map((n) => <div key={n} className="card" style={{ textAlign: 'center', padding: '12px 0', borderColor: n === 1 ? '#F5F04E' : undefined }}><div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{n}º lugar</div><div style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 24, color: '#F5F04E', marginTop: 4 }}>+{fmt(p['podio_' + n])}</div></div>)}</div>
        <p className="muted" style={{ margin: 0 }}>Vale pra todas as modalidades. Toda equipe que compete pontua.</p>
        <h2 className="h2" style={{ marginTop: 10 }}>Modalidades</h2>
        {MODALIDADES.map((m) => { const on = open === m.id; return (
          <div key={m.id} className="card" style={{ padding: 0, borderColor: on ? '#F5F04E' : undefined }}>
            <button onClick={() => setOpen(on ? null : m.id)} aria-expanded={on} className="row" style={{ width: '100%', padding: 16, background: 'none', border: 0, color: '#FFFDF6', textAlign: 'left', gap: 14 }}>
              <span style={{ fontSize: 30 }} aria-hidden="true">{m.i}</span>
              <span style={{ flex: 1 }}><b style={{ fontSize: 17 }}>{m.nome}</b><br /><span className="muted" style={{ fontSize: 13 }}>{m.cats.length ? m.cats.join(' · ') : m.time}</span></span>
              <span className="tag" style={{ fontSize: 14 }}>{on ? 'FECHAR' : 'REGRAS'}</span>
            </button>
            {on && <div className="fade" style={{ padding: '0 16px 16px' }}><p style={{ margin: '0 0 8px', fontSize: 15 }}><b style={{ color: '#F5F04E' }}>Time:</b> {m.time}</p><Lista l={m.regras} /></div>}
          </div>); })}
        <TabelaExtras p={p} />
        <h2 className="h2" style={{ marginTop: 10 }}>Regras gerais</h2>
        <div className="card"><Lista l={GERAIS} /></div>
        <div className="card" style={{ borderColor: '#F39A1E' }}><b style={{ color: '#F39A1E' }}>Descumpriu?</b><p style={{ margin: '4px 0 0', fontSize: 15, lineHeight: 1.6 }}>{PENALIDADE}</p></div>
      </div>
      <Nav />
    </div>
  );
}
