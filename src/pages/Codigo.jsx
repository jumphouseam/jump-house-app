import React, { useState } from 'react';
// Aberta pelo botão do e-mail. O código vem depois do #, então nunca é enviado pra servidor nenhum.
export default function Codigo() {
  const code = (window.location.hash.match(/^#(\d{6,8})$/) || [])[1]; const [ok, setOk] = useState(false); const [err, setErr] = useState(false);
  const copiar = async () => { try { await navigator.clipboard.writeText(code); setOk(true); } catch (e) { setErr(true); } };
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, textAlign: 'center', alignItems: 'center' }}>
    <img src="img/logo.png" alt="Jump House" style={{ width: 70 }} />
    {code ? <><h1 className="h1" style={{ fontSize: 26 }}>Seu código</h1>
      <div className="card" style={{ width: '100%', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 40, letterSpacing: '.12em', color: '#F5F04E', userSelect: 'all', WebkitUserSelect: 'all' }}>{code}</div>
      <button className="btn pulse" style={{ height: 66 }} onClick={copiar}>{ok ? 'COPIADO! ✅' : 'COPIAR CÓDIGO'}</button>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{ok ? <>Agora volta pro app da <b>Jump House</b> e toca em <b style={{ color: '#F5F04E' }}>COLAR CÓDIGO</b>.</> : err ? 'Não deu pra copiar. Segura o dedo no número e toca em Copiar.' : 'Toca no botão e volta pro app.'}</p></>
      : <p className="muted">Não achamos o código. Volta no e-mail e toca no botão de novo.</p>}
  </div>;
}
