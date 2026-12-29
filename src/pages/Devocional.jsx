import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { useConfig, fmt } from '../lib/pontos.js';
import Nav from '../components/Nav.jsx';
import Confetti from '../components/Confetti.jsx';
export default function Devocional() {
  const { user, previa, profile } = useAuth(); const adm = ['admin', 'observador'].includes(profile?.role) && !profile?.team_id; const [abre, setAbre] = useState(null); const [busy, setBusy] = useState(false); const { p } = useConfig(); const [d, setD] = useState(undefined); const [ans, setAns] = useState({}); const [done, setDone] = useState(null); const [err, setErr] = useState(''); const [preso, setPreso] = useState(false);
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
    supabase.rpc('devocional_liberado').then(({ data: lib }) => { if (lib === false) { setPreso(true); return; }
    supabase.from('devotionals').select('*').eq('dev_date', today).maybeSingle().then(async ({ data }) => {
      setD(data || null);
      if (data && adm && !previa) { const { data: x } = await supabase.rpc('adm_painel'); if (x) { setAbre(x.comeca); if (x.devocional?.nota != null) setDone(Number(x.devocional.nota)); } } else if (data) { const { data: a } = await supabase.from('devotional_answers').select('score,answers').eq('user_id', user.id).eq('devotional_id', data.id).maybeSingle(); if (a) { setAns(Object.assign({}, a.answers)); setDone(Number(a.score)); } }
    }); });
  }, [user.id]);
  const send = async () => {
    const arr = d.questions.map((_, i) => ans[i] ?? -1);
    if (previa) { setDone((p.devocional * arr.filter((x, i) => x === d.questions[i].correct).length) / (d.questions.length || 1)); return; }
    if (busy) return; setBusy(true); setErr('');
    const { data, error } = await supabase.rpc(adm ? 'adm_devocional' : 'submit_devotional', { p_dev: d.id, p_answers: arr }); setBusy(false);
    if (error) setErr('Não deu pra enviar. Talvez você já tenha respondido hoje.'); else setDone(Number(data));
  };
  const x = d?.extras || {}; const qs = d?.questions || []; const respondeu = Object.keys(ans).length > 0; const hits = respondeu ? qs.filter((q, i) => ans[i] === q.correct).length : Math.round((done / (Number(p.devocional) || 1)) * qs.length); const cedo = adm && abre && Date.now() < Date.parse(abre);
  const Bloco = ({ t, children }) => <div className="card"><span className="tag" style={{ fontSize: 14 }}>{t}</span><div style={{ margin: '6px 0 0', fontSize: 15, lineHeight: 1.65, whiteSpace: 'pre-line' }}>{children}</div></div>;
  return (
    <div className="screen">
      {preso && <div className="stack" style={{ marginTop: 40, textAlign: 'center', alignItems: 'center' }}><span style={{ fontSize: 60 }} aria-hidden="true">🔒</span><h1 className="h1" style={{ fontSize: 26 }}>O devocional abre no culto</h1><p style={{ margin: 0, fontSize: 17, lineHeight: 1.55 }}>Vem pra Jump House e faz o seu primeiro check-in. Depois disso, tem devocional novo todo dia aqui, valendo ponto pra sua equipe.</p><div className="card" style={{ width: '100%', textAlign: 'left', lineHeight: 1.7 }}><b>Sábado:</b> check-in das 19h15 às 20h30<br /><b>Domingo:</b> check-in das 17h às 19h</div></div>}
      {d === null && <div className="stack" style={{ marginTop: 40, textAlign: 'center' }}><h1 className="h1">Devocional</h1><p className="muted">O devocional de hoje ainda não foi publicado. Volta mais tarde!</p></div>}
      {d && <div className="stack">
        <span className="tag">Devocional do dia</span><h1 className="h1" style={{ fontSize: 26 }}>{d.title}</h1>
        {d.verse_text && <div className="card" style={{ borderColor: '#F5F04E' }}><p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, fontStyle: 'italic' }}>"{d.verse_text}"</p><b className="tag" style={{ fontSize: 14 }}>{d.verse_ref}</b> <span className="muted" style={{ fontSize: 12 }}>Bíblia Livre</span></div>}
        {x.leitura && <p className="muted" style={{ margin: 0 }}>📖 Pra ler na sua Bíblia: <b style={{ color: '#F5F04E' }}>{x.leitura}</b></p>}
        {x.contexto && Bloco({ t: 'Entenda o contexto', children: x.contexto })}
        <p style={{ fontSize: 16, lineHeight: 1.7, whiteSpace: 'pre-line', margin: 0 }}>{d.body}</p>
        {x.pensar?.length > 0 && Bloco({ t: 'Pra pensar', children: x.pensar.map((q) => <p key={q} style={{ margin: '0 0 8px' }}>{q}</p>) })}
        {x.oracao && Bloco({ t: 'Ora comigo', children: x.oracao })}
        {d.challenge && <div className="card"><span className="tag" style={{ fontSize: 14 }}>Desafio do dia</span><p style={{ margin: '6px 0 0', lineHeight: 1.6 }}>{d.challenge}</p></div>}
        {done !== null ? <div className="card pop" style={{ textAlign: 'center', borderColor: '#F5F04E' }}>{done > 0 && <Confetti n={10} />}<h2 className="h2">Feito!</h2><p className="muted">Você acertou {hits} de {qs.length} e ganhou <b style={{ color: '#F5F04E' }}>+{fmt(done)} ponto{done === 1 ? '' : 's'}</b>. Volta amanhã!</p>{qs.map((q, i) => <div key={i} style={{ textAlign: 'left', marginTop: 14, fontSize: 14, lineHeight: 1.55 }}><b>{respondeu ? (ans[i] === q.correct ? '✅ ' : '❌ ') : ''}{q.q}</b><br /><span className="muted">Resposta: {q.options[q.correct]}{q.why ? `. ${q.why}` : ''}</span></div>)}</div> : cedo ? <div className="card" style={{ borderColor: '#F5F04E', fontSize: 16, lineHeight: 1.5 }}><b>As perguntas abrem sábado, 2 de janeiro.</b><br />A partir daí, cada devocional vale ponto no ranking dos ADMs.</div> : <>
          <h2 className="h2" style={{ marginTop: 8 }}>Responda e ganhe até {fmt(p.devocional)} ponto{Number(p.devocional) === 1 ? '' : 's'}</h2><p className="muted">Uma tentativa só. Cada acerto vale {fmt(p.devocional / (qs.length || 1))}.</p>
          {(d.questions || []).map((q, i) => <div key={i} className="card stack"><b>{i + 1}. {q.q}</b>{q.options.map((o, j) => <button key={j} className={'chip' + (ans[i] === j ? ' on' : '')} style={{ height: 'auto', minHeight: 44, borderRadius: 14, textAlign: 'left', padding: '10px 14px' }} onClick={() => setAns({ ...ans, [i]: j })}>{o}</button>)}</div>)}
          <button className="btn" disabled={busy || Object.keys(ans).length < (d.questions || []).length} onClick={send}>{busy ? 'ENVIANDO...' : 'ENVIAR RESPOSTAS'}</button>{err && <p className="muted">{err}</p>}</>}
      </div>}
      <Nav />
    </div>
  );
}
