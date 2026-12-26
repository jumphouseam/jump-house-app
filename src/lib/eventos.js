import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
const d = (s) => new Date(s + 'T12:00:00Z');
const f = (s, o) => d(s).toLocaleDateString('pt-BR', { timeZone: 'UTC', ...o });
export const dia = (e) => f(e.data, { day: '2-digit' });
export const mes = (e) => f(e.data, { month: 'short' }).replace('.', '').toUpperCase();
export const quando = (e) => (e.data_fim && e.data_fim !== e.data ? `${f(e.data, { day: 'numeric', month: 'long' })} a ${f(e.data_fim, { day: 'numeric', month: 'long' })}` : f(e.data, { weekday: 'long', day: 'numeric', month: 'long' })) + (e.hora ? `, às ${e.hora.slice(0, 5).replace(':', 'h').replace('h00', 'h')}` : '');
export const faltam = (e) => { const n = Math.round((d(e.data) - d(hoje())) / 864e5); return acabou(e) ? 'Já rolou' : n < 0 ? 'Acontecendo' : n === 0 ? 'É hoje' : n === 1 ? 'É amanhã' : `Faltam ${n} dias`; };
// Fim do evento: o horário do último dia ou, sem horário, o fim desse dia (Manaus é UTC-4). O pôster sai 24 horas depois.
const fim = (e) => new Date(`${e.data_fim || e.data}T${e.hora ? e.hora.slice(0, 5) + ':00' : '23:59:59'}-04:00`).getTime();
export const acabou = (e) => Date.now() > fim(e) && hoje() > (e.data_fim || e.data);
const some = (e) => Date.now() >= fim(e) + 864e5;
export function useEventos() {
  const [list, setList] = useState(null); const [err, setErr] = useState(false);
  const reload = useCallback(() => supabase.from('eventos').select('*').order('data', { ascending: true }).then(({ data, error }) => { setErr(Boolean(error)); if (!error) setList((data || []).filter((e) => !some(e)).sort((a, b) => acabou(a) - acabou(b))); }), []);
  useEffect(() => { reload(); }, [reload]);
  return { list, err, reload };
}
