import React, { useState } from 'react';
import { dia, faltam, mes, quando, useEventos } from '../lib/eventos.js';
import Nav from '../components/Nav.jsx';
export default function Eventos() {
  const { list, err } = useEventos(); const [arte, setArte] = useState(null);
  return <div className="screen"><div className="stack">
    <span className="tag">Agenda da Jump House</span><h1 className="h1">Próximos <span style={{ color: '#F5F04E' }}>eventos</span></h1>
    {err && <p className="muted">Não deu pra carregar agora. Tenta de novo daqui a pouco.</p>}
    {!err && !list && <p className="muted">Carregando...</p>}
    {list?.length === 0 && <div className="card"><b>Nenhum evento marcado por enquanto.</b></div>}
    {list?.map((e, i) => <article key={e.id} className="card" style={{ padding: 0, overflow: 'hidden', borderColor: i === 0 ? '#F5F04E' : undefined }}>
      {e.arte && <button onClick={() => setArte(e)} aria-label={`Ver a arte de ${e.titulo}`} style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none' }}><img src={`img/ev_${e.arte}_capa.webp`} alt={`Arte do evento ${e.titulo}`} style={{ width: '100%', display: 'block' }} /></button>}
      <div className="stack" style={{ padding: 16, gap: 12 }}>
        <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}><span style={{ width: 60, flexShrink: 0, textAlign: 'center', background: '#F5F04E', color: '#1A0B2E', borderRadius: 14, padding: '8px 0', lineHeight: 1.1 }}><b style={{ fontFamily: 'Unbounded', fontSize: 23 }}>{dia(e)}</b><br /><b style={{ fontSize: 12 }}>{mes(e)}</b></span>
          <span style={{ flex: 1, minWidth: 0 }}>{e.selo && <><span className="tag" style={{ fontSize: 15 }}>{e.selo}</span><br /></>}<b style={{ fontFamily: 'Unbounded', fontSize: 19, lineHeight: 1.2 }}>{e.titulo}</b></span></div>
        <div style={{ fontSize: 15, lineHeight: 1.6 }}><b style={{ color: '#F5F04E' }}>{faltam(e)}</b><br />{quando(e).replace(/^./, (c) => c.toUpperCase())}{e.local && <><br />{e.local}</>}</div>
        {e.descricao && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{e.descricao}</p>}
        {e.whatsapp && <a className="btn" href={`https://wa.me/${e.whatsapp}?text=${encodeURIComponent(`Oi! Quero saber mais sobre: ${e.titulo}.`)}`} target="_blank" rel="noopener noreferrer">FALAR NO WHATSAPP</a>}
        {e.arte && <button className="btn ghost" onClick={() => setArte(e)}>Ver a arte completa</button>}
      </div></article>)}
  </div>
  {arte && <div role="dialog" aria-modal="true" aria-label={arte.titulo} onClick={() => setArte(null)} style={{ position: 'fixed', inset: 0, zIndex: 50, background: '#0B0418', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 'calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))' }}><img src={`img/ev_${arte.arte}.webp`} alt={`Arte do evento ${arte.titulo}`} style={{ maxWidth: '100%', minHeight: 0, flex: '0 1 auto', objectFit: 'contain', borderRadius: 14 }} /><button className="btn" style={{ maxWidth: 440, flexShrink: 0 }}>FECHAR</button></div>}
  <Nav /></div>;
}
