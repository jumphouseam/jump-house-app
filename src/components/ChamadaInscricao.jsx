import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS } from '../lib/data.js';
// Promoção da inscrição do Acamp: tela cheia uma vez por dia, até 31/12/2026.
const FIM = Date.parse('2026-12-31T23:59:59-04:00'); const COTA = 20; const COMPLETA = 40;
export const LINK_INSCRICAO = ''; // link ou WhatsApp de quem recebe as inscrições
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
const chave = () => `jh_inscricao_${hoje()}`;
export const mostraInscricao = () => { if (Date.now() > FIM) return false; try { return !localStorage.getItem(chave()); } catch (x) { return true; } };
function falta(teams, id) {
  const l = [...teams].sort((a, b) => b.total - a.total); const i = l.findIndex((x) => x.id === id); if (i < 0) return null;
  if (i === 0) { const d = l[0].total - l[1].total; return <>Sua equipe lidera, mas {['jacare', 'camaleao'].includes(l[1].id) ? 'o' : 'a'} {TEAMS[l[1].id].name} precisa só de <b>{Math.floor(d / COMPLETA) + 1} {Math.floor(d / COMPLETA) ? 'inscrições completas' : 'inscrição completa'}</b> pra passar.</>; }
  const n = Math.floor((l[0].total - l[i].total) / COMPLETA) + 1; return <>Sua equipe está em <b>{i + 1}º lugar</b>. Com <b>{n} {n > 1 ? 'inscrições completas' : 'inscrição completa'}</b>, ela assume a liderança.</>;
}
const Bloco = ({ n, t, forte }) => <div style={{ borderRadius: 22, padding: '14px 6px 12px', background: forte ? '#FFE94A' : '#3A0508', color: forte ? '#3A0508' : '#FFE94A', border: '3px solid #FFE94A', textAlign: 'center' }}><div style={{ fontWeight: 800, fontSize: 16 }}>{t}</div><div style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 56, lineHeight: 1.05, letterSpacing: '-.05em' }}>+{n}</div><div style={{ fontWeight: 700, fontSize: 15 }}>pontos por inscrito</div></div>;
export default function ChamadaInscricao({ onSair }) {
  const { profile } = useAuth(); const [teams, setTeams] = useState(null);
  useEffect(() => { supabase.from('ranking_equipes').select('*').then(({ data }) => setTeams((data || []).map((x) => ({ ...x, total: Number(x.total) })))); }, []);
  const sai = () => { try { localStorage.setItem(chave(), '1'); } catch (x) {} onSair(); };
  const dias = Math.round((Date.parse('2026-12-31T12:00:00Z') - Date.parse(`${hoje()}T12:00:00Z`)) / 864e5);
  return <div role="dialog" aria-modal="true" aria-label="Que comecem os jogos: promoção da inscrição do Acamp" style={{ position: 'fixed', inset: 0, zIndex: 70, overflowY: 'auto', background: '#8E0F12' }}>
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, minHeight: 700, background: 'repeating-conic-gradient(from 0deg at 50% 43%, #F0501A 0deg 9deg, #D8300F 9deg 18deg)' }} /><div aria-hidden="true" style={{ position: 'absolute', inset: 0, minHeight: 700, background: 'radial-gradient(60% 34% at 50% 43%,rgba(255,214,60,.95),rgba(255,150,30,.35) 60%,transparent 100%),linear-gradient(180deg,rgba(90,5,10,.55),transparent 30%,transparent 48%,#5A050A 66%)' }} />
    <div style={{ position: 'relative', minHeight: '100%', maxWidth: 460, margin: '0 auto', display: 'flex', flexDirection: 'column', textAlign: 'center', color: '#FFFDF6', padding: 'calc(14px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))' }}>
      <button onClick={sai} aria-label="Fechar" style={{ alignSelf: 'flex-end', width: 44, height: 44, borderRadius: '50%', border: 0, background: '#3A0508', color: '#fff', fontSize: 22, lineHeight: 1 }}>✕</button>
      <div className="pop" style={{ margin: 'auto 0', paddingTop: 'clamp(0px, calc(100dvh - 700px), 14px)', position: 'relative', top: 'clamp(-34px, calc((100dvh - 800px) * .4 - 14px), 0px)' }}><div style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 'min(6.2vw,28px)' }}>QUE COMECEM</div><div style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 'min(13.2vw,60px)', lineHeight: 1, letterSpacing: '-.05em', color: '#FFE94A', textShadow: '0 5px 0 #3A0508' }}>OS JOGOS</div></div>
      <img className="pop" src="img/grupo.webp" alt="Os mascotes das quatro equipes" style={{ display: 'block', width: 'calc(100% + 30px)', maxWidth: 'none', margin: 'auto -15px -14px', paddingTop: 12 }} />
      <div style={{ position: 'relative', background: '#3A0508', borderRadius: 18, padding: '11px 12px', fontWeight: 800, fontSize: 18, lineHeight: 1.25 }}>Se inscreva no Acamp até 31/12<br /><span style={{ color: '#FFE94A' }}>e a sua equipe dispara no placar</span></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}><Bloco n={COTA} t="Pagou por cota" /><Bloco n={COMPLETA} t="Pagou completo" forte /></div>
      <p style={{ margin: '12px 4px', fontSize: 16.500, lineHeight: 1.4 }}>{teams && profile.team_id ? falta(teams, profile.team_id) : 'É a chance das equipes fazerem uma reviravolta.'}</p>
      {LINK_INSCRICAO && <a className="btn" href={LINK_INSCRICAO} target="_blank" rel="noopener noreferrer" style={{ background: '#FFE94A', color: '#3A0508', marginBottom: 8 }}>QUERO ME INSCREVER</a>}
      <button className="btn ghost" style={{ background: 'transparent', color: '#FFFDF6', borderColor: '#FFE94A' }} onClick={sai}>{dias <= 0 ? 'Entrar no app (é hoje!)' : dias === 1 ? 'Entrar no app (acaba amanhã)' : `Entrar no app (faltam ${dias} dias)`}</button></div></div>;
}
