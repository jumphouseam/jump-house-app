import React from 'react';
import { Link } from 'react-router-dom';
import { acabou, dia, faltam, mes, useEventos } from '../lib/eventos.js';
export default function ProximoEvento() {
  const { list } = useEventos(); const e = list?.find((x) => !acabou(x)); if (!e) return null;
  return <Link to="/eventos" className="card row" style={{ marginTop: 12, gap: 14, textDecoration: 'none', color: '#FFFDF6', borderColor: '#F5F04E' }}>
    <span style={{ width: 58, textAlign: 'center', background: '#F5F04E', color: '#1A0B2E', borderRadius: 14, padding: '7px 0', lineHeight: 1.1 }}><b style={{ fontFamily: 'Unbounded', fontSize: 22 }}>{dia(e)}</b><br /><b style={{ fontSize: 12 }}>{mes(e)}</b></span>
    <span style={{ flex: 1, minWidth: 0 }}><span className="tag" style={{ fontSize: 14 }}>Próximo evento</span><br /><b style={{ fontSize: 17 }}>{e.titulo}</b><br /><span className="muted" style={{ fontSize: 13 }}>{faltam(e)}</span></span><span className="tag">VER ›</span></Link>;
}
