import React, { useEffect, useState } from 'react';
import { vistas } from '../lib/abertura.js';
import { acabou, faltam, quando, useEventos } from '../lib/eventos.js';
import { ChamadaTroca } from './TrocaEquipe.jsx';
import ChamadaInscricao, { mostraInscricao } from './ChamadaInscricao.jsx';
import { fmt, hora, useConfig } from '../lib/pontos.js';
// Chamada de evento em tela cheia: aparece toda vez que o app abre, até o evento acabar.
const CORES = ['#D9A21B', '#C48A12', '#E3B94A', '#D9A21B', '#C99524'];
const Fogo = ({ x, y, r, c, n = 16, d = 0 }) => <g transform={`translate(${x} ${y})`}><g className="fogo" style={{ animationDelay: `${d}s` }}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, l = i % 2 ? r : r * 0.74, u = [Math.cos(a), Math.sin(a)]; return <g key={i}><line x1={u[0] * l * 0.3} y1={u[1] * l * 0.3} x2={u[0] * l * 0.86} y2={u[1] * l * 0.86} stroke={c} strokeWidth="2.600" strokeLinecap="round" /><circle cx={u[0] * l} cy={u[1] * l} r="3" fill={c} /></g>; })}</g></g>;
export default function Chamada({ e, pontos, link, janela, onSair, onMsg }) {
  const [foi, setFoi] = useState(false);
  useEffect(() => { const esc = (k) => k.key === 'Escape' && onSair(); window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onSair]);
  const chama = async () => {
    const text = `Bora virar o ano juntos! 🎆 ${e.titulo}: ${quando(e)}${e.local ? `, no ${e.local}` : ''}. Fazendo o check-in no app, vale ${fmt(pontos)} pontos pra equipe!`;
    try { if (navigator.share) await navigator.share({ text: `${text} ${link}` }); else { await navigator.clipboard.writeText(`${text} ${link}`); onMsg?.('Convite copiado!'); } setFoi(true); } catch (x) {}
  };
  const [a, ...resto] = e.titulo.split(' '); const fim = resto.pop();
  return <div role="dialog" data-chamada="1" aria-modal="true" aria-label={e.titulo} style={{ position: 'fixed', inset: 0, zIndex: 70, overflowY: 'auto', background: 'linear-gradient(180deg,#FFFFFF 0%,#FFFEFA 36%,#FAEDCB 56%,#F1D898 70%,#FFFBF0 84%,#FFFFFF 100%)' }}>
    <style>{'@keyframes fogo{0%{transform:scale(.15);opacity:0}18%{opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(1.06);opacity:.55}}.fogo{animation:fogo 2.6s ease-out infinite alternate}@media (prefers-reduced-motion:reduce){.fogo{animation:none}}'}</style>
    <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 420 }}>
      <Fogo x={62} y={96} r={58} c={CORES[0]} n={18} /><Fogo x={332} y={74} r={52} c={CORES[2]} d={0.5} /><Fogo x={196} y={46} r={36} c={CORES[1]} n={14} d={0.9} /><Fogo x={352} y={330} r={30} c={CORES[3]} n={14} d={0.3} /><Fogo x={38} y={338} r={28} c={CORES[4]} n={14} d={0.7} /></svg>
    <div style={{ position: 'relative', minHeight: '100%', maxWidth: 460, margin: '0 auto', display: 'flex', flexDirection: 'column', textAlign: 'center', padding: 'calc(14px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))' }}>
      <button onClick={onSair} aria-label="Fechar" style={{ alignSelf: 'flex-end', width: 44, height: 44, borderRadius: '50%', border: 0, background: '#3A2705', color: '#fff', fontSize: 22, lineHeight: 1 }}>✕</button>
      <div className="pop" style={{ marginTop: 'clamp(20px, calc((100dvh - 680px) * .3 + 20px), 70px)' }}>
        <div style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 25, color: '#3A2705', textTransform: 'uppercase' }}>{a} {resto.join(' ')}</div>
        <div style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 'min(17.500vw,82px)', lineHeight: 1, letterSpacing: '-.045em', textTransform: 'uppercase', background: 'linear-gradient(180deg,#E9BC45 5%,#C48A12 40%,#8A5A05 58%,#D9A21B 96%)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'none' }}>{fim}</div>
        <div style={{ marginTop: 10, fontSize: 18, fontWeight: 700, color: '#3A2705' }}>{quando(e).replace(/^./, (c) => c.toUpperCase())}{e.local && <><br />{e.local}</>}</div>
        <div style={{ marginTop: 4, fontFamily: 'Big Shoulders Display', fontWeight: 800, fontSize: 21, letterSpacing: '.05em', color: '#8A5A05', textTransform: 'uppercase' }}>{faltam(e)}</div></div>
      <div style={{ position: 'relative', marginTop: 'auto', paddingTop: 14 }}>
        <img src="img/virada.webp" alt="Os mascotes das quatro equipes de branco e dourado" style={{ display: 'block', width: 'calc(100% + 36px)', maxWidth: 'none', margin: '0 -18px', WebkitMaskImage: 'linear-gradient(#000 84%,transparent)', maskImage: 'linear-gradient(#000 84%,transparent)' }} />
        <div style={{ position: 'relative', marginTop: 'clamp(-76px, calc((100dvh - 680px) * .5 - 76px), -26px)', padding: '14px 16px', borderRadius: 24, background: 'linear-gradient(120deg,#C48A12,#F4D06F 45%,#E3B03A 75%,#C48A12)', color: '#2A1B02', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 10px 24px rgba(90,58,5,.35)' }}><b style={{ fontFamily: 'Unbounded', fontWeight: 900, fontSize: 46, lineHeight: 1, letterSpacing: '-.04em' }}>+{fmt(pontos)}</b><span style={{ textAlign: 'left', fontWeight: 800, fontSize: 18, lineHeight: 1.2 }}>pontos no check-in{janela && <><br />{janela}</>}</span></div>
        <p style={{ margin: '16px 0 12px', fontFamily: 'Unbounded', fontWeight: 800, fontSize: 19, color: '#3A2705' }}>Chama toda a sua equipe!</p>
        <button className="btn" style={{ background: '#3A2705', color: '#FFE9AE' }} onClick={chama}>{foi ? 'CHAMAR MAIS GENTE' : 'CHAMAR A GALERA'}</button><button className="btn ghost" style={{ marginTop: 8, background: 'transparent', color: '#3A2705', borderColor: '#8A5A05' }} onClick={onSair}>Entrar no app</button></div>
    </div></div>;
}
// Confere a hora a cada 20 segundos e quando a pessoa volta pro app: chamada vencida sai sozinha, mesmo com o app aberto.
function useRelogio() { const [, bate] = useState(0); useEffect(() => { const f = () => bate((n) => n + 1); const t = setInterval(f, 20000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); }; }, []); }
// Com horário de check-in, a chamada sai quando o check-in fecha; sem ele, no fim do dia do evento.
const FIM = { brinquedos: Date.parse('2027-01-02T21:00:00-04:00') };
const passou = (e, cfg) => acabou(e) || Date.now() > FIM[e.arte] || (cfg?.evento?.nome === e.titulo && Date.now() > Date.parse(cfg.evento.fim));
// Ação dos brinquedos: duas artes, a do convite e a do que vale. Sai quando a entrega acaba.
const TELAS = [{ img: 'brinquedos3', bg: 'linear-gradient(#EB6D04 79.17%,#4A1C17 79.17%)', fim: '#4A1C17', alt: 'Deu a louca no Big Boss! Cada brinquedo funcional vale 5 pontos. Sábado, das 18h às 21h, na sala do Social MIR. Os pais podem e devem doar! Sem limite: quanto mais doar, mais a sua equipe pontua no Acamp.' }, { img: 'brinquedos2', bg: 'linear-gradient(#FDE54E 51.3%,#503A24 51.3%)', fim: '#503A24', alt: 'Vale 5 pontos: brinquedo inteiro, completo, limpo e seguro. Se usa pilha, vem com pilha e ligando. Não vale: brinde de festa ou chaveiro; quebrado, sujo ou faltando peça; peça solta ou arma de brinquedo.' }];
function ChamadaBrinquedos({ e, onSair }) {
  const [n, setN] = useState(0); const t = TELAS[n]; const claro = { background: '#FFE14D', color: '#4A1C17' }; const vazado = { marginTop: 8, background: 'transparent', color: '#FFFDF6', borderColor: '#FFE14D' };
  return <div role="dialog" data-chamada="1" aria-modal="true" aria-label={e.titulo} style={{ position: 'fixed', inset: 0, zIndex: 70, overflowY: 'auto', background: t.fim }}>
    <button onClick={onSair} aria-label="Fechar" style={{ position: 'fixed', top: 'calc(12px + env(safe-area-inset-top))', right: 14, width: 44, height: 44, borderRadius: '50%', border: 0, background: '#4A1C17', color: '#fff', fontSize: 22, lineHeight: 1, zIndex: 1 }}>✕</button>
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: t.bg }}><img src={`img/${t.img}.webp`} alt={t.alt} width="1080" height="1920" style={{ display: 'block', height: 'auto', width: 'min(100vw, calc((100dvh - 136px - env(safe-area-inset-bottom)) * .5625))', margin: '0 auto' }} /></div>
      <div style={{ width: '100%', maxWidth: 440, margin: 'auto auto 0', padding: '4px 18px calc(14px + env(safe-area-inset-bottom))' }}>
        <button className="btn" style={claro} onClick={() => (n ? onSair() : setN(1))}>{n ? 'ENTRAR NO APP' : 'VER O QUE VALE'}</button><button className="btn ghost" style={vazado} onClick={() => (n ? setN(0) : onSair())}>{n ? 'Voltar' : 'Entrar no app'}</button></div></div></div>;
}
// Ordem: virada, brinquedos, promoção da inscrição, troca de equipe.
function Depois() { const [insc, setInsc] = useState(mostraInscricao); return insc && mostraInscricao() ? <ChamadaInscricao onSair={() => setInsc(false)} /> : <ChamadaTroca />; }
// Toda vez que o app abre, na tela inicial do jovem e no painel dos administradores.
export function ChamadaDoDia({ link, onMsg }) {
  const { list } = useEventos(); const { s: cfg, p } = useConfig(); useRelogio(); const [, viu] = useState(0); if (!list || !cfg) return null;
  const acha = (arte) => !vistas[arte] && list.find((x) => x.arte === arte && !passou(x, cfg)); const e = acha('virada'); const b = !e && acha('brinquedos'); const fecha = (arte) => { vistas[arte] = true; viu((n) => n + 1); };
  if (b) return <ChamadaBrinquedos e={b} onSair={() => fecha('brinquedos')} />; if (!e) return <Depois />;
  return <Chamada e={e} pontos={p.presenca_evento} link={link} onMsg={onMsg} janela={cfg?.evento?.nome === e.titulo ? `das ${hora(cfg.evento.inicio)} às ${hora(cfg.evento.fim)}` : null} onSair={() => fecha('virada')} />;
}
