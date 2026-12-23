import React, { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/auth.jsx';
export default function ApagarConta() {
  const { signOut, previa } = useAuth(); const [aberto, setAberto] = useState(false); const [txt, setTxt] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  if (previa) return null;
  const ok = txt.trim().toUpperCase() === 'APAGAR';
  const vai = async () => {
    setBusy(true); setErr('');
    const { data, error } = await supabase.functions.invoke('excluir-conta', { body: { confirmar: 'APAGAR' } });
    if (error || !data?.ok) { setBusy(false); setErr(data?.motivo === 'unico_admin' ? 'Você é o único administrador. Coloque outra pessoa como admin antes de apagar a sua conta.' : 'Não deu pra apagar agora. Tenta de novo em alguns minutos.'); return; }
    try { ['jh_adm', 'jh_vip', 'jh_convite'].forEach((k) => localStorage.removeItem(k)); } catch (e) {}
    await signOut();
  };
  if (!aberto) return <button type="button" onClick={() => setAberto(true)} style={{ width: '100%', minHeight: 48, marginTop: 8, background: 'none', border: 0, font: 'inherit', fontWeight: 700, color: '#FFC2A8', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Apagar minha conta</button>;
  return (
    <div className="card stack" style={{ marginTop: 16, borderColor: '#FF8A5C' }}>
      <b style={{ fontSize: 18 }}>Apagar sua conta?</b>
      <span>Seu cadastro, suas fotos, seus check-ins, seus pontos e as respostas do devocional são apagados. Os pontos que você somou saem do placar da equipe. Não dá pra desfazer.</span>
      <label className="lbl" htmlFor="ap">Pra confirmar, escreva APAGAR</label>
      <input id="ap" className="field" autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={txt} onChange={(e) => setTxt(e.target.value)} />
      {err && <p role="alert" style={{ margin: 0, fontWeight: 700, color: '#FFC2A8' }}>{err}</p>}
      <button className="btn" style={{ background: '#FF8A5C' }} disabled={!ok || busy} onClick={vai}>{busy ? 'APAGANDO...' : 'APAGAR PRA SEMPRE'}</button>
      <button className="btn ghost" disabled={busy} onClick={() => { setAberto(false); setTxt(''); setErr(''); }}>Voltar</button>
    </div>
  );
}
