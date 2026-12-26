import React, { useEffect, useRef } from 'react';
export const quando = (d) => { const f = (x) => x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Manaus' }); const x = new Date(d); return `${f(x) === f(new Date()) ? 'Hoje' : f(x)}, por volta das ${Number(x.toLocaleString('en-US', { hour: '2-digit', hour12: false, timeZone: 'America/Manaus' })) % 24}h`; };
// Balões da conversa. "eu" diz de que lado fica quem está olhando.
export default function Conversa({ msgs, eu, outro }) {
  const fim = useRef(null); const n = msgs.length;
  useEffect(() => { fim.current?.scrollIntoView({ block: 'nearest' }); }, [n]);
  return <div className="stack" style={{ gap: 10 }} role="log" aria-live="polite">{msgs.map((m) => { const meu = m.de === eu; return <div key={m.id} style={{ alignSelf: meu ? 'flex-end' : 'flex-start', maxWidth: '86%', padding: '12px 14px', borderRadius: 20, borderBottomRightRadius: meu ? 6 : 20, borderBottomLeftRadius: meu ? 20 : 6, background: meu ? '#F5F04E' : '#3A1A70', color: meu ? '#1A0B2E' : '#fff' }}><b style={{ fontSize: 13 }}>{m.nome || (meu ? 'Você' : outro)}</b><p style={{ margin: '4px 0', fontSize: 16, lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.texto}</p><span style={{ fontSize: 12, opacity: 0.8 }}>{quando(m.hora)}</span></div>; })}<div ref={fim} /></div>;
}
