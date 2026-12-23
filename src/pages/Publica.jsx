import React from 'react';
import { CONTATO, TEXTOS, Texto } from '../components/Termos.jsx';
// Páginas abertas pra qualquer pessoa, sem login: /privacidade, /termos e /suporte
const AJUDA = [
  ['Fale com a gente', `Escreva pra ${CONTATO} e conte o que aconteceu. Se puder, mande um print da tela.`],
  ['O código não chegou', 'Olhe no Spam e em Promoções, confira se o e-mail está certo e toque em Reenviar código.'],
  ['O check-in não funciona', 'O check-in só abre no horário do encontro e no local dele. Libere a câmera e a localização do app nas configurações do celular.'],
  ['Como apagar a sua conta', `No app, abra a página da Jump House, vá até o fim e toque em Apagar minha conta. Se não conseguir entrar, escreva pra ${CONTATO}.`],
  ['Sou pai, mãe ou responsável', `Pra ver, corrigir ou apagar os dados do seu filho ou da sua filha, escreva pra ${CONTATO}.`],
];
export default function Publica({ qual }) {
  const t = TEXTOS[qual];
  return (
    <div className="screen solo"><div style={{ maxWidth: 640, margin: '0 auto' }}>
      <img src="img/logo.png" alt="Jump House" style={{ width: 54 }} />
      {t ? <Texto t={t} /> : <Texto t={{ titulo: 'Suporte', blocos: AJUDA }} semData />}
      <p style={{ fontSize: 15 }}>{[['suporte', 'Suporte'], ['privacidade', 'Privacidade'], ['termos', 'Termos de uso']].filter(([k]) => k !== qual).map(([k, n], i) => <span key={k}>{i > 0 && ' · '}<a href={k} style={{ color: '#F5F04E', fontWeight: 700 }}>{n}</a></span>)}</p>
    </div></div>
  );
}
