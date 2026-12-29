import InscricoesAcamp from '../components/InscricoesAcamp.jsx';
import { PedidosTroca, useTrocas } from '../components/TrocaEquipe.jsx';
import { ChamadaDoDia } from '../components/Chamada.jsx';
import Inclusao from '../components/Inclusao.jsx';
import FotosCheckin from '../components/FotosCheckin.jsx';
import { ChamadaAreaAdm } from './AreaAdm.jsx';
import { CARGO_LIDER, useLideres } from '../components/SeloLider.jsx';
import { useOcupado } from '../lib/atualiza.js';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import MeuEspaco from '../components/MeuEspaco.jsx';
import { useAuth } from '../lib/auth.jsx';
import { TEAMS, TEM_MEDALHAS, TEM_SQUADS } from '../lib/data.js';
import Extrato from '../components/Extrato.jsx';
import Squads, { MinhaEscala } from '../components/Squads.jsx';
import Medalhas from '../components/Medalhas.jsx';
import Grupos from '../components/Grupos.jsx';
import SacEquipe, { QuemResponde, useSac } from '../components/SacEquipe.jsx';
import Historico from '../components/Historico.jsx';
import Extras from '../components/Extras.jsx';
import { EXTRAS, PENAS } from '../lib/extras.js';
import { PedidosAjuda, usePedidos } from '../components/AjudaCheckin.jsx';
import LigarAvisos from '../components/LigarAvisos.jsx';
import { useEventos, quando } from '../lib/eventos.js';
import { MODALIDADES } from '../lib/acamp.js';
import { PADRAO, hora, useConfig } from '../lib/pontos.js';

