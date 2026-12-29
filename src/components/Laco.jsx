import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
// Lacinho colorido do autismo. É informação de saúde: só aparece se a própria pessoa ligar no perfil dela.
export function useLacos() { const [l, setL] = useState([]); const load = () => supabase.rpc('lacos').then(({ data }) => setL(data || [])); useEffect(() => { load(); }, []); return [l, load]; }
export default function Laco({ t = 18 }) {
  const id = 'laco' + React.useId().replace(/:/g, '');
  return <svg width={t * 0.8} height={t} viewBox="0 0 40 50" role="img" aria-label="Lacinho do autismo" style={{ flexShrink: 0, overflow: 'visible' }}>
    <defs><linearGradient id={id + 'a'} gradientUnits="userSpaceOnUse" x1="4" y1="48" x2="34" y2="4"><stop offset="0" stopColor="#E5383B" /><stop offset=".28" stopColor="#FF9F1C" /><stop offset=".5" stopColor="#FFE14D" /><stop offset=".72" stopColor="#3FC26B" /><stop offset="1" stopColor="#2FA8F0" /></linearGradient>
      <linearGradient id={id + 'b'} gradientUnits="userSpaceOnUse" x1="36" y1="48" x2="6" y2="4"><stop offset="0" stopColor="#8E4DE8" /><stop offset=".35" stopColor="#F0529C" /><stop offset=".65" stopColor="#FF9F1C" /><stop offset="1" stopColor="#2FA8F0" /></linearGradient></defs>
    <path d="M34 47 L11 17 C7 11 11 4 20 4" fill="none" stroke={`url(#${id}b)`} strokeWidth="8" strokeLinejoin="round" />
    <path d="M20 4 C29 4 33 11 29 17 L6 47" fill="none" stroke="#12082A" strokeWidth="10.500" strokeLinejoin="round" />
    <path d="M19.500 4 C29 4 33 11 29 17 L6 47" fill="none" stroke={`url(#${id}a)`} strokeWidth="8" strokeLinejoin="round" /></svg>;
}
// No perfil da própria pessoa. Quem não está na lista de inclusão nem fica sabendo que existe.
export function MeuLaco({ onMuda }) {
  const [on, setOn] = useState(null); const [busy, setBusy] = useState(false); const [erro, setErro] = useState(false);
  useEffect(() => { supabase.rpc('meu_laco').then(({ data }) => setOn(data ?? null)); }, []);
  if (on === null) return null;
  const muda = async () => { setBusy(true); const { data, error } = await supabase.rpc('meu_laco', { p_on: !on }); setBusy(false); setErro(Boolean(error)); if (!error) { setOn(data); onMuda?.(); } };
  return <div className="card stack" style={{ marginTop: 12 }}><div className="row" style={{ gap: 14 }}><Laco t={44} /><span style={{ flex: 1 }}><b style={{ fontSize: 17 }}>Lacinho do autismo</b><br /><span className="muted">{on ? 'Está aparecendo do lado do seu nome, pra todo mundo que usa o app.' : 'Se você quiser, ele aparece do lado do seu nome, pra todo mundo que usa o app. Você liga e desliga quando quiser.'}</span></span></div>
    <button className={'btn' + (on ? ' ghost' : '')} disabled={busy} onClick={muda}>{busy ? 'SALVANDO...' : on ? 'Tirar o lacinho' : 'MOSTRAR O LACINHO'}</button>{erro && <p role="alert" style={{ margin: 0 }}>Não deu pra salvar. Tenta de novo.</p>}</div>;
}
