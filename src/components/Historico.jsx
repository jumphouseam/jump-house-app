import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
import { fmt, sinal } from '../lib/pontos.js';
import { ITENS } from '../lib/extras.js';
const TIPOS = [['', 'Tudo'], ['pontos', 'Pontos'], ['acessos', 'Acessos'], ['aprovacoes', 'Aprovações'], ['dados', 'Dados'], ['conteudo', 'Conteúdo']];
const COR = { pontos: '#F5F04E', acessos: '#FF8A7A', aprovacoes: '#7BE08A', dados: '#8FB1FF', conteudo: '#D9B8FF' };
const quando = (d) => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Manaus' }).replace(',', ' às');
// Transforma o que o banco guardou em texto de gente
function texto(v, nomes) {
  if (v == null || v === '') return '';
  if (v[0] === '[') { try { return JSON.parse(v).map((t, i) => `${i + 1}º ${TEAMS[t]?.name || t}`).join(', '); } catch (e) { return v; } }
  const m = v.match(/^([a-z0-9_]+)\|(-?[\d.]+)$/); if (m) return `${nomes[m[1]] || m[1]}: ${sinal(m[2])}`;
  if (/^\d+(\.\d+)?$/.test(v)) return `${fmt(v)} pontos`;
  return TEAMS[v]?.name || v;
}
export default function Historico({ campos = [] }) {
  const nomes = { ...Object.fromEntries(campos), ...Object.fromEntries(Object.entries(ITENS).map(([k, x]) => [k, x[1]])) };
  const [tipo, setTipo] = useState(''); const [list, setList] = useState(null); const [fim, setFim] = useState(false); const [err, setErr] = useState(false); const [n, setN] = useState(50);
  useEffect(() => { let vivo = true; let q = supabase.from('auditoria').select('*'); if (tipo) q = q.eq('tipo', tipo); q.order('id', { ascending: false }).limit(n).then(({ data, error }) => { if (!vivo) return; setErr(Boolean(error)); setList(data || []); setFim((data || []).length < n); }); return () => { vivo = false; }; }, [tipo, n]);
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>🔒 Só o Gohan e o pastor Helcio veem esta aba. Ninguém edita nem apaga o histórico pelo app.</p>
    <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{TIPOS.map(([k, l]) => <button key={k} aria-pressed={tipo === k} className={'chip' + (tipo === k ? ' on' : '')} onClick={() => { setN(50); setTipo(k); }}>{l}</button>)}</div>
    {err && <p>Não deu pra carregar agora. Tenta de novo.</p>}{!err && list?.length === 0 && <p className="muted">Nada registrado aqui ainda.</p>}
    {(list || []).map((x) => { const a = texto(x.antes, nomes); const d = texto(x.depois, nomes); const alvo = nomes[x.alvo] || TEAMS[x.alvo]?.name || x.alvo; return <div key={x.id} className="card" style={{ borderLeft: `5px solid ${COR[x.tipo]}`, padding: '12px 14px' }}><b style={{ fontSize: 15 }}>{x.autor_nome}</b><br /><span style={{ fontSize: 15 }}>{x.acao}{alvo ? <>: <b>{alvo}</b></> : ''}</span>
      {(a || d) && <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.5 }}>{a && d ? <>Antes: {a}<br />Depois: <b style={{ color: '#F5F04E' }}>{d}</b></> : a ? <>Era: {a}</> : <b style={{ color: '#F5F04E' }}>{d}</b>}</div>}<div className="muted" style={{ marginTop: 6, fontSize: 13 }}>{quando(x.em)}</div></div>; })}
    {list?.length > 0 && !fim && <button className="btn ghost" onClick={() => setN(n + 50)}>Ver mais antigos</button>}</div>;
}
