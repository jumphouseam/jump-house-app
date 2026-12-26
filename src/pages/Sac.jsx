import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { semNome } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import Conversa from '../components/Conversa.jsx';

// A senha da conversa fica só neste celular. O banco não sabe de quem ela é.
const nomeChave = (uid) => 'jh_sac_' + uid;
const lerChave = (uid) => { try { return localStorage.getItem(nomeChave(uid)); } catch (e) { return null; } };
const criarChave = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
const Coracao = ({ t = 26 }) => <svg width={t} height={t} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C5.5 16.2 2.5 12.8 2.5 8.9A5.1 5.1 0 0 1 7.6 3.7c1.8 0 3.4.9 4.4 2.4 1-1.5 2.6-2.4 4.4-2.4a5.1 5.1 0 0 1 5.1 5.2c0 3.9-3 7.3-9.5 12.1z" /></svg>;

export function BotaoSac() {
  const { user, previa } = useAuth(); const [on, setOn] = useState(null); const [nova, setNova] = useState(false);
  useEffect(() => { let v = true; semNome.rpc('sac_ativo').then(({ data }) => v && setOn(data === true)); const c = lerChave(user.id); if (c && !previa) semNome.rpc('sac_tem_nova', { p_chave: c }).then(({ data }) => v && setNova(data === true)); return () => { v = false; }; }, [user.id, previa]);
  if (on === null) return null;
  return <Link to="/sac" className="row" style={{ marginTop: 12, minHeight: 60, padding: '10px 16px', borderRadius: 20, gap: 12, textDecoration: 'none', color: '#fff', background: 'linear-gradient(120deg,#B3245E,#7A1FA8)', border: `2px solid ${nova ? '#F5F04E' : '#F08AB4'}` }}><Coracao /><span style={{ flex: 1 }}><b>{nova ? 'Você tem uma resposta' : 'Precisa conversar?'}</b><br /><span style={{ fontSize: 13 }}>{nova ? 'Toca pra ler no SAC' : on ? 'SAC: conversa com a gente, sem se identificar' : 'SAC: chegando em breve'}</span></span><b>ABRIR ›</b></Link>;
}

