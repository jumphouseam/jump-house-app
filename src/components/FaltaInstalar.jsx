import React, { useState } from 'react';
import { faltaInstalar } from '../lib/instalar.js';
import Instalar from '../pages/Instalar.jsx';
// Lembrete fixo pra quem está usando pelo navegador
export default function FaltaInstalar() {
  const [ab, setAb] = useState(false);
  if (!faltaInstalar()) return null;
  if (ab) return <div style={{ position: 'fixed', inset: 0, zIndex: 70, overflowY: 'auto', background: '#12082A' }}><Instalar onPular={() => setAb(false)} /></div>;
  return <button onClick={() => setAb(true)} className="row" style={{ width: '100%', marginTop: 12, minHeight: 64, borderRadius: 20, padding: '10px 14px', gap: 12, textAlign: 'left', background: '#F5F04E', color: '#1A0B2E', border: 0 }}><img src="icon-192.png" alt="" style={{ width: 44, borderRadius: 12 }} /><span style={{ flex: 1 }}><b style={{ fontSize: 16 }}>Falta instalar o app</b><br /><span style={{ fontSize: 13 }}>Pela tela de início você recebe os avisos</span></span><b style={{ fontFamily: 'Unbounded', fontSize: 12 }}>INSTALAR ›</b></button>;
}
