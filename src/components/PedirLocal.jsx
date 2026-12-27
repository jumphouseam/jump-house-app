import React, { useState } from 'react';
import { IOS } from '../lib/instalar.js';
// Pega a posição. Dentro de prédio o GPS demora: se estourar o tempo, tenta de novo pela rede e pelo wi-fi.
export function pegarLocal(ok, falha) {
  if (!navigator.geolocation) { falha('negou'); return; }
  const erro = (e) => falha(e?.code === 1 ? 'negou' : 'nao_achou');
  navigator.geolocation.getCurrentPosition(ok, (e) => {
    if (e?.code === 1) { erro(e); return; }
    navigator.geolocation.getCurrentPosition(ok, erro, { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 });
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}
const PASSOS = IOS
  ? ['Abre os Ajustes do iPhone e entra em Privacidade e Segurança', 'Toca em Serviços de Localização e deixa ligado', 'Na mesma tela, toca em Sites do Safari e escolhe Durante o Uso do App, com Localização Precisa ligada', 'Fecha a Jump House por completo, abre de novo e faz o check-in']
  : ['Puxa a barra de cima do celular e liga a Localização', 'Segura o ícone da Jump House, toca em Informações do app e depois em Permissões', 'Em Localização, escolhe Permitir durante o uso, com Local preciso ligado', 'Volta aqui e toca em TENTAR DE NOVO'];
const TXT = {
  negou: ['Falta liberar a sua localização', 'O check-in precisa dela pra confirmar que você está no culto. Toca no botão e, quando o celular perguntar, escolhe Permitir.', 'TENTAR DE NOVO'],
  nao_achou: ['Seu celular não achou onde você está', 'Confere se a localização está ligada e chega mais perto de uma porta ou janela.', 'TENTAR DE NOVO'],
  erro: ['Não deu certo dessa vez', 'Pode ter sido a internet. A sua selfie está guardada, é só tentar de novo.', 'TENTAR DE NOVO'],
  longe: ['O celular diz que você está longe da igreja', 'Se você está no MIR Sede, liga a localização precisa e tenta de novo.', 'TENTAR DE NOVO'],
};
export default function PedirLocal({ motivo, vezes, busy, onTentar, onSair, onAjuda }) {
  const [abre, setAbre] = useState(false); const [t, d, b] = TXT[motivo] || TXT.negou; const geo = motivo !== 'erro'; const passos = geo && (abre || vezes > 1);
  return <div className="overlay" role="dialog" aria-modal="true" aria-label={t} style={{ justifyContent: 'flex-start', overflowY: 'auto', paddingTop: 'calc(env(safe-area-inset-top) + 48px)' }}>
    <span style={{ fontSize: 56 }} aria-hidden="true">📍</span>
    <h2 className="h1" style={{ fontSize: 25, lineHeight: 1.15, margin: 0 }}>{t}</h2>
    <p style={{ fontSize: 17, lineHeight: 1.5, maxWidth: 340, margin: 0 }}>{d}</p>
    <button className="btn pulse" style={{ marginTop: 10, width: '100%', maxWidth: 340, flexShrink: 0 }} disabled={busy} onClick={onTentar}>{busy ? 'PROCURANDO...' : b}</button>
    {onAjuda && <button className="btn purple" style={{ width: '100%', maxWidth: 340, flexShrink: 0 }} disabled={busy} onClick={onAjuda}>🆘 PEDIR AJUDA</button>}
    {passos ? <div className="card" style={{ textAlign: 'left', maxWidth: 340, width: '100%', flexShrink: 0 }}><b style={{ fontSize: 16 }}>Não apareceu a pergunta? Faz assim:</b><ol style={{ margin: '10px 0 0', paddingLeft: 22, fontSize: 16, lineHeight: 1.5 }}>{PASSOS.map((p) => <li key={p} style={{ marginBottom: 8 }}>{p}</li>)}</ol></div>
      : geo && <button className="btn ghost" style={{ width: '100%', maxWidth: 340, flexShrink: 0 }} onClick={() => setAbre(true)}>Não apareceu a pergunta</button>}
    <button className="btn ghost" style={{ width: '100%', maxWidth: 340, flexShrink: 0 }} disabled={busy} onClick={onSair}>Agora não</button>
  </div>;
}
