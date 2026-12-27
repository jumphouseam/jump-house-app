import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { ICONES } from './Medalha.jsx';
// Selo de quem lidera uma das quatro equipes. Vem do cargo gravado no banco; só administrador geral dá ou tira.
export const CARGO_LIDER = 'Líder de equipe';
export function useLideres() {
  const [l, setL] = useState([]);
  const load = () => supabase.rpc('lideres_equipe').then(({ data }) => setL(data || []));
  useEffect(() => { load(); }, []);
  return [l, load];
}
export default function SeloLider({ mini }) {
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: mini ? 3 : 7, flexShrink: 0, padding: mini ? '2px 7px 2px 5px' : '8px 16px 8px 12px', borderRadius: 999, background: 'linear-gradient(135deg,#FFF3B0,#F2C230 45%,#D99A1C 75%,#FFE27A)', color: '#1A0B2E', fontWeight: 800, fontSize: mini ? 11 : 15, lineHeight: 1.2, boxShadow: mini ? 'none' : '0 4px 14px rgba(242,194,48,.4)' }}>
    <svg width={mini ? 11 : 19} height={mini ? 11 : 19} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONES.escudo[1]} /></svg>{mini ? 'LÍDER' : 'Líder de equipe'}</span>;
}