function LideresEquipe() {
  const [lids, load] = useLideres(); const [ps, setPs] = useState([]); const [q, setQ] = useState(''); const [conf, setConf] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('profiles').select('id,full_name,team_id').eq('role', 'jovem').not('team_id', 'is', null).order('full_name').then(({ data }) => setPs(data || [])); }, []);
  const sem = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const muda = async (p, on) => { if (conf !== p.id) { setConf(p.id); return; } setConf(null); const { error } = await supabase.rpc('definir_cargo', { p_user: p.id, p_cargo: on ? CARGO_LIDER : '' }); setMsg(error ? 'Não deu pra salvar.' : on ? 'Selo entregue!' : 'Selo retirado.'); setQ(''); load(); };
  const achou = q.trim().length > 1 ? ps.filter((p) => !lids.some((l) => l.id === p.id) && sem(p.full_name).includes(sem(q))).slice(0, 6) : [];
  return <><h2 className="h2" style={{ margin: 0 }}>Líderes das equipes</h2><p className="muted" style={{ margin: 0 }}>Quem está aqui aparece com o selo dourado no perfil e no ranking.</p>
    {Object.values(TEAMS).map((t) => <div key={t.id} className="card stack" style={{ gap: 8 }}><b style={{ color: t.texto }}>{t.name}</b>{lids.filter((l) => l.equipe === t.id).map((l) => <div key={l.id} className="row"><Link to={`/perfil/${l.id}`} style={{ flex: 1, color: '#fff', fontWeight: 700 }}>{l.nome}</Link><button className="chip" onClick={() => muda(l, false)}>{conf === l.id ? 'Confirmar' : 'Tirar selo'}</button></div>)}{!lids.some((l) => l.equipe === t.id) && <span className="muted">Ninguém ainda.</span>}</div>)}
    <input className="field" aria-label="Procurar jovem" placeholder="Digite um nome pra dar o selo" value={q} onChange={(e) => { setQ(e.target.value); setMsg(''); }} />{achou.map((p) => <button key={p.id} className="chip" style={{ height: 'auto', minHeight: 44, textAlign: 'left', borderRadius: 14 }} onClick={() => muda(p, true)}>{conf === p.id ? 'Toque de novo pra confirmar: ' : '+ '}{p.full_name} · {TEAMS[p.team_id]?.name}</button>)}{msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}</>;
}
function Leaders() {
  const [list, setList] = useState([]);
  const load = () => supabase.from('profiles').select('id,full_name,team_id,celula,cell_bairro,cell_since,cell_day,whatsapp,leads_cell').eq('wants_cell_leader', true).eq('is_cell_leader', false).then(({ data }) => setList(data || []));
  useEffect(() => { load(); }, []);
  const ok = async (id) => { await supabase.from('profiles').update({ is_cell_leader: true }).eq('id', id); load(); };
  const [ver, setVer] = useState(false); const [todos, setTodos] = useState(false); const com = list.filter((p) => p.leads_cell), sem = list.length - com.length, mostra = todos ? list : com;
  return <div className="stack"><LideresEquipe />
    <h2 className="h2" style={{ marginTop: 14 }}>Líderes de célula</h2><p className="muted" style={{ margin: 0 }}>São os jovens que disseram no cadastro que estão com uma célula aberta. Aprovar libera pra eles o check-in da célula da semana, que vale pontos. Não tem ligação com liderar equipe.</p>
    {com.length ? <button className="btn ghost" onClick={() => setVer(!ver)}>{ver ? 'Esconder' : `Ver ${com.length} ${com.length === 1 ? 'pedido' : 'pedidos'}`}</button> : <p className="muted">Nenhum pedido esperando.</p>}
    {sem > 0 && <button className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => { setTodos(!todos); setVer(!todos); }}>{todos ? 'Só quem tem célula aberta' : `Mostrar também os ${sem} formados sem célula`}</button>}
    {ver && mostra.map((p) => <div key={p.id} className="card stack"><b>{p.full_name}</b><span className="muted">Equipe {TEAMS[p.team_id]?.name} · Célula {p.celula || '-'} · {p.cell_bairro} · {p.cell_day} · {p.cell_since}</span><span className="muted">{p.whatsapp}</span><button className="btn" onClick={() => ok(p.id)}>APROVAR COMO LÍDER DE CÉLULA</button></div>)}</div>;
}
function Celulas() {
  const [list, setList] = useState([]);
  const load = async () => {
    const { data } = await supabase.from('checkins').select('id,user_id,event_date,selfie_path').eq('kind', 'celula').eq('status', 'pendente').order('created_at');
    const ids = [...new Set((data || []).map((c) => c.user_id))]; const { data: ps } = ids.length ? await supabase.from('profiles').select('id,full_name,celula').in('id', ids) : { data: [] };
    const m = Object.fromEntries((ps || []).map((p) => [p.id, p]));
    const withUrls = await Promise.all((data || []).map(async (c) => ({ ...c, p: m[c.user_id], url: c.selfie_path ? (await supabase.storage.from('selfies').createSignedUrl(c.selfie_path, 3600)).data?.signedUrl : null })));
    setList(withUrls);
  };
  useEffect(() => { load(); }, []);
  const act = async (id, ok) => { await supabase.rpc('approve_celula', { p_checkin: id, p_ok: ok }); load(); };
  return <div className="stack">{!list.length && <p className="muted">Nenhuma célula esperando aprovação.</p>}{list.map((c) => <div key={c.id} className="card stack">{c.url && <img src={c.url} alt="Selfie da célula" style={{ width: '100%', borderRadius: 14 }} />}<b>{c.p?.full_name}</b><span className="muted">{c.p?.celula} · semana de {c.event_date}</span><div className="row"><button className="btn" onClick={() => act(c.id, true)}>APROVAR</button><button className="btn ghost" onClick={() => act(c.id, false)}>Recusar</button></div></div>)}</div>;
}
function Provas() {
  const { p: v } = useConfig(); const OUTRA = 'Outra prova';
  const opts = MODALIDADES.flatMap((m) => (m.cats.length ? m.cats.map((c) => `${m.nome} ${c.toLowerCase()}`) : [m.nome])).concat(OUTRA);
  const [sel, setSel] = useState(''); const [nome, setNome] = useState(''); const [ord, setOrd] = useState([]); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [list, setList] = useState([]); const [del, setDel] = useState(null);
  const load = () => supabase.from('provas').select('id,title,prova_date,resultado').order('id', { ascending: false }).limit(60).then(({ data }) => setList(data || []));
  useEffect(() => { load(); }, []);
  const titulo = sel === OUTRA ? nome.trim() : sel;
  const tap = (id) => { setMsg(''); setOrd(ord.includes(id) ? ord.filter((x) => x !== id) : [...ord, id]); };
  const save = async () => { setBusy(true); const { error } = await supabase.rpc('lancar_colocacao', { p_titulo: titulo, p_ordem: ord }); setBusy(false); if (error) { setMsg('Não deu pra lançar.'); return; } setMsg(`Resultado de ${titulo} lançado! O placar já mudou.`); setOrd([]); setSel(''); setNome(''); load(); };
  const apagar = async (id) => { if (del !== id) { setDel(id); return; } const { error } = await supabase.rpc('apagar_resultado', { p_prova: id }); setDel(null); setMsg(error ? 'Não deu pra apagar.' : 'Resultado apagado e pontos retirados.'); load(); };
  return <div className="stack"><label className="lbl" htmlFor="pt" style={{ margin: 0 }}>Modalidade</label>
    <select id="pt" className="field" value={sel} onChange={(e) => { setMsg(''); setSel(e.target.value); }}><option value="">Escolha a modalidade</option>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</select>
    {sel === OUTRA && <input className="field" placeholder="Nome da prova" maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} />}
    <b>Toque nas equipes na ordem de chegada</b>
    <div className="grid2">{Object.values(TEAMS).map((t) => { const n = ord.indexOf(t.id) + 1; return <button key={t.id} onClick={() => tap(t.id)} aria-pressed={n > 0} className="card" style={{ color: '#F4EEDC', textAlign: 'left', borderColor: n ? '#F5F04E' : t.color, borderWidth: 2 }}><b>{t.name}</b><br /><span style={{ fontWeight: 800, color: n ? '#F5F04E' : '#C9B8F0' }}>{n ? `${n}º lugar · +${v['podio_' + n]}` : 'Tocar'}</span></button>; })}</div>
    <button className="btn" disabled={!titulo || ord.length !== 4 || busy} onClick={save}>LANÇAR RESULTADO</button>{msg && <p className="muted" style={{ margin: 0 }}>{msg}</p>}
    <p className="muted" style={{ margin: 0 }}>Errou? Lança a mesma modalidade de novo no mesmo dia que ela corrige, sem somar dobrado.</p>
    {list.length > 0 && <b style={{ marginTop: 8 }}>Resultados lançados</b>}
    {list.map((x) => <div key={x.id} className="card stack" style={{ gap: 6 }}><b>{x.title}</b><span className="muted">{x.prova_date?.split('-').reverse().slice(0, 2).join('/')}{x.resultado ? ' · ' + x.resultado.map((t, i) => `${i + 1}º ${TEAMS[t]?.name}`).join(', ') : ''}</span><button className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => apagar(x.id)}>{del === x.id ? 'Toque de novo pra apagar' : 'Apagar'}</button></div>)}
    <Campea />
  </div>;
}
// Fim do Acamp: marca a equipe campeã e libera o troféu do avatar pra todo mundo dela.
function Campea() {
  const [c, setC] = useState(undefined); const [conf, setConf] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => setC(data?.equipe_campea || null)); }, []);
  const marca = async (id) => { setMsg(''); if (conf !== id) { setConf(id); return; } setConf(null); const v = c === id ? null : id; const { data, error } = await supabase.from('settings').update({ equipe_campea: v }).eq('id', 1).select('id').maybeSingle(); if (error || !data) { setMsg('Não deu pra salvar. Só os administradores gerais podem marcar.'); return; } setC(v); setMsg(v ? `Equipe ${TEAMS[v].name} é a campeã! O troféu liberou pra todo mundo dela.` : 'Campeã desmarcada.'); };
  if (c === undefined) return null;
  return <section className="card stack" style={{ marginTop: 16, borderColor: '#F5F04E' }}><b style={{ fontSize: 17 }}>🏆 Equipe campeã do Acamp</b><span className="muted">Marca só no fim do Acamp. O troféu do avatar libera pra todo mundo da equipe.</span><div className="grid2">{Object.values(TEAMS).map((t) => <button key={t.id} className={'chip' + (c === t.id ? ' on' : '')} style={{ height: 48 }} aria-pressed={c === t.id} onClick={() => marca(t.id)}>{conf === t.id ? (c === t.id ? 'Desmarcar?' : 'Confirmar?') : t.name}</button>)}</div>{msg && <span role="status">{msg}</span>}</section>;
}
function Devos() {
  const blank = { dev_date: '', title: '', verse_ref: '', verse_text: '', body: '', challenge: '', questions: [0, 1, 2, 3].map(() => ({ q: '', options: ['', '', ''], correct: 0 })) };
  const [d, setD] = useState(blank); const [msg, setMsg] = useState('');
  const setQ = (i, k, v) => { const qs = d.questions.map((q, j) => (j === i ? { ...q, [k]: v } : q)); setD({ ...d, questions: qs }); };
  const save = async () => { const { error } = await supabase.from('devotionals').upsert(d, { onConflict: 'dev_date' }); setMsg(error ? 'Erro: ' + error.message : 'Devocional salvo!'); if (!error) setD(blank); };
  return <div className="stack">
    <label className="lbl" htmlFor="dd">Data</label><input id="dd" className="field" type="date" value={d.dev_date} onChange={(e) => setD({ ...d, dev_date: e.target.value })} />
    <input className="field" placeholder="Título" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
    <input className="field" placeholder="Referência (ex.: Salmos 23:1)" value={d.verse_ref} onChange={(e) => setD({ ...d, verse_ref: e.target.value })} />
    <textarea className="field" style={{ height: 80, paddingTop: 12 }} placeholder="Texto do versículo" value={d.verse_text} onChange={(e) => setD({ ...d, verse_text: e.target.value })} />
    <textarea className="field" style={{ height: 160, paddingTop: 12 }} placeholder="Reflexão" value={d.body} onChange={(e) => setD({ ...d, body: e.target.value })} />
    <input className="field" placeholder="Desafio do dia" value={d.challenge} onChange={(e) => setD({ ...d, challenge: e.target.value })} />
    {d.questions.map((q, i) => <div key={i} className="card stack"><input className="field" placeholder={`Pergunta ${i + 1}`} value={q.q} onChange={(e) => setQ(i, 'q', e.target.value)} />{q.options.map((o, j) => <div key={j} className="row"><input type="radio" name={`c${i}`} checked={q.correct === j} onChange={() => setQ(i, 'correct', j)} aria-label="Resposta certa" style={{ width: 22, height: 22, accentColor: '#F5F04E' }} /><input className="field" placeholder={`Opção ${j + 1}`} value={o} onChange={(e) => setQ(i, 'options', q.options.map((x, k) => (k === j ? e.target.value : x)))} /></div>)}</div>)}
    <button className="btn" disabled={!d.dev_date || !d.title} onClick={save}>SALVAR DEVOCIONAL</button>{msg && <p className="muted">{msg}</p>}
  </div>;
}
const CAMPOS = [['podio_1', 'Acamp: 1º lugar'], ['podio_2', 'Acamp: 2º lugar'], ['podio_3', 'Acamp: 3º lugar'], ['podio_4', 'Acamp: 4º lugar'], ['presenca_jump', 'Presença no sábado'], ['presenca_domingo', 'Culto de domingo'], ['celula', 'Célula realizada (líder)'], ['devocional', 'Devocional com tudo certo'], ['inclusao', 'Inclusão (pra equipe, 1 vez por pessoa)'], ['nova_vida_g1', 'Nova vida: quem convidou'], ['nova_vida_g2', 'Nova vida: 2ª geração'], ['nova_vida_g3', 'Nova vida: 3ª geração'], ['presenca_g1', 'Presença do convidado'], ['presenca_g2', 'Presença: 2ª geração'], ['presenca_g3', 'Presença: 3ª geração'], ...EXTRAS.map(([k, , n]) => [k, 'Extra: ' + n]), ...PENAS.map(([k, , n]) => [k, 'Penalidade: ' + n])];
function Valores() {
  const { s, reload } = useConfig(); const [v, setV] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { if (s && !v) setV({ ...PADRAO, ...(s.pontos || {}) }); }, [s, v]);
  if (!v) return <p className="muted">Carregando...</p>;
  const nums = Object.fromEntries(CAMPOS.map(([k]) => [k, String(v[k]).trim() === '' ? NaN : Number(String(v[k]).replace(',', '.'))]));
  const ok = Object.values(nums).every((n) => Number.isFinite(n) && n >= 0 && n <= 1000);
  const save = async () => { const { data, error } = await supabase.from('settings').update({ pontos: nums }).eq('id', 1).select(); setMsg(error || !data?.length ? 'Não deu pra salvar.' : 'Pontuação salva! Já vale pra todo mundo.'); reload(); };
  return <div className="stack"><p className="muted">O que você mudar aqui aparece na hora pros jovens. Vale dos próximos pontos em diante: o que já foi ganho não muda.</p>
    {CAMPOS.map(([k, l]) => <label key={k} className="row" style={{ justifyContent: 'space-between' }}><b style={{ flex: 1, fontSize: 14 }}>{l}</b><input className="field" style={{ width: 96, textAlign: 'center', padding: 0 }} inputMode="decimal" value={v[k]} onChange={(e) => { setMsg(''); setV({ ...v, [k]: e.target.value }); }} /></label>)}
    <button className="btn" disabled={!ok} onClick={save}>SALVAR PONTUAÇÃO</button>{msg && <p className="muted">{msg}</p>}<p className="muted">Os resultados do Acamp são lançados na aba Provas.</p></div>;
}
// Avisos que saem sozinhos. Desligar serve pra semana sem culto, por exemplo.
function Automaticos() {
  const { profile } = useAuth(); const [l, setL] = useState([]); const [msg, setMsg] = useState(''); const load = () => supabase.from('avisos_auto').select('*').order('ordem').then(({ data }) => setL(data || []));
  useEffect(() => { load(); }, []);
  const muda = async (x) => { const { data, error } = await supabase.from('avisos_auto').update({ ligado: !x.ligado }).eq('chave', x.chave).select(); setMsg(error || data?.length === 0 ? 'Não deu pra mudar.' : ''); load(); };
  if (!l.length) return null;
  return <div className="card stack"><b>Avisos automáticos</b><span className="muted">Saem sozinhos pra quem ligou as notificações. Numa semana sem culto, desliga aqui.</span>{l.map((x) => <label key={x.chave} className="row" style={{ minHeight: 44 }}><input type="checkbox" checked={x.ligado} disabled={profile?.role !== 'admin'} onChange={() => muda(x)} style={{ width: 24, height: 24, accentColor: '#F5F04E' }} /><span><b style={{ fontSize: 15 }}>{x.nome}</b><br /><span className="muted" style={{ fontSize: 14 }}>{x.quando}</span></span></label>)}{msg && <span role="status">{msg}</span>}</div>;
}
function Avisos() {
  const [t, setT] = useState(''); const [b, setB] = useState(''); const [n, setN] = useState(null); const [ok, setOk] = useState(false); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [log, setLog] = useState([]);
  const load = () => { supabase.rpc('total_push').then(({ data }) => setN(data ?? 0)); supabase.from('push_log').select('id,title,body,sent,created_at').order('id', { ascending: false }).limit(20).then(({ data }) => setLog(data || [])); };
  useEffect(() => { load(); }, []);
  const manda = async () => { if (!ok) { setOk(true); return; } setBusy(true); const { data, error } = await supabase.functions.invoke('avisos', { body: { acao: 'aviso', title: t, body: b } }); setBusy(false); setOk(false); if (error || data?.error) { setMsg('Não deu pra confirmar o envio. Olha o histórico antes de mandar de novo.'); load(); return; } setMsg(`Aviso enviado pra ${data.enviados} celular${data.enviados === 1 ? '' : 'es'}.`); setT(''); setB(''); load(); };
  return <div className="stack"><LigarAvisos sempre /><p className="muted" style={{ margin: 0 }}><b style={{ color: '#F5F04E' }}>{n ?? '...'}</b> {n === 1 ? 'pessoa ligou' : 'pessoas ligaram'} os avisos até agora.</p><Automaticos /><b style={{ marginTop: 6 }}>Mandar um aviso agora</b>
    <input className="field" aria-label="Título do aviso" placeholder="Título" maxLength={60} value={t} onChange={(e) => { setOk(false); setT(e.target.value); }} />
    <textarea className="field" aria-label="Texto do aviso" style={{ height: 110, paddingTop: 12 }} placeholder="Escreve o recado" maxLength={180} value={b} onChange={(e) => { setOk(false); setB(e.target.value); }} />
    <button className="btn" disabled={!t.trim() || !b.trim() || busy} onClick={manda}>{busy ? 'ENVIANDO...' : ok ? `CONFIRMAR ENVIO PRA ${n ?? 0}` : 'MANDAR PRA TODO MUNDO'}</button>{msg && <p className="muted" style={{ margin: 0 }}>{msg}</p>}
    {log.map((x) => <div key={x.id} className="card"><b>{x.title}</b><br /><span className="muted">{x.body}</span><br /><span className="muted" style={{ fontSize: 12 }}>{hora(x.created_at)} · {x.sent} celulares</span></div>)}</div>;
}
function Config() {
  const [s, setS] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('settings').select('*').eq('id', 1).single().then(({ data }) => setS(data)); }, []);
  const here = () => navigator.geolocation.getCurrentPosition(async (p) => { const { error } = await supabase.from('settings').update({ church_lat: p.coords.latitude, church_lng: p.coords.longitude }).eq('id', 1); setMsg(error ? 'Erro ao salvar.' : 'Local da igreja salvo!'); setS({ ...s, church_lat: p.coords.latitude, church_lng: p.coords.longitude }); }, () => setMsg('Libere a localização.'), { enableHighAccuracy: true });
  return <div className="stack"><b>Check-in da semana</b><div className="card" style={{ fontSize: 15, lineHeight: 1.7 }}><b>Sábado, Jump House</b>: 19h15 às 20h30<br /><b>Domingo, culto</b>: 17h às 19h<br /><span className="muted">Abre e fecha sozinho, no mesmo lugar.</span></div><p className="muted">Local do check-in: {s?.church_lat ? `${s.church_lat.toFixed(5)}, ${s.church_lng.toFixed(5)} (raio ${s.church_radius_m} m)` : 'ainda não definido'}</p><p className="muted">Vá até o centro do templo da MIR Sede e toque no botão abaixo pra gravar o local.</p><button className="btn" onClick={here}>USAR MINHA LOCALIZAÇÃO ATUAL</button>{msg && <p className="muted">{msg}</p>}</div>;
}
function Jovens() {
  const { profile: eu } = useAuth(); const [busca, setBusca] = useState(''); const [erro, setErro] = useState('');
  // Quem fez o New Life ou o Full depois do cadastro: marca aqui e as camisas e o boné liberam.
  const marca = async (p, k, on) => { setErro(''); const { data, error } = await supabase.from('profiles').update({ [k]: on }).eq('id', p.id).select(k).maybeSingle(); if (error || Boolean(data?.[k]) !== on) { setErro('Não deu pra salvar. Tenta de novo.'); return; } setList((l) => l.map((x) => (x.id === p.id ? { ...x, [k]: on } : x))); };
  const sem = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const [ver, setVer] = useState(null);
  const [list, setList] = useState([]);
  useEffect(() => { supabase.from('profiles').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || [])); }, []);
  const csv = async () => {
    // A planilha só sai se o download ficar registrado.
    const r = await supabase.rpc('registrar_download', { p_linhas: list.length }); if (r.error) { window.alert('Não deu pra baixar agora. Tenta de novo.'); return; }
    const cols = ['full_name', 'whatsapp', 'birth_date', 'sexo', 'bairro', 'team_id', 'in_cell', 'discipulador', 'did_new_life', 'did_full', 'wants_cell_leader', 'leads_cell', 'is_cell_leader', 'cell_bairro', 'cell_since', 'cell_day', 'guardian', 'created_at'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const txt = [cols.join(';'), ...list.map((p) => cols.map((c) => esc(p[c])).join(';'))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' })); a.download = 'jump-house-jovens.csv'; a.click();
  };
  const j = list.filter((p) => p.team_id);
  const n = (fn) => j.filter(fn).length;
  const M = [['Jovens cadastrados', j.length], ['Mulheres', n((p) => p.sexo === 'feminino')], ['Homens', n((p) => p.sexo === 'masculino')], ['Fazem parte de célula', n((p) => p.in_cell)], ['Ainda sem célula', n((p) => p.in_cell === false)], ['Líderes formados na Escola', n((p) => p.wants_cell_leader)], ['Líderes fazendo célula', n((p) => p.wants_cell_leader && p.leads_cell)], ['Líderes sem célula agora', n((p) => p.wants_cell_leader && p.leads_cell === false)], ['Fizeram o New Life', n((p) => p.did_new_life)], ['Fizeram o Full', n((p) => p.did_full)]];
  return <div className="stack"><b>Mapa da rede</b><div className="grid2">{M.map(([l, v]) => <div key={l} className="card" style={{ padding: '12px 14px' }}><div style={{ fontFamily: 'Big Shoulders Display', fontWeight: 900, fontSize: 30, color: '#F5F04E', lineHeight: 1 }}>{v}</div><div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{l}</div></div>)}</div>
  <p className="muted">A planilha traz cada jovem com célula, líder, caminhada e liderança, pra igreja acompanhar de perto.</p><button className="btn" onClick={csv}>BAIXAR PLANILHA (CSV)</button><b>Toca no nome pra ver os pontos</b><input className="field" aria-label="Procurar pelo nome" placeholder="Procurar pelo nome" value={busca} onChange={(e) => setBusca(e.target.value)} />{erro && <span role="alert">{erro}</span>}{ver && <Extrato alvo={ver} onClose={() => setVer(null)} />}{list.filter((p) => sem(p.full_name).includes(sem(busca.trim()))).slice(0, 50).map((p) => <div key={p.id} className="card"><button onClick={() => setVer(p)} style={{ background: 'none', border: 0, padding: 0, color: '#F4EEDC', fontSize: 16, fontWeight: 800, textAlign: 'left', textDecoration: 'underline', textUnderlineOffset: 4 }}>{p.full_name || '(sem nome)'}</button><br /><span className="muted">{TEAMS[p.team_id]?.name || '-'} · {p.bairro || '-'} · {p.whatsapp || '-'}</span>{eu?.role === 'admin' && p.team_id && (p.aut_religioso ? <div className="row" style={{ gap: 16, marginTop: 4 }}>{[['did_new_life', 'Fez o New Life'], ['did_full', 'Fez o Full']].map(([k, l]) => <label key={k} className="row" style={{ minHeight: 40, fontSize: 15 }}><input type="checkbox" checked={Boolean(p[k])} onChange={(e) => marca(p, k, e.target.checked)} style={{ width: 22, height: 22, accentColor: '#F5F04E' }} />{l}</label>)}</div> : <span className="muted" style={{ display: 'block', fontSize: 13, marginTop: 4 }}>Não autorizou guardar New Life e Full.</span>)}</div>)}</div>;
}
function Experiencia() {
  const [list, setList] = useState([]); const [fora, setFora] = useState([]); const [ok, setOk] = useState(false); const [msg, setMsg] = useState(''); const [ex, setEx] = useState(false); const [okEx, setOkEx] = useState(false);
  const load = () => { supabase.from('profiles').select('id,full_name,team_id').eq('vip', 'lider').eq('role', 'jovem').then(({ data }) => setList((data || []).filter((p) => p.team_id))); supabase.rpc('tem_exemplos').then(({ data }) => setEx(data === true)); };
  useEffect(() => { load(); }, []);
  const ids = list.filter((p) => !fora.includes(p.id)).map((p) => p.id);
  const fim = async () => { if (!ok) { setOk(true); return; } const { data, error } = await supabase.rpc('encerrar_experiencia', { p_ids: ids }); setOk(false); setMsg(error ? 'Não deu pra encerrar.' : `Pronto! ${data} líder${data === 1 ? '' : 'es'} agora na administração, sem equipe e sem pontos.`); load(); };
  const zera = async () => { if (!okEx) { setOkEx(true); return; } const { error } = await supabase.rpc('zerar_exemplos'); setOkEx(false); setMsg(error ? 'Não deu pra zerar.' : 'Placar zerado! Os dados de exemplo foram apagados.'); load(); };
  return <>{ex && <div className="card stack" style={{ borderColor: '#F39A1E' }}><b>Placar com dados de exemplo</b><span className="muted">Apaga as contas e os pontos de demonstração. Os cadastros reais ficam. Não dá pra desfazer.</span><button className="btn" onClick={zera}>{okEx ? 'TOQUE DE NOVO PRA CONFIRMAR' : 'ZERAR O PLACAR'}</button></div>}
    <div className="card stack"><b>Experiência da liderança</b><span className="muted">Quem entrou pelo link dos líderes. Ao encerrar, eles perdem a equipe e os pontos e passam pra administração como visualizadores, que veem os dados de todos os jovens. Desmarque quem não for da liderança.</span>
      {!list.length && <span className="muted">Ninguém vivendo a experiência agora.</span>}
      {list.map((p) => <label key={p.id} className="row" style={{ fontSize: 15 }}><input type="checkbox" checked={!fora.includes(p.id)} onChange={() => { setOk(false); setFora(fora.includes(p.id) ? fora.filter((x) => x !== p.id) : [...fora, p.id]); }} style={{ width: 22, height: 22, accentColor: '#F5F04E' }} /><span><b>{p.full_name}</b> <span className="muted">· {TEAMS[p.team_id]?.name}</span></span></label>)}
      {list.length > 0 && <button className="btn" disabled={!ids.length} onClick={fim}>{ok ? 'TOQUE DE NOVO PRA CONFIRMAR' : `ENCERRAR PRA ${ids.length}`}</button>}</div>{msg && <p className="muted" style={{ margin: 0 }}>{msg}</p>}</>;
}
// Camisa do avatar e etapas que liberam as camisas do New Life e do Full
function Extras3({ p }) {
  const [v, setV] = useState(null); const load = () => supabase.from('profiles').select('did_new_life,did_full').eq('id', p.id).maybeSingle().then(async ({ data }) => { const { data: c } = await supabase.rpc('camisa_de', { p_user: p.id }); setV({ nl: Boolean(data?.did_new_life), full: Boolean(data?.did_full), cam: c || '' }); });
  useEffect(() => { load(); }, [p.id]); if (!v) return null;
  const et = async (k, on) => { await supabase.from('profiles').update({ [k]: on }).eq('id', p.id); load(); };
  return <div className="stack" style={{ gap: 6 }}><select className="field" aria-label={`Camisa especial de ${p.full_name}`} value={v.cam} onChange={async (e) => { await supabase.rpc('definir_camisa', { p_user: p.id, p_camisa: e.target.value || null }); load(); }}><option value="">Sem camisa especial</option><option value="pastores">Camisa: Pastores Jump</option><option value="apostolo">Camisa: Apóstolo</option></select><div className="row" style={{ gap: 16 }}>{[['did_new_life', 'Fez o New Life', v.nl], ['did_full', 'Fez o Full', v.full]].map(([k, l, on]) => <label key={k} className="row" style={{ minHeight: 40, fontSize: 15 }}><input type="checkbox" checked={on} onChange={(e) => et(k, e.target.checked)} style={{ width: 22, height: 22, accentColor: '#F5F04E' }} />{l}</label>)}</div></div>;
}
// O que aparece embaixo do nome no perfil de quem é da administração
function Cargos({ equipe }) {
  const [v, setV] = useState({}); const [msg, setMsg] = useState('');
  useEffect(() => { supabase.rpc('quem_faz').then(({ data }) => setV(Object.fromEntries((data?.adm || []).map((p) => [p.id, p.cargo || ''])))); }, [equipe.length]);
  const salva = async (id) => { const { error } = await supabase.rpc('definir_cargo', { p_user: id, p_cargo: v[id] || '' }); setMsg(error ? 'Não deu pra salvar.' : 'Função salva! Já aparece no perfil.'); };
  return <div className="card stack"><b>Função no perfil</b><span className="muted">Diz pra galera quem é cada um da administração. Ex.: Líder da mídia.</span>{equipe.map((p) => <div key={p.id} className="stack" style={{ gap: 6 }}><label htmlFor={'cg' + p.id}><b style={{ fontSize: 15 }}>{p.full_name || 'Sem nome'}</b></label><div className="row"><input id={'cg' + p.id} className="field" style={{ flex: 1, minWidth: 0 }} maxLength={40} value={v[p.id] ?? ''} onChange={(e) => { setMsg(''); setV({ ...v, [p.id]: e.target.value }); }} /><button className="chip on" onClick={() => salva(p.id)}>Salvar</button></div><Extras3 p={p} /></div>)}{msg && <span role="status">{msg}</span>}</div>;
}
// Todos os links de entrada num lugar só
const DONO = { rene: 'Ap. Renê', helcio: 'Pr. Helcio', larissa: 'Pra. Larissa', sac: 'Pastor do SAC' };
function Links({ geral }) {
  const base = window.location.origin + import.meta.env.BASE_URL; const [cv, setCv] = useState([]); const [ok, setOk] = useState(''); const [conf, setConf] = useState('');
  const load = () => supabase.from('convites_vip').select('*').then(({ data }) => setCv(data || [])); useEffect(() => { if (geral) load(); }, [geral]);
  const copia = async (k, u) => { try { await navigator.clipboard.writeText(u); setOk(k); } catch (e) { window.prompt('Copia o link:', u); } };
  const novo = async (q) => { if (conf !== q) { setConf(q); return; } setConf(''); await supabase.rpc('novo_convite', { p_quem: q }); load(); };
  const [mail, setMail] = useState(''); const email = async (q) => { const { data, error } = await supabase.functions.invoke('boas-vindas-vip', { body: { teste: q } }); if (error || data?.error) window.alert('Não deu pra enviar agora.'); else setMail(q); };
  const L = ({ k, t, d, u, children }) => <div style={{ borderTop: '1px solid rgba(201,184,240,.25)', paddingTop: 12 }}><b style={{ fontSize: 16 }}>{t}</b><br /><span className="muted" style={{ fontSize: 14 }}>{d}</span><div className="row" style={{ marginTop: 8, flexWrap: 'wrap' }}>{u && <button className="chip on" aria-label={`Copiar link: ${t}`} onClick={() => copia(k, u)}>{ok === k ? 'Copiado!' : 'Copiar link'}</button>}{children}</div></div>;
  return <div className="card stack"><b style={{ fontSize: 18 }}>Links de entrada</b>
    <L k="jovem" t="Jovens (geral)" d="Pra usar na igreja. Cada um escolhe a equipe." u={base} />
    <L k="convite" t="Convite de cada jovem" d="Cada um tem o seu, na tela inicial do app. Quem entra por ele cai na mesma equipe. Quem convidou só pontua quando o convidado faz check-in." />
    <L k="adm" t="Administradores" d="Você aprova cada pedido aqui embaixo." u={base + '?adm=1'} />
    <L k="lider" t="Líderes" d="Vivem a experiência do jovem antes de todo mundo." u={base + '?lider=1'} />
    {['rene', 'helcio', 'larissa', 'sac'].map((q) => cv.find((c) => c.quem === q)).filter(Boolean).map((c) => { const passou = new Date(c.vence_em) < new Date(); return <L key={c.quem} k={c.quem} t={DONO[c.quem]} d={c.usado_em ? 'Já entrou. ✓' : passou ? 'Venceu. Gera um novo.' : 'Só pra essa pessoa. Vale uma vez e já libera o acesso, então manda só pra ela.'} u={!c.usado_em && !passou && `${base}?v=${c.codigo}`}><button className="chip" onClick={() => novo(c.quem)}>{conf === c.quem ? 'Toque de novo: o antigo para de valer' : 'Gerar outro'}</button>{c.quem !== 'sac' && <button className="chip" onClick={() => email(c.quem)}>{mail === c.quem ? 'Enviado pro teu e-mail' : 'Ver o e-mail dele'.replace('dele', c.quem === 'larissa' ? 'dela' : 'dele')}</button>}</L>; })}
  </div>;
}
function Adms() {
  const [list, setList] = useState([]); const [team, setTeam] = useState([]);
  const load = () => {
    supabase.from('profiles').select('id,full_name,whatsapp').eq('wants_admin', true).eq('role', 'jovem').then(({ data }) => setList(data || []));
    supabase.from('profiles').select('id,full_name,role,team_id').in('role', ['admin', 'observador']).then(({ data }) => setTeam(data || []));
  };
  useEffect(() => { load(); }, []);
  const { profile: eu } = useAuth(); const gerais = team.filter((p) => p.role === 'admin').length; const cheio = gerais >= 3; const [conf, setConf] = useState(null);
  const setRole = async (id, role) => { if (role === 'admin' && conf !== id) { setConf(id); return; } setConf(null); const { error } = await supabase.from('profiles').update({ role }).eq('id', id); setMsg(error ? (/limite_admins/.test(error.message || '') ? 'Já tem 3 administradores gerais.' : 'Não deu pra mudar.') : 'Acesso atualizado.'); load(); };
  const no = async (id) => { await supabase.from('profiles').update({ wants_admin: false }).eq('id', id); load(); };
  const [msg, setMsg] = useState('');
  const teste = async (vip) => { setMsg('Enviando...'); const { data, error } = await supabase.functions.invoke(vip === 'lider' ? 'boas-vindas-lider' : 'boas-vindas', { body: { teste: true } }); setMsg(error || data?.error ? 'Não deu pra enviar agora.' : 'Enviado! Confere seu e-mail.'); };
  return <div className="stack">
    <Experiencia />
    <div className="card stack"><b>Três níveis de acesso</b><span className="muted"><b style={{ color: '#F5F04E' }}>Administrador geral ({gerais} de 3)</b>: lança e muda pontos, aprova células e líderes e libera acessos.<br /><b style={{ color: '#F5F04E' }}>Administrador</b>: entra no painel e vê tudo, mas não mexe em pontos nem altera nada.<br /><b style={{ color: '#F5F04E' }}>Jovem</b>: participa de uma equipe e pontua. Quem é da administração não entra em equipe.</span></div>
    <Links geral={eu?.role === 'admin'} />
    <b style={{ marginTop: 6 }}>Pedidos esperando</b>
    {!list.length && <p className="muted">Nenhum pedido de admin esperando.</p>}
    {list.map((p) => <div key={p.id} className="card stack"><b>{p.full_name}</b><span className="muted">{p.whatsapp}</span><button className="btn" onClick={() => setRole(p.id, 'observador')}>LIBERAR COMO ADMINISTRADOR</button>{!cheio && <button className="btn ghost" onClick={() => setRole(p.id, 'admin')}>{conf === p.id ? 'Toque de novo: vai poder mexer nos pontos' : 'Liberar como administrador geral'}</button>}<button className="btn ghost" onClick={() => no(p.id)}>Recusar</button></div>)}
    <b style={{ marginTop: 6 }}>Equipe da administração</b>
    {team.map((p) => <div key={p.id} className="card row" style={{ justifyContent: 'space-between', gap: 8 }}><div><b>{p.full_name || 'Sem nome'}</b><div className="muted" style={{ fontSize: 13 }}>{p.role === 'admin' ? 'Administrador geral · mexe nos pontos' : 'Administrador · só visualiza'}</div></div>{p.id === eu.id ? <span className="muted">Você</span> : p.role === 'admin' ? <button className="chip" onClick={() => setRole(p.id, 'observador')}>Tirar dos pontos</button> : !cheio && <button className="chip" onClick={() => setRole(p.id, 'admin')}>{conf === p.id ? 'Confirmar' : 'Deixar pontuar'}</button>}</div>)}
    <Cargos equipe={team} />
    <QuemResponde equipe={team} />
    <button className="btn ghost" onClick={() => teste('lider')}>Testar e-mail dos líderes</button><button className="btn ghost" onClick={() => teste()}>Testar e-mail dos jovens</button>{msg && <p className="muted">{msg}</p>}
  </div>;
}
const VAZIO = { titulo: '', selo: '', data: '', data_fim: '', hora: '', local: '', descricao: '', whatsapp: '' };
function Eventos() {
  const { list, reload } = useEventos(); const [f, setF] = useState(null); const [msg, setMsg] = useState(''); const [del, setDel] = useState(null); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const abre = (e) => { setMsg(''); setF(e ? Object.fromEntries(['id', ...Object.keys(VAZIO)].map((k) => [k, (k === 'hora' ? e.hora?.slice(0, 5) : k === 'whatsapp' ? e.whatsapp?.replace(/^55/, '') : e[k]) ?? ''])) : { ...VAZIO }); };
  const zap = f ? f.whatsapp.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '') : ''; const zapOk = !zap || zap.length === 10 || zap.length === 11;
  const ok = f && f.titulo.trim() && f.data && zapOk && (!f.data_fim || f.data_fim >= f.data);
  const salva = async () => { setBusy(true); const row = { titulo: f.titulo.trim(), selo: f.selo.trim() || null, data: f.data, data_fim: f.data_fim || null, hora: f.hora || null, local: f.local.trim() || null, descricao: f.descricao.trim() || null, whatsapp: zap ? '55' + zap : null };
    const r = f.id ? await supabase.from('eventos').update(row).eq('id', f.id).select() : await supabase.from('eventos').insert(row).select(); setBusy(false);
    if (r.error || r.data?.length === 0) { setMsg('Não deu pra salvar.'); return; } setF(null); setMsg('Evento salvo!'); reload(); };
  const apaga = async (id) => { if (del !== id) { setDel(id); return; } const { error } = await supabase.from('eventos').delete().eq('id', id); setDel(null); setMsg(error ? 'Não deu pra apagar.' : 'Evento apagado.'); reload(); };
  if (f) return <div className="stack"><b>{f.id ? 'Editar evento' : 'Novo evento'}</b>
    <label className="lbl">Nome do evento<input className="field" maxLength={80} value={f.titulo} onChange={set('titulo')} /></label>
    <label className="lbl">Selo (opcional)<input className="field" maxLength={40} placeholder="Ex.: Jump nas Ruas" value={f.selo} onChange={set('selo')} /></label>
    <label className="lbl">Data<input className="field" type="date" value={f.data} onChange={set('data')} /></label>
    <label className="lbl">Último dia (se durar mais de um)<input className="field" type="date" min={f.data} value={f.data_fim} onChange={set('data_fim')} /></label>
    <label className="lbl">Horário (opcional)<input className="field" type="time" value={f.hora} onChange={set('hora')} /></label>
    <label className="lbl">Local<input className="field" maxLength={120} value={f.local} onChange={set('local')} /></label>
    <label className="lbl">Informações<textarea className="field" style={{ height: 130, paddingTop: 12 }} maxLength={1000} value={f.descricao} onChange={set('descricao')} /></label>
    <label className="lbl">WhatsApp com DDD<input className="field" inputMode="tel" value={f.whatsapp} onChange={set('whatsapp')} /></label>
    <button className="btn" disabled={!ok || busy} onClick={salva}>{busy ? 'SALVANDO...' : 'SALVAR EVENTO'}</button><button className="btn ghost" onClick={() => setF(null)}>Cancelar</button>{msg && <p className="muted">{msg}</p>}</div>;
  return <div className="stack"><p className="muted" style={{ margin: 0 }}>Aparecem na aba Eventos pra todo mundo, do mais perto pro mais longe. O pôster sai sozinho 24 horas depois do evento.</p><button className="btn" onClick={() => abre(null)}>NOVO EVENTO</button>{msg && <p className="muted" style={{ margin: 0 }}>{msg}</p>}
    {(list || []).map((e) => <div key={e.id} className="card stack" style={{ gap: 8 }}><b>{e.titulo}</b><span className="muted">{quando(e)}</span><div className="row"><button className="chip" onClick={() => abre(e)}>Editar</button><button className="chip" onClick={() => apaga(e.id)}>{del === e.id ? 'Toque de novo pra apagar' : 'Apagar'}</button></div></div>)}{list?.length === 0 && <p className="muted">Nenhum evento marcado.</p>}</div>;
}
function AbaHistorico() { return <Historico campos={CAMPOS} />; }
const TABS = [['lideres', 'Líderes', Leaders], ['celulas', 'Células', Celulas], ['provas', 'Provas', Provas], ['extras', 'Extras e penalidades', Extras], ['devos', 'Devocionais', Devos], ['jovens', 'Jovens', Jovens], ...(TEM_SQUADS ? [['squads', 'Squads e escalas', Squads]] : []), ...(TEM_MEDALHAS ? [['medalhas', 'Medalhas', Medalhas]] : []), ['grupos', 'WhatsApp', Grupos], ['ajuda', 'Ajuda no check-in', PedidosAjuda], ['trocas', 'Trocas de equipe', PedidosTroca], ['inscricoes', 'Inscrições do Acamp', InscricoesAcamp], ['fotos', 'Fotos do check-in', FotosCheckin], ['inclusao', 'Inclusão', Inclusao], ['config', 'Check-in', Config], ['eventos', 'Eventos', Eventos], ['avisos', 'Avisos', Avisos], ['valores', 'Pontos', Valores], ['adms', 'Admins', Adms], ['historico', 'Histórico', AbaHistorico], ['sac', 'SAC', SacEquipe]];
// Lembra a administração de escrever mais antes de acabar.
function DevosAcabando({ abrir }) {
  const [d, setD] = useState(null);
  useEffect(() => { supabase.from('devotionals').select('dev_date').order('dev_date', { ascending: false }).limit(1).then(({ data }) => { const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' }); setD(Math.round((new Date((data?.[0]?.dev_date || '2000-01-01') + 'T12:00:00Z') - new Date(hoje + 'T12:00:00Z')) / 864e5)); }); }, []);
  if (d === null || d > 10) return null;
  return <button className="card" style={{ marginTop: 10, width: '100%', textAlign: 'left', color: '#fff', borderColor: '#F39A1E', background: 'rgba(243,154,30,.16)' }} onClick={abrir}><b style={{ color: '#FFB547' }}>📖 {d < 0 ? 'Os devocionais acabaram' : d === 0 ? 'Hoje é o último devocional' : `Devocionais acabam em ${d} dia${d === 1 ? '' : 's'}`}</b><br /><span style={{ fontSize: 14 }}>Toca aqui pra escrever os próximos.</span></button>;
}
export default function Admin() {
  useOcupado();
  const { profile, signOut, setPrevia } = useAuth(); const [t, setT] = useState('config'); const [aud, setAud] = useState(false); const sac = useSac(); const pedidos = usePedidos(); const trocas = useTrocas(); const [inc, setInc] = useState(false); useEffect(() => { supabase.rpc('pode_inclusao').then(({ data }) => setInc(data === true)); }, []);
  useEffect(() => { supabase.rpc('pode_auditar').then(({ data }) => setAud(data === true)); }, []);
  const staff = !profile.team_id;
  const ro = profile.role === 'observador';
  if (!['admin', 'observador'].includes(profile.role)) return <div className="screen plain"><p className="muted">Área só pra admins.</p><Link to="/">Voltar</Link></div>;
  const C = TABS.find((x) => x[0] === t)[2];
  return <div className="screen plain"><ChamadaDoDia link={window.location.origin + import.meta.env.BASE_URL} />{staff && <ChamadaAreaAdm />}{staff && <MeuEspaco />}<div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><h1 className="h1" style={{ fontSize: 24 }}>Admin</h1>{staff ? <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}><Link to="/ranking" className="chip" style={{ textDecoration: 'none' }}>Ranking</Link><Link to="/eventos" className="chip" style={{ textDecoration: 'none' }}>Eventos</Link><Link to="/acamp" className="chip" style={{ textDecoration: 'none' }}>Acamp</Link><Link to="/jump" className="chip" style={{ textDecoration: 'none' }}>Jump House</Link><Link to="/perfil" className="chip on" style={{ textDecoration: 'none' }}>Meu perfil</Link><button className="chip" onClick={() => { localStorage.removeItem('jh_adm'); signOut(); }}>Sair</button></div> : <Link to="/" className="chip on" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Voltar</Link>}</div>
    {sac.sou && t !== 'sac' && <button className="btn purple" style={{ marginTop: 10 }} onClick={() => setT('sac')}>{sac.n ? `SAC: ${sac.n} ESPERANDO RESPOSTA` : 'ABRIR O SAC'}</button>}
    {pedidos > 0 && t !== 'ajuda' && <button className="btn" style={{ marginTop: 10 }} onClick={() => setT('ajuda')}>🆘 {pedidos} {pedidos === 1 ? 'PEDIDO' : 'PEDIDOS'} DE AJUDA NO CHECK-IN</button>}
    {trocas > 0 && t !== 'trocas' && <button className="btn" style={{ marginTop: 10, background: '#C6F50B', color: '#141A02' }} onClick={() => setT('trocas')}>{trocas} {trocas === 1 ? 'PEDIDO' : 'PEDIDOS'} DE TROCA DE EQUIPE</button>}
    {staff && <DevosAcabando abrir={() => setT('devos')} />}
    {TEM_SQUADS && staff && <MinhaEscala uid={profile.id} />}
    {staff && <button className="btn pulse" style={{ marginTop: 10 }} onClick={() => { setPrevia('aguia'); window.scrollTo(0, 0); }}>VER O APP COMO JOVEM</button>}
    <div className="row" style={{ flexWrap: 'wrap', gap: 6, margin: '14px 0' }}>{TABS.filter(([k]) => !(ro && ['adms', 'fotos', 'trocas', 'inscricoes'].includes(k)) && (k !== 'inclusao' || inc) && (k !== 'historico' || aud) && (k !== 'sac' || sac.sou)).map(([k, l]) => <button key={k} className={'chip' + (t === k ? ' on' : '')} onClick={() => setT(k)}>{l}</button>)}</div>{ro && !['squads', 'sac'].includes(t) && <p className="card" style={{ margin: '0 0 12px', padding: '10px 14px' }}>👀 <b>Modo visualização</b>: você vê tudo, mas aprovar e alterar fica com os administradores gerais. As escalas você pode montar.</p>}<fieldset disabled={ro && !['jovens', 'squads', 'sac'].includes(t)} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}><C /></fieldset></div>;
}
