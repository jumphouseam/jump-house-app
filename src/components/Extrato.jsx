import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
import { fmt, sinal } from '../lib/pontos.js';
import { ITENS } from '../lib/extras.js';
const M = {
  ...ITENS,
  exemplo: ['🎬', 'Pontos de demonstração'],
  antes_do_app: ['🏅', 'Pontos de antes do app'],
  doacao_alimentos: ['🥫', 'Doação de alimentos'], animacao: ['🎉', 'Animação da equipe'], ajuda_alimentos: ['📦', 'Ajuda pra carregar os alimentos'],
  inclusao: ['💙', 'Inclusão'], inscricao: ['🏕️', 'Inscrição no Acamp'],
  presenca_jump: ['📸', 'Presença na Jump House'], presenca_domingo: ['⛪', 'Culto de domingo'], presenca_evento: ['🎆', 'Culto da Virada'], devocional: ['📖', 'Devocional'], celula: ['🏠', 'Célula realizada'], prova: ['🏆', 'Provas do Acamp Games'],
  nova_vida_g1: ['🔥', 'Nova vida: convidou'], nova_vida_g2: ['🔥', 'Nova vida: convidado do convidado'], nova_vida_g3: ['🔥', 'Nova vida: 3ª geração'],
  presenca_g1: ['🤝', 'Presença de quem convidou'], presenca_g2: ['🤝', 'Presença: 2ª geração'], presenca_g3: ['🤝', 'Presença: 3ª geração']
};
const nome = (r) => M[r] || ['★', 'Outros pontos'];
const data = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Manaus' });
// De onde vêm os pontos de uma pessoa ou de uma equipe
export default function Extrato({ alvo, onClose }) {
  const time = Boolean(TEAMS[alvo.id]); const T = TEAMS[alvo.team_id];
  const [soma, setSoma] = useState(null); const [ult, setUlt] = useState([]); const [err, setErr] = useState(false);
  useEffect(() => {
    let vivo = true;
    supabase.rpc('resumo_pontos', time ? { p_team: alvo.id } : { p_user: alvo.id }).then(({ data: d, error }) => { if (!vivo) return; if (error) setErr(true); else setSoma(d || []); });
    supabase.from('points').select('id,amount,reason,ref_id,created_at').eq(time ? 'team_id' : 'user_id', alvo.id).order('created_at', { ascending: false }).limit(15).then(async ({ data: d }) => {
      const ids = [...new Set((d || []).filter((x) => x.reason === 'prova' && /^\d+$/.test(x.ref_id || '')).map((x) => Number(x.ref_id)))];
      const { data: pv } = ids.length ? await supabase.from('provas').select('id,title').in('id', ids) : { data: [] };
      const t = Object.fromEntries((pv || []).map((x) => [String(x.id), x.title]));
      if (vivo) setUlt((d || []).map((x) => ({ ...x, titulo: x.reason === 'prova' && t[x.ref_id] ? t[x.ref_id] : nome(x.reason)[1] })));
    });
    const esc = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', esc); const o = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { vivo = false; window.removeEventListener('keydown', esc); document.body.style.overflow = o; };
  }, [alvo.id]);
  const tot = (soma || []).reduce((a, x) => a + Number(x.total), 0);
  const base = (soma || []).reduce((a, x) => a + Math.abs(Number(x.total)), 0) || 1;
  return <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 45, background: 'rgba(8,2,20,.75)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
    <div role="dialog" aria-modal="true" aria-label={`Pontos de ${alvo.full_name || 'Sem nome'}`} onClick={(e) => e.stopPropagation()} className="fade stack" style={{ width: '100%', maxWidth: 480, maxHeight: '86dvh', overflowY: 'auto', background: '#1A0B2E', borderTop: `4px solid ${T?.texto || '#F5F04E'}`, borderRadius: '26px 26px 0 0', padding: '18px 16px calc(24px + env(safe-area-inset-bottom))' }}>
      <div className="row" style={{ alignItems: 'flex-start' }}><span style={{ flex: 1, minWidth: 0 }}><span className="tag" style={{ fontSize: 14 }}>De onde vêm os pontos</span><br /><b style={{ fontFamily: 'Unbounded', fontSize: 20, lineHeight: 1.2 }}>{alvo.full_name || 'Sem nome'}</b><br /><span className="muted">{time ? 'Membros + provas' : T ? <b style={{ color: T.texto }}>Equipe {T.name}</b> : 'Sem equipe'}</span></span><button className="chip" onClick={onClose}>Fechar</button></div>
      {err && <p className="muted">Não deu pra carregar agora. Fecha e tenta de novo.</p>}
      {!err && !soma && <p className="muted">Carregando...</p>}
      {soma && <>
        <div className="card row" style={{ justifyContent: 'space-between', borderColor: '#F5F04E' }}><b>Total</b><b style={{ fontFamily: 'Unbounded', fontSize: 26, color: '#F5F04E' }}>{fmt(tot)}</b></div>
        {!soma.length && <p className="muted">Ainda não tem ponto por aqui.</p>}
        {soma.map((x) => <div key={x.reason} className="card" style={{ padding: '12px 14px' }}><div className="row"><span style={{ fontSize: 24 }} aria-hidden="true">{nome(x.reason)[0]}</span><span style={{ flex: 1 }}><b style={{ fontSize: 15 }}>{nome(x.reason)[1]}</b><br /><span className="muted" style={{ fontSize: 12 }}>{Number(x.vezes)} {Number(x.vezes) === 1 ? 'vez' : 'vezes'}</span></span><b style={{ fontFamily: 'Unbounded', color: '#F5F04E' }}>{sinal(x.total)}</b></div><div className="bar" style={{ height: 6, marginTop: 8 }}><div style={{ width: `${(Math.abs(Number(x.total)) / base) * 100}%`, background: Number(x.total) < 0 ? '#FF8A7A' : T?.texto || '#F5F04E' }} /></div></div>)}
        {ult.length > 0 && <><b style={{ marginTop: 6 }}>Últimos pontos</b>{ult.map((x) => <div key={x.id} className="row" style={{ fontSize: 14, borderBottom: '1px solid rgba(200,170,255,.15)', paddingBottom: 8 }}><span className="muted" style={{ width: 44 }}>{data(x.created_at)}</span><span style={{ flex: 1 }}>{x.titulo}</span><b style={{ color: '#F5F04E' }}>{sinal(x.amount)}</b></div>)}</>}
        {!time && T && <p className="muted" style={{ margin: 0, fontSize: 13 }}>Os pontos das provas, os extras e as penalidades do Acamp vão pra equipe. Pra ver, toca na equipe no ranking.</p>}
      </>}
    </div></div>;
}
