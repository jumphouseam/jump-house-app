import { NATIVO } from '../lib/nativo.js';
import React, { useEffect, useState } from 'react';
import { ligar, permissao, renovar } from '../lib/push.js';
export default function LigarAvisos({ sempre }) {
  const [p, setP] = useState(permissao()); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  useEffect(() => { renovar(); }, []);
  const vai = async () => { setBusy(true); try { const r = await ligar(); setP(permissao()); setMsg(r === 'ok' ? 'Avisos ligados! Já mandamos um de teste.' : 'Você não liberou. Dá pra ligar nas configurações do celular.'); } catch (e) { setMsg('Não deu pra ligar agora. Tenta de novo.'); } setBusy(false); };
  if (NATIVO) return null; // no app da loja os avisos dependem da conta da Apple
  if (p === 'sem_suporte') return sempre ? <p className="muted">Pra receber avisos, abra o app pelo ícone na tela de início.</p> : null;
  if (p === 'granted' && !msg) return sempre ? <p className="muted">🔔 Avisos ligados neste celular.</p> : null;
  if (p === 'denied' && !msg) return sempre ? <p className="muted">Os avisos estão bloqueados nas configurações deste celular.</p> : null;
  return <div className="card stack" style={{ marginTop: 12, borderColor: '#F5F04E' }}><div className="row" style={{ gap: 14 }}><span style={{ fontSize: 28 }} aria-hidden="true">🔔</span><span style={{ flex: 1 }}><b>Fica por dentro de tudo</b><br /><span className="muted" style={{ fontSize: 13 }}>{msg || 'Receba os recados da Jump House no celular'}</span></span></div>{!msg && <button className="btn" style={{ height: 48 }} disabled={busy} onClick={vai}>{busy ? 'LIGANDO...' : 'LIGAR AVISOS'}</button>}</div>;
}
