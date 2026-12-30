import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { TEAMS } from '../lib/data.js';
import { useConfig, fmt } from '../lib/pontos.js';
// Só o Gohan (regra no banco: pode_inclusao). Não guarda qual é a condição, e o ponto da equipe sai sem nome.
export default function Inclusao() {
  const { p: v } = useConfig(); const [list, setList] = useState([]); const [ps, setPs] = useState([]); const [q, setQ] = useState(''); const [conf, setConf] = useState(null); const [msg, setMsg] = useState('');
  const load = () => supabase.rpc('ver_inclusao').then(({ data }) => setList(data || []));
  useEffect(() => { load(); supabase.from('profiles').select('id,full_name,team_id').eq('role', 'jovem').not('team_id', 'is', null).order('full_name').then(({ data }) => setPs(data || [])); }, []);
  const sem = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const muda = async (id, on) => { if (conf !== id) { setConf(id); return; } setConf(null); const { data, error } = await supabase.rpc('marcar_inclusao', { p_user: id, p_on: on }); setMsg(error ? 'Não deu pra salvar. Tenta de novo.' : data === 'pontuou' ? `Pronto! A equipe ganhou +${fmt(v.inclusao)}.` : data === 'espera_checkin' ? `Marcado. Os +${fmt(v.inclusao)} entram sozinhos no primeiro check-in.` : 'Desmarcado. O ponto da equipe saiu.'); setQ(''); load(); };
  const achou = q.trim().length > 1 ? ps.filter((p) => !list.some((l) => l.id === p.id) && sem(p.full_name).includes(sem(q))).slice(0, 6) : [];
  return <div className="stack"><h2 className="h2" style={{ margin: 0 }}>Inclusão</h2>
    <p className="muted" style={{ margin: 0 }}>Quando uma pessoa autista (TEA) ou cadeirante faz o primeiro check-in, a equipe dela ganha <b style={{ color: '#F5F04E' }}>+{fmt(v.inclusao)}</b>, uma vez só por pessoa.</p>
    <p className="card" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>Marque só se a pessoa sabe e concorda. Se ela tem menos de 18 anos, o responsável também precisa concordar. Só você vê esta lista e só você marca. No placar sai "Inclusão", sem o nome de ninguém. O lacinho colorido só aparece no app se a própria pessoa ligar, em Meu perfil.</p>
    <input className="field" aria-label="Procurar pessoa" placeholder="Digite o nome da pessoa" value={q} onChange={(e) => { setQ(e.target.value); setMsg(''); setConf(null); }} />
    {achou.map((p) => <button key={p.id} className="chip" style={{ height: 'auto', minHeight: 44, textAlign: 'left', borderRadius: 14 }} onClick={() => muda(p.id, true)}>{conf === p.id ? 'Toque de novo pra confirmar: ' : '+ '}{p.full_name} · {TEAMS[p.team_id]?.name}</button>)}
    {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
    {list.map((l) => <div key={l.id} className="card row"><span style={{ flex: 1 }}><b>{l.nome}</b><br /><span className="muted">{TEAMS[l.equipe]?.name} · {l.pontuou ? 'já pontuou' : 'esperando o check-in'}</span></span><button className="chip" onClick={() => muda(l.id, false)}>{conf === l.id ? 'Confirmar' : 'Tirar'}</button></div>)}
    {!list.length && <p className="muted" style={{ margin: 0 }}>Ninguém marcado ainda.</p>}</div>;
}
