import React, { useState } from 'react';
import { supabase, DEMO } from '../lib/supabase.js';
export default function Entrada() {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [showMail, setShowMail] = useState(!DEMO); const [err, setErr] = useState(''); const [code, setCode] = useState(''); const [busy, setBusy] = useState(false);
  const verify = async (c) => { const token = (typeof c === 'string' ? c : code).trim(); setBusy(true); setErr(''); const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'email' }); setBusy(false); if (error) setErr('Código inválido ou expirado. Confere o e-mail ou pede um novo.'); };
  const colar = async () => { setErr(''); try { const t = ((await navigator.clipboard.readText()).match(/\b\d{6,8}\b/) || [])[0]; if (!t) { setErr('Ainda não tem código copiado. Copia no e-mail e volta aqui.'); return; } setCode(t); verify(t); } catch (e) { setErr('Segura o dedo no campo e toca em Colar.'); } };
  const google = () => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + import.meta.env.BASE_URL } });
  const mail = async () => {
    setErr(''); const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL + (localStorage.getItem('jh_adm') === '1' ? '?adm=1' : localStorage.getItem('jh_vip') === 'lider' ? '?lider=1' : localStorage.getItem('jh_vip') ? '?boss=1' : localStorage.getItem('jh_convite') ? '?c=' + localStorage.getItem('jh_convite') : '') } });
    if (error) setErr('Não deu pra enviar agora. Tenta de novo em alguns minutos.'); else setSent(true);
  };
  return (
    <div className="screen plain solo" style={{ display: 'flex', flexDirection: 'column', background: 'radial-gradient(90% 50% at 50% 18%, #7A28D2 0%, rgba(122,40,210,0) 70%), #12082A url(img/bg.webp) center/cover' }}>
      <div className="stack" style={{ alignItems: 'center', marginTop: 40, textAlign: 'center' }}>
        <img className="pop" src="img/logo.png" alt="Jump House" style={{ width: 84 }} />
        <h1 className="h1 fade" style={{ fontSize: 44, animationDelay: '.3s' }}>JUMP<br />HOUSE</h1>
        <span className="tag fade" style={{ animationDelay: '.45s' }}>Rede de jovens · MIR Sede</span>
        {localStorage.getItem('jh_vip') === 'helcio' && <span className="tag kick fade" style={{ animationDelay: '.6s', marginTop: 10 }}>👑 Convite especial · Pastor Helcio</span>}
        {localStorage.getItem('jh_vip') === 'lider' && <span className="tag kick fade" style={{ animationDelay: '.6s', marginTop: 10, alignSelf: 'center' }}>🔥 Convite especial · Liderança da rede</span>}
      </div>
      <img className="float fade" src="img/grupo.webp" alt="Os mascotes das quatro equipes" style={{ width: '100%', marginTop: 20, animationDelay: '.7s', filter: 'drop-shadow(0 20px 24px rgba(0,0,0,.6))' }} />
      <div className="stack fade" style={{ marginTop: 'auto', animationDelay: '1s' }}>
        {!showMail && <>
          <button className="btn" style={{ background: '#fff', fontFamily: 'Sora', fontWeight: 700 }} onClick={google}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
            Continuar com Google
          </button>
          <button className="btn ghost" onClick={() => setShowMail(true)}>Entrar com e-mail</button>
        </>}
        {showMail && !sent && <>
          <label className="lbl" htmlFor="em">Seu e-mail</label>
          <input id="em" className="field" type="email" inputMode="email" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" disabled={!email.includes('@')} onClick={mail}>RECEBER CÓDIGO DE ACESSO</button>
          {DEMO && <button className="btn ghost" onClick={() => setShowMail(false)}>Voltar</button>}
          {err && <p className="muted">{err}</p>}
        </>}
        {sent && <>
          <div className="card"><b>Confere seu e-mail!</b><p className="muted" style={{ margin: '6px 0 0' }}>Mandamos um código pra {email}. Copia, volta aqui e toca em COLAR. Não achou? Olha no Spam e em Promoções.</p></div>
          <label className="lbl" htmlFor="cd">Código do e-mail</label>
          <input id="cd" className="field" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ fontSize: 26, letterSpacing: '.4em', textAlign: 'center' }} />
          {code.length < 6 && navigator.clipboard?.readText ? <button className="btn pulse" disabled={busy} onClick={colar}>COLAR CÓDIGO</button> : <button className="btn" disabled={code.length < 6 || busy} onClick={() => verify()}>{busy ? 'ENTRANDO...' : 'ENTRAR'}</button>}
          <button className="btn ghost" onClick={() => { setSent(false); setCode(''); setErr(''); }}>Usar outro e-mail</button>
          {err && <p className="muted">{err}</p>}
        </>}
        <p className="muted" style={{ textAlign: 'center', fontSize: 11 }}>Ao continuar, você aceita os Termos de uso e a Política de privacidade da Jump House.</p>
      </div>
    </div>
  );
}
