import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { esperando, esquecer } from '../lib/pendente.js';
import { ANDROID, IOS, instalado } from '../lib/instalar.js';
// Aberta pelo botão do e-mail. O código vem depois do #, então nunca é enviado pra página nenhuma.
// Se o pedido do código saiu deste mesmo aparelho, entra direto. Se não, mostra o código pra copiar (caso do iPhone, que abre o link no Safari).
export default function Codigo() {
  const [code] = useState(() => (window.location.hash.match(/^#(\d{6,8})$/) || [])[1]); const nav = useNavigate(); const foi = useRef(false);
  const [st, setSt] = useState(() => (code && esperando() ? 'entrando' : 'copiar')); const [ok, setOk] = useState(false); const [err, setErr] = useState(false);
  useEffect(() => {
    if (st !== 'entrando' || foi.current) return; foi.current = true;
    supabase.auth.verifyOtp({ email: esperando(), token: code, type: 'email' }).then(({ error }) => {
      if (error) { setSt('falhou'); return; }
      esquecer(); if (instalado() || !(IOS || ANDROID)) nav('/', { replace: true }); else setSt('entrou');
    }).catch(() => setSt('falhou'));
  }, []);
  const copiar = async () => { try { await navigator.clipboard.writeText(code); setOk(true); } catch (e) { setErr(true); } };
  return <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, textAlign: 'center', alignItems: 'center' }}>
    <img src="img/logo.png" alt="Jump House" style={{ width: 70 }} />
    {st === 'entrando' ? <h1 className="h1" role="status" style={{ fontSize: 28 }}>Entrando...</h1>
      : st === 'entrou' ? <><h1 className="h1" style={{ fontSize: 30 }}>Pronto, você entrou!</h1><img src="icon-192.png" alt="Ícone do app Jump House" style={{ width: 120, borderRadius: 28 }} /><p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>Agora abre a <b>Jump House</b> por esse ícone, na sua tela de início.</p></>
      : st === 'falhou' ? <><h1 className="h1" style={{ fontSize: 26 }}>Esse código não vale mais</h1><p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>Ele vence rápido, e só o do último e-mail funciona. Pede um novo no app.</p><button className="btn" onClick={() => nav('/', { replace: true })}>VOLTAR PRO APP</button></>
      : code ? <><h1 className="h1" style={{ fontSize: 26 }}>Seu código</h1>
        <div className="card" style={{ width: '100%', fontFamily: 'Unbounded', fontWeight: 900, fontSize: 40, letterSpacing: '.12em', color: '#F5F04E', userSelect: 'all', WebkitUserSelect: 'all' }}>{code}</div>
        <button className="btn pulse" style={{ height: 66 }} onClick={copiar}>{ok ? 'COPIADO!' : 'COPIAR CÓDIGO'}</button>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{ok ? <>Agora abre a <b>Jump House</b> pelo ícone na tela de início e toca em <b style={{ color: '#F5F04E' }}>COLAR CÓDIGO</b>.</> : err ? 'Não deu pra copiar. Segura o dedo no número e toca em Copiar.' : <>Toca no botão. Depois <b>volta pra Jump House</b> pelo ícone na tela de início e toca em <b style={{ color: '#F5F04E' }}>COLAR CÓDIGO</b>.</>}</p></>
      : <p className="muted">Não achamos o código. Volta no e-mail e toca no botão de novo.</p>}
  </div>;
}
