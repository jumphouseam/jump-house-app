import React, { useState } from 'react';
import { ligar, permissao } from '../lib/push.js';
// Primeira coisa que aparece depois do cadastro. O celular só libera com um toque da pessoa.
export default function PedirAvisos() {
  const [fora, setFora] = useState(() => { try { return sessionStorage.getItem('jh_avisos_depois') === '1'; } catch (e) { return false; } });
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const sai = () => { try { sessionStorage.setItem('jh_avisos_depois', '1'); } catch (e) {} setFora(true); };
  if (fora || (permissao() !== 'default' && !busy && !msg)) return null;
  const vai = async () => { setBusy(true); try { const r = await ligar(); if (r === 'ok') { sai(); return; } setMsg('Você não liberou. Dá pra ligar depois nas configurações do celular.'); } catch (e) { setMsg('Não deu pra ligar agora. Tenta de novo daqui a pouco.'); } setBusy(false); };
  return <div role="dialog" aria-modal="true" aria-label="Ligar os avisos" className="overlay" style={{ zIndex: 60, padding: 24, textAlign: 'center' }}>
    <span className="pop" style={{ fontSize: 84, lineHeight: 1 }} aria-hidden="true">🔔</span><h1 className="h1" style={{ fontSize: 28 }}>Liga os avisos</h1>
    <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, maxWidth: 320 }}>{msg || 'Check-in aberto, resultado das provas e recados da Jump House chegam direto no seu celular.'}</p>
    {!msg && <button className="btn pulse" disabled={busy} onClick={vai} style={{ marginTop: 12 }}>{busy ? 'LIGANDO...' : 'LIGAR AVISOS'}</button>}<button className="btn ghost" onClick={sai}>{msg ? 'Continuar' : 'Agora não'}</button></div>;
}
