import { useOcupado } from '../lib/atualiza.js';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
import { ADM } from '../lib/data.js';
import { convite, largarConvite, PESSOAS } from '../lib/convite.js';
import { Caixa, Assina, assinou, VERSAO } from '../components/Assinatura.jsx';
import Boneco from '../components/Boneco.jsx';
import Confetti from '../components/Confetti.jsx';
const SIGILO = ['Uso os dados só nas atividades da Jump House', 'Não envio prints, fotos, telefones nem planilhas pra quem não tem autorização', 'Não empresto meu acesso nem passo meu código', 'Não procuro menores em particular pra assuntos fora da minha função', 'Aviso no mesmo dia se eu perder o celular ou notar um acesso estranho'];
// Boas-vindas de quem recebeu o convite especial. Antes do login mostra só a saudação; depois, cadastro curto e os mimos.
export function Saudacao({ P, alto = 300 }) {
  return <div className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}><Confetti />
    <span className="tag kick" style={{ alignSelf: 'center' }}>👑 {P.tag}</span>
    <h1 className="h1 pop" style={{ fontSize: P.quem.length > 11 ? 31 : 37, lineHeight: 1.08, margin: 0 }}><span style={{ fontSize: 28, whiteSpace: 'nowrap' }}>{P.oi}</span><br /><span style={{ color: '#F5F04E' }}>{P.quem}</span></h1>
    <div style={{ position: 'relative', width: '100%', height: alto }}><div aria-hidden="true" style={{ position: 'absolute', inset: 0, margin: 'auto', width: alto, height: alto, borderRadius: '50%', background: 'repeating-conic-gradient(#F5F04E44 0deg 10deg, transparent 10deg 22deg)', WebkitMaskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', maskImage: 'radial-gradient(circle,#000 30%,transparent 70%)', animation: 'jhSpin 14s linear infinite' }} /><div style={{ position: 'relative', height: '100%' }}><Boneco avatar={P.avatar} nome={P.nome || 'Jump House'} T={ADM} /></div></div>
    <p style={{ margin: 0, fontSize: 17, lineHeight: 1.55 }}>{P.msg}</p></div>;
}
export default function Vip({ quem, onFim }) {
  useOcupado();
  const P = PESSOAS[quem]; const { profile, refresh } = useAuth(); const nav = useNavigate(); const casa = ['admin', 'observador'].includes(profile?.role);
  const [s, setS] = useState(0); const [f, setF] = useState({ nome: profile?.full_name || P.nome, zap: '', ok: false, ass: '' }); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [deu, setDeu] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [s]);
  const aceita = async () => {
    setBusy(true); setErr('');
    const { data, error } = await supabase.rpc('aceitar_convite', { p_codigo: convite(), p_nome: f.nome.trim(), p_whats: f.zap, p_versao: VERSAO });
    if (error) { setBusy(false); setErr(/convite_invalido/.test(error.message) ? 'Esse convite não vale mais. Pede um novo pra equipe da Jump House.' : /ja_tem_equipe/.test(error.message) ? 'Esse e-mail já está em uma equipe do app. Entra com outro e-mail ou fala com a equipe da Jump House.' : 'Não deu pra salvar agora. Confere a internet e tenta de novo.'); return; }
    if (data === 'ok' && !P.generico) supabase.functions?.invoke('boas-vindas-vip').catch(() => {});
    setDeu(data === 'ok'); setBusy(false); setS(2);
  };
  const fim = async () => { if (deu && !P.generico && !Object.keys(profile?.avatar || {}).length) await supabase.from('profiles').update({ avatar: P.avatar }).eq('id', profile.id); largarConvite(); await refresh(); onFim(); nav('/avatar', { replace: true }); };
  const pode = f.nome.trim().split(/\s+/).length >= 2 && f.zap.replace(/\D/g, '').length >= 10 && f.ok && assinou(f.ass, f.nome);
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
    <div className="stack fade" key={s} style={{ flex: 1 }}>
      {s === 0 && <Saudacao P={P} />}
      {s === 1 && <><span className="tag kick">Falta pouquinho</span><h1 className="h1" style={{ fontSize: 26 }}>{P.chama}, só confere aqui</h1>
        <label className="lbl" htmlFor="vn">Nome completo</label><input id="vn" className="field" autoComplete="name" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
        <label className="lbl" htmlFor="vz">WhatsApp</label><input id="vz" className="field" type="tel" inputMode="tel" autoComplete="tel" value={f.zap} onChange={(e) => setF({ ...f, zap: e.target.value })} placeholder="(92) 9 0000-0000" />
        <b style={{ marginTop: 8 }}>Como o seu acesso mostra dados dos jovens, a gente pede esse compromisso de todo mundo da administração:</b>
        <div className="card"><ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, lineHeight: 1.6 }}>{[...SIGILO, ...(P.sigilo || [])].map((x) => <li key={x}>{x}</li>)}</ul></div>
        <Caixa v={f.ok} set={(v) => setF({ ...f, ok: v })} t="Li e me comprometo" obrig>O acesso libera na hora.</Caixa>
        {Assina({ v: f.ass, set: (v) => setF({ ...f, ass: v }), nome: f.nome.trim() })}</>}
      {s === 2 && <><Confetti /><span className="tag kick">Tudo pronto</span><h1 className="h1" style={{ fontSize: 28 }}>Preparamos uns mimos</h1>
        {P.mimos.map(([i, t, d]) => <div key={t} className="card row" style={{ gap: 14 }}><span style={{ fontSize: 32 }} aria-hidden="true">{i}</span><span><b style={{ fontSize: 17 }}>{t}</b><br /><span style={{ fontSize: 15, color: '#E2D6FA' }}>{d}</span></span></div>)}
        <p style={{ margin: 0, fontSize: 16 }}>Agora vem a parte boa: montar o seu avatar.</p></>}
      {err && <p role="alert" style={{ color: '#ffb0b0', margin: 0 }}>{err}</p>}
    </div>
    <button className="btn pulse" style={{ marginTop: 18 }} disabled={busy || (s === 1 && !pode)} onClick={() => (s === 0 ? (casa ? aceita() : setS(1)) : s === 1 ? aceita() : fim())}>{busy ? 'SÓ UM INSTANTE...' : s === 0 ? P.fim : s === 1 ? 'ASSINAR E ENTRAR' : 'MONTAR MEU AVATAR'}</button>
  </div>;
}
