import React, { useState } from 'react';
import { BAIRROS, APELIDOS, FORA } from '../lib/bairros.js';
const n = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export default function EscolheBairro({ v, set, id }) {
  const [q, setQ] = useState(''); const b = n(q);
  const ap = Object.entries(APELIDOS).filter(([k]) => b.length > 2 && n(k).includes(b)).map(([, x]) => x);
  const l = BAIRROS.filter(([x, z]) => !b || n(x).includes(b) || n('zona ' + z).includes(b) || ap.includes(x));
  if (v) return <div className="card row" style={{ borderColor: '#F5F04E', borderWidth: 2 }}><span style={{ flex: 1 }}><span className="muted" style={{ fontSize: 13 }}>Bairro escolhido</span><br /><b style={{ fontSize: 18 }}>{v}</b></span><button type="button" className="chip" onClick={() => { setQ(''); set(''); }}>Trocar</button></div>;
  const It = ({ x, z }) => <button type="button" onClick={() => set(x)} className="row" style={{ width: '100%', minHeight: 50, padding: '8px 16px', background: 'none', border: 0, borderBottom: '1px solid rgba(200,170,255,.15)', color: '#FFFDF6', textAlign: 'left', flexShrink: 0 }}><b style={{ flex: 1, fontSize: 16 }}>{x}</b>{z && <span className="muted" style={{ fontSize: 13 }}>{z}</span>}</button>;
  return <><input id={id} className="field" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite pra procurar" />
    <div className="card" role="group" aria-label="Bairros de Manaus" style={{ padding: 0, height: 330, maxHeight: '46dvh', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>{l.map(([x, z]) => <It key={x} x={x} z={z} />)}{!l.length && <p className="muted" style={{ padding: '4px 16px' }}>Não achei esse nome. Escolhe o bairro oficial mais perto da sua casa.</p>}<It x={FORA} /></div></>;
}
