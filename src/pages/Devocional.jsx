import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import Nav from '../components/Nav.jsx';
import Confetti from '../components/Confetti.jsx';
export default function Devocional() {
  const { user } = useAuth(); const [d, setD] = useState(undefined); const [ans, setAns] = useState({}); const [done, setDone] = useState(null); const [err, setErr] = useState('');
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
    supabase.from('devotionals').select('*').eq('dev_date', today).maybeSingle().then(async ({ data }) => {
      setD(data || null);
      if (data) { const { data: a } = await supabase.from('devotional_answers').select('score').eq('user_id', user.id).eq('devotional_id', data.id).maybeSingle(); if (a) setDone(Number(a.score)); }
    });
  }, [user.id]);
  const send = async () => {
    const arr = d.questions.map((_, i) => ans[i] ?? -1);
    const { data, error } = await supabase.rpc('submit_devotional', { p_dev: d.id, p_answers: arr });
    if (error) setErr('Não deu pra enviar. Talvez você já tenha respondido hoje.'); else setDone(Number(data));
  };
  return (
    <div className="screen">
      {d === null && <div className="stack" style={{ marginTop: 40, textAlign: 'center' }}><h1 className="h1">Devocional</h1><p className="muted">O devocional de hoje ainda não foi publicado. Volta mais tarde!</p></div>}
      {d && <div className="stack">
        <span className="tag">Devocional do dia</span><h1 className="h1" style={{ fontSize: 26 }}>{d.title}</h1>
        {d.verse_text && <div className="card" style={{ borderColor: '#F5F04E' }}><p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, fontStyle: 'italic' }}>"{d.verse_text}"</p><b className="tag" style={{ fontSize: 14 }}>{d.verse_ref}</b></div>}
        <p style={{ fontSize: 16, lineHeight: 1.7, whiteSpace: 'pre-line', margin: 0 }}>{d.body}</p>
        {d.challenge && <div className="card"><span className="tag" style={{ fontSize: 14 }}>Desafio do dia</span><p style={{ margin: '6px 0 0', lineHeight: 1.6 }}>{d.challenge}</p></div>}
        {done !== null ? <div className="card pop" style={{ textAlign: 'center', borderColor: '#F5F04E' }}>{done > 0 && <Confetti n={10} />}<h2 className="h2">Feito!</h2><p className="muted">Você acertou {Math.round(done / 0.25)} de 4 e ganhou <b style={{ color: '#F5F04E' }}>+{done} ponto{done === 1 ? '' : 's'}</b>. Volta amanhã!</p></div> : <>
          <h2 className="h2" style={{ marginTop: 8 }}>Responda e ganhe até 1 ponto</h2><p className="muted">Uma tentativa só. Cada acerto vale 0,25.</p>
          {(d.questions || []).map((q, i) => <div key={i} className="card stack"><b>{i + 1}. {q.q}</b>{q.options.map((o, j) => <button key={j} className={'chip' + (ans[i] === j ? ' on' : '')} style={{ height: 'auto', minHeight: 44, borderRadius: 14, textAlign: 'left', padding: '10px 14px' }} onClick={() => setAns({ ...ans, [i]: j })}>{o}</button>)}</div>)}
          <button className="btn" disabled={Object.keys(ans).length < (d.questions || []).length} onClick={send}>ENVIAR RESPOSTAS</button>{err && <p className="muted">{err}</p>}</>}
      </div>}
      <Nav />
    </div>
  );
}
