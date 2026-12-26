import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { Caixa, Assina, Lgpd, VERSAO } from '../components/Assinatura.jsx';
import { faltam } from '../lib/prazo.js';
import LinksTermos from '../components/Termos.jsx';
// Página que o responsável abre pelo link. Não precisa de conta.
export default function Autorizar() {
  const { token } = useParams(); const [d, setD] = useState(undefined); const [uso, setUso] = useState(false); const [rel, setRel] = useState(false); const [ck, setCk] = useState(false); const [quem, setQuem] = useState(''); const [nome, setNome] = useState(''); const [fim, setFim] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { supabase.rpc('ver_autorizacao', { p_token: token }).then(({ data }) => setD(data || null)); }, [token]);
  const vai = async () => { setBusy(true); setErr(''); const { error } = await supabase.rpc('autorizar_menor', { p_token: token, p_nome: nome.trim(), p_relacao: quem, p_religioso: rel, p_checkin: ck, p_versao: VERSAO }); setBusy(false); if (error) setErr('Não deu pra registrar. Confira a internet e tente de novo.'); else setFim(true); };
  const L = ({ children }) => <div className="screen plain solo"><div className="stack">{children}</div></div>;
  if (d === undefined) return <div className="screen plain" />;
  if (fim) return L({ children: <><span className="tag kick">Autorização registrada</span><h1 className="h1" style={{ fontSize: 28 }}>Obrigado!</h1><p style={{ fontSize: 17, lineHeight: 1.6 }}>{d.nome} já está com o uso do aplicativo autorizado. Você pode mudar de ideia quando quiser: é só escrever para jumphouseam@gmail.com.</p></> });
  if (!d) return L({ children: <><h1 className="h1" style={{ fontSize: 28 }}>Este link não vale mais</h1><p style={{ fontSize: 17, lineHeight: 1.6 }}>A autorização já foi feita ou o link foi trocado. Peça um novo para o jovem que enviou.</p></> });
  return L({ children: <>
    <img src="img/logo.png" alt="Jump House" style={{ width: 60 }} /><span className="tag kick">Para o pai, a mãe ou o responsável</span>
    <h1 className="h1" style={{ fontSize: 26, lineHeight: 1.15 }}>{d.nome} quer usar o app da Jump House</h1>
    <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>A Jump House é a rede de jovens do MIR Sede, em Manaus. No aplicativo, o jovem participa de uma equipe, marca presença, lê o devocional e soma pontos. Por ter menos de 18 anos, precisa da sua autorização. O acesso já está aberto por 7 dias a partir do cadastro e, sem a sua assinatura, é bloqueado depois disso.</p>
    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>Os outros usuários veem o nome, o bairro, a equipe, os pontos e o dia do aniversário. O telefone, as fotos e as respostas ficam só com a administração. Leia: <LinksTermos meio=" · " /></p>
    <Lgpd resp />
    <Caixa v={uso} set={setUso} t="Autorizo o uso do aplicativo" obrig>Cadastro, foto de identificação, equipe, pontos, devocional e avisos.</Caixa>
    <Caixa v={rel} set={setRel} t="Autorizo os dados da caminhada na igreja" obrig>Se participa de célula, quem é o líder e se fez o New Life e o Full. A lei trata como dado religioso, por isso a autorização é separada.</Caixa>
    <Caixa v={ck} set={setCk} t="Autorizo a selfie e a localização no check-in" obrig>Usadas só na hora de confirmar a presença.</Caixa>
    <span className="lbl">Você é</span><div className="row">{['Mãe', 'Pai', 'Responsável legal'].map((x) => <button key={x} className={'chip' + (quem === x ? ' on' : '')} style={{ flex: 1, height: 48 }} onClick={() => setQuem(x)}>{x}</button>)}</div>
    {Assina({ v: nome, set: setNome, dica: 'Seu nome e sobrenome' })}
    <button className="btn" disabled={!uso || !rel || !ck || !quem || nome.trim().split(' ').length < 2 || busy} onClick={vai}>{busy ? 'REGISTRANDO...' : 'ASSINAR E AUTORIZAR'}</button>{err && <p role="alert">{err}</p>}
  </> });
}
function useLink(profile) {
  const [tk, setTk] = useState(null); const zap = ((profile.guardian || '').split('·')[1] || '').replace(/\D/g, '');
  useEffect(() => { supabase.rpc('meu_link_responsavel').then(({ data }) => setTk(data)); }, []);
  const link = `${window.location.origin}${import.meta.env.BASE_URL}autorizar/${tk}`; const txt = `Oi! Entrei no app da Jump House, a rede de jovens da igreja. Como tenho menos de 18 anos, preciso da sua autorização pra continuar usando. É só abrir e assinar: ${link}`;
  return { tk, link, href: tk ? `https://wa.me/${zap ? '55' + zap.replace(/^55(?=\d{10,11}$)/, '') : ''}?text=${encodeURIComponent(txt)}` : undefined };
}
// Aviso na tela inicial enquanto o prazo corre.
export function AvisoResponsavel({ profile, refresh }) {
  const { tk, link, href } = useLink(profile); const [cop, setCop] = useState(false); const n = faltam(profile);
  useEffect(() => { const volta = () => { if (document.visibilityState === 'visible') refresh(); }; document.addEventListener('visibilitychange', volta); return () => document.removeEventListener('visibilitychange', volta); }, []);
  return <div className="card stack" style={{ marginTop: 12, gap: 10, borderColor: '#F39A1E' }}><b style={{ fontSize: 17 }}>Manda pro seu responsável assinar</b><span style={{ fontSize: 15, lineHeight: 1.5 }}>{n === 1 ? <>Hoje é o <b style={{ color: '#F5F04E' }}>último dia</b>.</> : <>Você tem <b style={{ color: '#F5F04E' }}>{n} dias</b>.</>} Se seu pai, sua mãe ou responsável não assinar até lá, o app trava.</span>
    <div className="row" style={{ gap: 8 }}><a className="btn" aria-disabled={!tk} href={href} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', flex: 1.3, height: 50, fontSize: 13, padding: '0 8px' }}>MANDAR NO ZAP</a>
      <button className="btn ghost" disabled={!tk} style={{ flex: 1, height: 50, fontSize: 13, padding: '0 8px' }} onClick={() => navigator.clipboard.writeText(link).then(() => setCop(true))}>{cop ? 'Copiado!' : 'Copiar link'}</button></div></div>;
}
// Logo depois do cadastro: pede pra mandar o link na hora.
export function PedirResponsavel({ profile, onFim }) {
  const { tk, link, href } = useLink(profile); const [cop, setCop] = useState(false); const [foi, setFoi] = useState(false); const n = faltam(profile);
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, minHeight: '100dvh' }}><span className="tag kick">Tá quase tudo pronto</span><h1 className="h1" style={{ fontSize: 28, lineHeight: 1.1 }}>Manda pro seu <span style={{ color: '#F5F04E' }}>pai, mãe ou responsável</span> assinar</h1><p style={{ fontSize: 16, lineHeight: 1.6, margin: 0 }}>Você tem menos de 18 anos, então ele ou ela precisa autorizar. É só abrir o link e assinar, sem baixar nada.</p><p className="card" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>Você já pode usar o app. Mas tem <b style={{ color: '#F5F04E' }}>{n === 1 ? 'só mais 1 dia' : `${n} dias`}</b> pra isso: sem a assinatura, ele trava.</p>
    <a className="btn" aria-disabled={!tk} href={href} onClick={() => setFoi(true)} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>MANDAR NO WHATSAPP</a>
    <button className="btn ghost" disabled={!tk} onClick={() => navigator.clipboard.writeText(link).then(() => { setCop(true); setFoi(true); })}>{cop ? 'Link copiado!' : 'Copiar o link'}</button><button className={foi ? 'btn' : ''} onClick={onFim} style={foi ? undefined : { background: 'none', border: 0, color: '#E2D6FA', padding: 12, textDecoration: 'underline' }}>{foi ? 'JÁ MANDEI, BORA PRO APP' : 'Mandar depois'}</button></div>;
}
export function EsperandoResponsavel({ profile, refresh, signOut }) {
  const { tk, link, href } = useLink(profile); const [cop, setCop] = useState(false);
  useEffect(() => { const t = setInterval(refresh, 15000); return () => clearInterval(t); }, []);
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, minHeight: '100dvh' }}><span className="tag kick">Acabou o prazo</span><h1 className="h1" style={{ fontSize: 28, lineHeight: 1.1 }}>Seu responsável precisa autorizar</h1><p style={{ fontSize: 16, lineHeight: 1.6, margin: 0 }}>Os 7 dias passaram e a autorização ainda não chegou. Manda o link pra ele ou ela: assim que assinar, o app abre de novo. Seus pontos continuam guardados.</p>
    <a className="btn" aria-disabled={!tk} href={href} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>MANDAR NO WHATSAPP</a>
    <button className="btn ghost" disabled={!tk} onClick={() => navigator.clipboard.writeText(link).then(() => setCop(true))}>{cop ? 'Link copiado!' : 'Copiar o link'}</button><button className="btn ghost" onClick={refresh}>Já autorizou? Atualizar</button><button onClick={signOut} style={{ background: 'none', border: 0, color: '#E2D6FA', padding: 12, textDecoration: 'underline' }}>Sair</button></div>;
}
