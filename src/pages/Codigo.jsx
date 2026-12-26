import React, { useState } from 'react';
// O e-mail novo não tem botão. Esta página fica só pra quem abrir um e-mail antigo: mostra o código pra copiar e não entra nem leva pra lugar nenhum.
// O código vem depois do #, então nunca é enviado pra página nenhuma.
export default function Codigo() {
  const [code] = useState(() => (window.location.hash.match(/^#(\d{6,8})$/) || [])[1]); const [ok, setOk] = useState(false); const [err, setErr] = useState(false);
  const copiar = async () => { try { await navigator.clipboard.writeText(code); setOk(true); } catch (e) { setErr(true); } };
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, textAlign: 'center', alignItems: 'center' }}>
    <img src="img/logo.png" alt="Jump House" style={{ width: 70 }} />
    {code ? <><h1 className="h1" style={{ fontSize: 26 }}>Seu código</h1>
      <div className="card" style={{ width: '100%', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 40, letterSpacing: '.12em', color: '#F5F04E', userSelect: 'all', WebkitUserSelect: 'all' }}>{code}</div>
      <button className="btn pulse" style={{ height: 66 }} onClick={copiar}>{ok ? 'COPIADO!' : 'COPIAR CÓDIGO'}</button>
      <p role="status" style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{err ? 'Não deu pra copiar. Segura o dedo no número e toca em Copiar.' : <>{ok ? 'Agora volta' : 'Copia e volta'} pra <b>Jump House</b>, onde você pediu o código, e toca em <b style={{ color: '#F5F04E' }}>COLAR CÓDIGO</b>.</>}</p></>
      : <p className="muted">Não achamos o código. Ele está no e-mail que a gente mandou.</p>}
  </div>;
}
