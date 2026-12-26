import React, { useEffect, useState } from 'react';
import { IOS, IOS_CHROME, EMBUTIDO, instalar, ouvir, pular, abrirFora, podeInstalar, prepararIOS } from '../lib/instalar.js';
import Confetti from '../components/Confetti.jsx';
const Am = ({ children }) => <span style={{ color: '#F5F04E' }}>{children}</span>;
const Share = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" /></svg>;
const Mais = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M12 8v8M8 12h8" /></svg>;
const Pontos = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="12" cy="19" r="2.2" /></svg>;
const Ok = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l5 5L20 7" /></svg>;
const Passo = ({ i, t, d }) => <div className="card row" style={{ gap: 14 }}><span style={{ width: 50, height: 50, flexShrink: 0, borderRadius: 16, background: '#F5F04E', color: '#1A0B2E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i}</span><span><b style={{ fontSize: 16 }}>{t}</b>{d && <><br /><span className="muted" style={{ fontSize: 14 }}>{d}</span></>}</span></div>;

export default function Instalar({ onPular }) {
  const [s, setS] = useState(0); const [auto, setAuto] = useState(podeInstalar());
  useEffect(() => { if (window.location.pathname + '/' === import.meta.env.BASE_URL) window.history.replaceState(window.history.state, '', import.meta.env.BASE_URL + window.location.search); prepararIOS(); const off = ouvir(() => setAuto(podeInstalar())); const ok = () => setS(2); window.addEventListener('appinstalled', ok); return () => { off(); window.removeEventListener('appinstalled', ok); }; }, []);
  const convidado = Boolean(localStorage.getItem('jh_convite')); const especial = Boolean(localStorage.getItem('jh_cv')); const [saida, setSaida] = useState(false);
  // A saída só aparece depois de um tempo, pra pessoa tentar instalar primeiro.
  useEffect(() => { if (s === 0) return undefined; const t = setTimeout(() => setSaida(true), 40000); return () => clearTimeout(t); }, [s]);
  const seguir = () => { pular(); onPular(); };
  const direto = async () => { if (await instalar()) setS(2); };
  return (
    <div className="screen plain solo" style={{ display: 'flex', flexDirection: 'column', background: 'radial-gradient(90% 50% at 50% 18%, rgba(122,40,210,.75) 0%, rgba(122,40,210,0) 70%), linear-gradient(rgba(14,5,32,.55),rgba(14,5,32,.7)), #12082A url(img/bg.webp) center/cover' }}>
      <div className="stack fade" key={s} style={{ flex: 1, justifyContent: s === 1 ? 'flex-start' : 'center' }}>
        {s === 0 && <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <img className="pop" src="img/logo.png" alt="Jump House" style={{ width: 70 }} />
          <h1 className="h1 pop" style={{ fontSize: 52 }}>OPA!</h1>
          <h2 className="h1" style={{ fontSize: 27, lineHeight: 1.1 }}>{especial ? <>Tem um convite feito <Am>só pra você</Am></> : convidado ? <>Você foi <Am>convidado</Am>!</> : <>Você gosta de <Am>novidade</Am>, né?</>}</h2>
          <img className="float" src="img/grupo.webp" alt="Os mascotes das quatro equipes" style={{ width: '100%', margin: '6px 0' }} />
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{especial ? <>Instala o app da <b>Jump House</b> pra abrir o que a gente preparou. Leva 10 segundos.</> : convidado ? <>Instala o app da <b>Jump House</b> pra entrar na mesma equipe de quem te chamou e já começar a pontuar.</> : <>A <b>Jump House</b> agora tem aplicativo. O primeiro passo é instalar. Leva 10 segundos.</>}</p>
        </div>}
        {s === 1 && <>
          <span className="tag kick">Leva 10 segundos</span>
          <h1 className="h1" style={{ fontSize: 27, lineHeight: 1.1 }}>Primeiro, bota o app na sua <Am>tela de início</Am></h1>
          {EMBUTIDO ? <>
            <p className="muted" style={{ margin: 0, fontSize: 16 }}>Você abriu por dentro de outro aplicativo, e por aqui não dá pra instalar.</p>
            <button className="btn pulse" onClick={abrirFora}>{IOS ? 'ABRIR NO SAFARI' : 'ABRIR NO CHROME'}</button><p className="muted" style={{ margin: 0 }}>Não abriu? Faz assim:</p>
            <Passo i={<Pontos />} t="Toca no menu dessa tela" d="Costuma ser os três pontinhos, no canto de cima" />
            <Passo i={<Ok />} t={IOS ? 'Escolhe abrir no Safari' : 'Escolhe abrir no Chrome'} d="Aí essa tela aparece de novo, pronta pra instalar" />
          </> : IOS ? <>
            <Passo i={<Share />} t="Toca em Compartilhar" d={IOS_CHROME ? 'É esse ícone, do lado do endereço' : 'É esse ícone, embaixo da tela. Não apareceu? Toca nos três pontinhos ••• primeiro'} />
            <Passo i={<Mais />} t="Adicionar à Tela de Início" d="Desce a lista até achar. Se precisar, toca em Ver mais" />
            <Passo i={<Ok />} t="Toca em Adicionar" d="Se aparecer Abrir como App, deixa ligado" />
          </> : auto ? <>
            <div style={{ display: 'flex', justifyContent: 'center', margin: '18px 0' }}><img className="float" src="icon-192.png" alt="Ícone do app Jump House" style={{ width: 132, borderRadius: 30 }} /></div>
            <button className="btn pulse" onClick={direto}>INSTALAR AGORA</button>
            <p className="muted" style={{ textAlign: 'center' }}>Seu celular vai perguntar. É só confirmar.</p>
          </> : <>
            <Passo i={<Pontos />} t="Toca nos três pontinhos" d="Ficam no canto de cima do navegador" />
            <Passo i={<Mais />} t="Adicionar à tela inicial" d="Em alguns celulares aparece Instalar app" />
            <Passo i={<Ok />} t="Confirma em Instalar ou Adicionar" />
          </>}
        </>}
        {s === 2 && <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <Confetti /><img className="pop float" src="icon-192.png" alt="Ícone do app Jump House" style={{ width: 140, borderRadius: 32 }} />
          <h1 className="h1" style={{ fontSize: 32, lineHeight: 1.1 }}>Agora procura <Am>esse ícone</Am></h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>Sai do navegador, acha a Jump House na sua tela de início e <b>abre por lá</b>. É no app que você escolhe a sua equipe.</p>
        </div>}
      </div>
      <div className="stack" style={{ marginTop: 20 }}>
        {s === 0 && <button className="btn" onClick={() => { setS(1); if (podeInstalar()) direto(); }}>INSTALAR O APP</button>}
        {s === 1 && !EMBUTIDO && !(auto && !IOS) && <button className="btn" onClick={() => setS(2)}>JÁ COLOQUEI</button>}
        {s === 2 && <button className="btn ghost" onClick={() => setS(1)}>Não achei, ver de novo</button>}
        {s > 0 && saida && <button onClick={seguir} style={{ background: 'none', border: 0, color: '#E2D6FA', fontSize: 14, padding: 12, textDecoration: 'underline' }}>Não consegui, continuar por aqui</button>}
      </div>
    </div>
  );
}