export default function Sac() {
  const { user, previa } = useAuth(); const [chave, setChave] = useState(() => (previa ? null : lerChave(user.id))); const [c, setC] = useState(undefined); const [txt, setTxt] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const [del, setDel] = useState(false); const [on, setOn] = useState(null);
  useEffect(() => { semNome.rpc('sac_ativo').then(({ data, error }) => setOn(error ? true : data === true)); }, []);
  const load = async (k) => { const { data, error } = await semNome.rpc('sac_ler', { p_chave: k }); if (error) { setMsg('Não deu pra carregar agora. Confere a internet.'); setC((x) => x || null); } else { setC(data); } };
  useEffect(() => { if (!chave) { setC(null); return; } load(chave); const t = setInterval(() => document.visibilityState === 'visible' && load(chave), 20000); return () => clearInterval(t); }, [chave]);
  const envia = async () => {
    if (previa) { setMsg('Na prévia a mensagem não é enviada.'); return; }
    setBusy(true); setMsg(''); const k = chave || criarChave();
    try { localStorage.setItem(nomeChave(user.id), k); } catch (e) { setBusy(false); setMsg('Este navegador não deixa guardar a conversa. Abre o app pelo ícone na tela inicial.'); return; }
    const { error } = await semNome.rpc('sac_enviar', { p_chave: k, p_texto: txt }); setBusy(false);
    if (error) { setMsg('Sua mensagem não foi enviada. Tenta de novo daqui a pouco. Se for urgente, liga 188.'); return; }
    setTxt(''); if (!chave) setChave(k); else load(k);
  };
  const apaga = async () => { if (!del) { setDel(true); return; } const { error } = await semNome.rpc('sac_apagar', { p_chave: chave }); setDel(false); if (error) { setMsg('Não deu pra apagar agora.'); return; } try { localStorage.removeItem(nomeChave(user.id)); } catch (e) {} setC(null); setChave(null); setMsg('Conversa apagada.'); };
  const tem = c?.msgs?.length > 0;
  return <div className="screen plain stack" style={{ gap: 14 }}>
    <Link to="/" className="chip" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>‹ Voltar</Link>
    <div className="row" style={{ gap: 12, color: '#F08AB4' }}><Coracao t={40} /><h1 className="h1" style={{ fontSize: 24, margin: 0, color: '#fff' }}>SAC<br /><span style={{ fontSize: 14, color: '#F5F04E' }}>Sistema de Atendimento ao Coração</span></h1></div>
    {on === false && <div className="card stack" style={{ gap: 6, borderColor: '#F5F04E' }}><b style={{ color: '#F5F04E', fontSize: 18 }}>Chegando em breve</b><span style={{ fontSize: 15, lineHeight: 1.5 }}>Aqui você vai poder conversar com a equipe dos nossos pastores, sem dizer quem é. A equipe está se preparando pra te ouvir.</span></div>}
    {on && <><p style={{ margin: 0, fontSize: 16, lineHeight: 1.55 }}>Escreve o que está no seu coração. Quem te ouve e responde é a equipe do SAC, cuidada pelos nossos pastores. Vocês podem trocar mensagens por aqui, quantas precisar.</p>
    <div className="card stack" style={{ gap: 6, borderColor: '#7BE08A' }}><b style={{ color: '#7BE08A' }}>É anônimo</b><span style={{ fontSize: 15, lineHeight: 1.5 }}>Seu nome, sua equipe e seu telefone não vão junto com a mensagem. Só vão saber quem você é se você contar.</span></div></>}
    <div className="card stack" style={{ gap: 10, borderColor: '#FF8A7A' }}><b>Está em perigo ou pensando em se machucar?</b><span style={{ fontSize: 15, lineHeight: 1.5 }}>{on === false ? 'Não espera. Liga agora, é de graça:' : 'Não espera a resposta daqui. Como é anônimo, a gente não consegue chegar até você. Liga agora, é de graça:'}</span><div className="grid2"><a className="btn" style={{ textDecoration: 'none', height: 50 }} href="tel:188">CVV 188</a><a className="btn ghost" style={{ textDecoration: 'none', height: 50 }} href="tel:192">SAMU 192</a></div><b style={{ marginTop: 6 }}>Alguém está te machucando?</b><span style={{ fontSize: 15, lineHeight: 1.5 }}>Se é agora ou você corre perigo, liga pra polícia: 190. Se já passou ou acontece sempre, denuncia no 100. Não precisa dizer seu nome.</span><div className="grid2"><a className="btn" style={{ textDecoration: 'none', height: 50 }} href="tel:190">POLÍCIA 190</a><a className="btn ghost" style={{ textDecoration: 'none', height: 50 }} href="tel:100">DISQUE 100</a></div></div>
    {on && c === undefined && <p className="muted">Carregando...</p>}
    {tem && <Conversa msgs={c.msgs} eu="jovem" outro="Equipe do SAC" />}
    {tem && c.encerrada && <p className="muted" style={{ margin: 0 }}>Esse atendimento foi encerrado. Se quiser continuar, é só escrever de novo.</p>}
    {tem && !c.encerrada && c.msgs.at(-1).de === 'jovem' && <p className="muted" style={{ margin: 0 }}>Mensagem enviada. A resposta aparece aqui e no botão do Início.</p>}
    {on && <><label className="lbl" htmlFor="sac" style={{ margin: 0 }}>Sua mensagem</label>
    <textarea id="sac" className="field" style={{ height: 140, paddingTop: 12, lineHeight: 1.5 }} maxLength={3000} placeholder="Pode falar do seu jeito" value={txt} onChange={(e) => setTxt(e.target.value)} />
    <button className="btn" disabled={!txt.trim() || busy} onClick={envia}>{busy ? 'ENVIANDO...' : 'ENVIAR SEM ME IDENTIFICAR'}</button>
    {msg && <p role="status" style={{ margin: 0 }}>{msg}</p>}
    <p className="muted" style={{ margin: 0, fontSize: 14 }}>A conversa só abre neste celular. Se você trocar de aparelho ou apagar o app, não dá pra recuperar.</p></>}
    {tem && <button className="btn ghost" onClick={apaga}>{del ? 'TOQUE DE NOVO PRA APAGAR TUDO' : 'Apagar a conversa'}</button>}
  </div>;
}
