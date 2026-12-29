import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';
// Valores da pontuação: ficam no banco (settings.pontos) e os admins mudam no painel.
export const PADRAO = { presenca_jump: 10, presenca_evento: 10, presenca_domingo: 5, celula: 20, devocional: 1, inclusao: 50, nova_vida_g1: 15, nova_vida_g2: 3, nova_vida_g3: 2, presenca_g1: 5, presenca_g2: 2, presenca_g3: 1, podio_1: 25, podio_2: 10, podio_3: 5, podio_4: 3, extra_grito: 50, extra_organizacao: 30, extra_pontualidade: 10, extra_espirito: 50, extra_limpeza: 50, extra_surpresa: 50, pen_atraso: 20, pen_arbitragem: 50, pen_linguagem: 20, pen_trapaca: 100, pen_escalacao: 50 };
export const fmt = (n) => Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const sinal = (n) => (Number(n) < 0 ? '−' : '+') + fmt(Math.abs(Number(n)));
export function useConfig(ms = 0) {
  const [s, setS] = useState(null);
  const load = useCallback(() => supabase.from('settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => { if (data) setS(data); }), []);
  useEffect(() => { load(); if (!ms) return undefined; const t = setInterval(load, ms); return () => clearInterval(t); }, [load, ms]);
  return { s, p: { ...PADRAO, ...(s?.pontos || {}) }, reload: load };
}
export const eventoAberto = (s, now = Date.now()) => (s?.evento && now >= Date.parse(s.evento.inicio) && now <= Date.parse(s.evento.fim) ? s.evento : null);
const dia = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
export const eventoMaisTarde = (s, now = Date.now()) => (s?.evento && now < Date.parse(s.evento.inicio) && dia(now) === dia(s.evento.inicio) ? s.evento : null);
export const eventoFuturo = (s, now = Date.now()) => (s?.evento && now < Date.parse(s.evento.inicio) ? s.evento : null);
export const hora = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Manaus' }).replace(':', 'h').replace('h00', 'h');
