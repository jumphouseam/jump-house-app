import LinksTermos from '../components/Termos.jsx';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { limpar, sugestao, valido } from '../lib/email.js';
import { esperando, esquecer, guardar } from '../lib/pendente.js';
import { levar } from '../lib/instalar.js';
import { PESSOAS } from '../lib/convite.js';
import { supabase, DEMO } from '../lib/supabase.js';
const Saudacao = lazy(() => import('./Vip.jsx').then((m) => ({ default: m.Saudacao })));
export default function Entrada({ quem }) {
  const P = PESSOAS[quem]; const adm = localStorage.getItem('jh_adm') === '1';
  const [email, setEmail] = useState(() => esperando() || ''); const [sent, setSent] = useState(() => Boolean(esperando())); const [showMail, setShowMail] = useState(!DEMO || Boolean(esperando())); const [err, setErr] = useState(''); const [code, setCode] = useState(''); const [busy, setBusy] = useState(false);
  const [dica, setDica] = useState(null); const [espera, setEspera] = useState(0); const [info, setInfo] = useState('');
  useEffect(() => { if (espera <= 0) return undefined; const t = setTimeout(() => setEspera(espera - 1), 1000); return () => clearTimeout(t); }, [espera]);
  const verify = async (c) => { const token = (typeof c === 'string' ? c : code).trim(); setBusy(true); setErr(''); const { error } = await supabase.auth.verifyOtp({ email: limpar(email), token, type: 'email' }); setBusy(false); if (!error) esquecer(); else setErr('Esse código não funcionou. Use o do e-mail mais recente ou toque em Reenviar código.'); };
  const colar = async () => { setErr(''); try { const t = ((await navigator.clipboard.readText()).match(/\b\d{6,8}\b/) || [])[0]; if (!t) { setErr('Ainda não tem código copiado. Copia no e-mail e volta aqui.'); return; } setCode(t); verify(t); } catch (e) { setErr('Segura o dedo no campo e toca em Colar.'); } };
  const google = () => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + import.meta.env.BASE_URL } });
  const mail = async (forcar) => {
    const e = limpar(typeof forcar === 'string' ? forcar : email); setEmail(e);
    const s = sugestao(e); if (s && forcar === undefined) { setDica(s); return; }
    setDica(null); setErr(''); setInfo(''); setBusy(true); const { error } = await supabase.auth.signInWithOtp({ email: e, options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL + levar() } });
    setBusy(false); if (error) { setErr(error.status === 429 ? 'Espera um minutinho e pede o código de novo.' : 'Não deu pra enviar agora. Tenta de novo em alguns minutos.'); if (error.status === 429) setEspera(60); return; }
    if (sent) setInfo('Código novo enviado! O anterior não vale mais.'); setCode(''); guardar(e); setSent(true); setEspera(60);
  };
  return (
    <div className="screen plain solo" style={{ display: 'flex', flexDirection: 'column', background: 'radial-gradient(90% 50% at 50% 18%, #7A28D2 0%, rgba(122,40,210,0) 70%), #12082A url(img/bg.webp) center/cover' }}>
      {P && !sent ? <div style={{ margin: '16px 0 22px' }}><Suspense fallback={<div style={{ height: 420 }} />}><Saudacao P={P} alto={270} /></Suspense></div> : <div className="stack" style={{ alignItems: 'center', marginTop: 40, textAlign: 'center' }}>
        <img className="pop" src="img/logo.png" alt="Jump House" style={{ width: 84 }} />
        <h1 className="h1 fade" style={{ fontSize: 44, animationDelay: '.3s' }}>JUMP<br />HOUSE</h1>
        <span className="tag fade" style={{ animationDelay: '.45s' }}>Rede de jovens · MIR Sede</span>
        {localStorage.getItem('jh_vip') === 'helcio' && <span className="tag kick fade" style={{ animationDelay: '.6s', marginTop: 10 }}>👑 Convite especial · Pastor Helcio</span>}
        {localStorage.getItem('jh_vip') === 'lider' && <span className="tag kick fade" style={{ animationDelay: '.6s', marginTop: 10, alignSelf: 'center' }}>🔥 Convite especial · Liderança da rede</span>}
        {adm && <span className="tag kick fade" style={{ animationDelay: '.6s', marginTop: 10, alignSelf: 'center' }}>{localStorage.getItem('jh_adm_nome') ? `🔑 ${localStorage.getItem('jh_adm_nome')}, bem-vindo à administração` : '🔑 Bem-vindo à equipe da administração'}</span>}
      </div>}
      {!sent && !P && <img className="float fade" src="img/grupo.webp" alt="Os mascotes das quatro equipes" style={{ width: '100%', marginTop: 20, animationDelay: '.7s', filter: 'drop-shadow(0 20px 24px rgba(0,0,0,.6))' }} />}
      <div className="stack fade" style={{ marginTop: sent ? 24 : 'auto', animationDelay: sent ? '0s' : '1s' }}>
        {!showMail && <>
          <button className="btn" style={{ background: '#fff', fontFamily: 'Sora', fontWeight: 700 }} onClick={google}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
            Continuar com Google
          </button>
          <button className="btn ghost" onClick={() => setShowMail(true)}>Entrar com e-mail</button>
        </>}
        {showMail && !sent && <>
          <label className="lbl" htmlFor="em">Seu e-mail</label>
          <input id="em" className="field" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="voce@email.com" value={email} onChange={(e) => { setDica(null); setEmail(e.target.value); }} />
          {dica ? <div className="card stack" style={{ borderColor: '#F39A1E' }}><span>Você quis dizer<br /><b style={{ color: '#F5F04E', fontSize: 17, wordBreak: 'break-all' }}>{dica}</b>?</span><button className="btn" disabled={busy} onClick={() => mail(dica)}>SIM, CORRIGIR E ENVIAR</button><button className="btn ghost" disabled={busy} onClick={() => mail(email)}>Não, está certo assim</button></div>
            : <button className="btn" disabled={!valido(email) || busy} onClick={() => mail()}>{busy ? 'ENVIANDO...' : 'RECEBER CÓDIGO DE ACESSO'}</button>}
          {DEMO && <button className="btn ghost" onClick={() => setShowMail(false)}>Voltar</button>}
          {err && <p className="muted">{err}</p>}
        </>}
        {sent && <>
          <div className="card"><b>Confere seu e-mail!</b><p className="muted" style={{ margin: '6px 0 0' }}>Mandamos um código pra <b style={{ color: '#F5F04E', wordBreak: 'break-all' }}>{email}</b>. Copia o código no e-mail, <b style={{ color: '#fff' }}>volta aqui</b> e toca em COLAR CÓDIGO. Se preferir, é só digitar. Não achou? Olha no Spam e em Promoções.</p></div>
          <label className="lbl" htmlFor="cd">Código do e-mail</label>
          <input id="cd" className="field" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ fontSize: 26, letterSpacing: '.4em', textAlign: 'center' }} />
          {code.length < 6 && navigator.clipboard?.readText ? <button className="btn pulse" disabled={busy} onClick={colar}>COLAR CÓDIGO</button> : <button className="btn" disabled={code.length < 6 || busy} onClick={() => verify()}>{busy ? 'ENTRANDO...' : 'ENTRAR'}</button>}
          {(err || info) && <p role="status" style={{ margin: 0, fontSize: 15, fontWeight: 700, color: err ? '#FFC2A8' : '#C4F25A' }}>{err || info}</p>}
          <button className="btn ghost" disabled={espera > 0 || busy} onClick={() => mail(email)}>{espera > 0 ? `Reenviar código em ${espera}s` : 'REENVIAR CÓDIGO'}</button>
          <button className="btn ghost" onClick={() => { esquecer(); setSent(false); setCode(''); setErr(''); setInfo(''); }}>E-mail errado? Corrigir</button>
        </>}
        <p className="muted" style={{ textAlign: 'center', fontSize: 14, margin: 0, color: '#fff', background: 'rgba(18,8,42,.88)', borderRadius: 16, padding: '6px 12px' }}>Ao continuar, você aceita os <LinksTermos /> da Jump House.</p>
      </div>
    </div>
  );
}
