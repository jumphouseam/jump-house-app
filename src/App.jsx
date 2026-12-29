import React, { useEffect, useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { TEAMS } from './lib/data.js';
import Instalar from './pages/Instalar.jsx';
import { deveInstalar } from './lib/instalar.js';
import Entrada from './pages/Entrada.jsx';
import Cadastro from './pages/Cadastro.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Home from './pages/Home.jsx';
import Ranking from './pages/Ranking.jsx';
import Premios from './pages/Premios.jsx';
const AvatarPage = lazy(() => import('./pages/AvatarPage.jsx'));
import Sobre from './pages/Sobre.jsx';
import Devocional from './pages/Devocional.jsx';
const Perfil = lazy(() => import('./pages/Perfil.jsx'));
import { convite, largarConvite, PESSOAS } from './lib/convite.js';
import { DEMO, supabase } from './lib/supabase.js';
const Vip = lazy(() => import('./pages/Vip.jsx'));
import Sac from './pages/Sac.jsx';
import Acamp from './pages/Acamp.jsx';
import Codigo from './pages/Codigo.jsx';
import Eventos from './pages/Eventos.jsx';
import Pontos from './pages/Pontos.jsx';
import Autorizar, { EsperandoResponsavel, PedirResponsavel } from './pages/Autorizar.jsx';
import { noPrazo } from './lib/prazo.js';
import PedirAvisos from './components/PedirAvisos.jsx';
import Admin from './pages/Admin.jsx';
import AreaAdm from './pages/AreaAdm.jsx';

function Convite() {
  const { code } = useParams();
  useEffect(() => { if (code) localStorage.setItem('jh_convite', code.toLowerCase()); }, [code]);
  return <Navigate to="/" replace />;
}
function Aguardando() {
  const { signOut } = useAuth();
  return (
    <div className="screen plain" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16, minHeight: '100dvh' }}>
      <span className="tag kick">Administração</span>
      <h1 className="h1" style={{ fontSize: 28 }}>Pedido enviado!</h1>
      <p className="muted" style={{ fontSize: 16 }}>Seu acesso de admin precisa ser aprovado por outro administrador. Assim que liberar, é só abrir o app de novo.</p>
      <button className="btn ghost" onClick={() => window.location.reload()}>JÁ FOI APROVADO? ATUALIZAR</button>
      <button className="btn ghost" onClick={() => { localStorage.removeItem('jh_adm'); signOut(); }}>Sair</button>
    </div>
  );
}

function EntradaVip() {
  localStorage.setItem('jh_vip', 'helcio'); localStorage.removeItem('jh_convite'); localStorage.removeItem('jh_adm');
  return <Navigate to="/" replace />;
}

function EntradaLider() {
  localStorage.setItem('jh_vip', 'lider'); localStorage.removeItem('jh_convite'); localStorage.removeItem('jh_adm');
  return <Navigate to="/" replace />;
}

function EntradaAdm() {
  localStorage.setItem('jh_adm', '1');
  return <Navigate to="/" replace />;
}

function BarraPrevia() {
  const { previa, setPrevia } = useAuth(); const nav = useNavigate();
  return <><style>{':root{--demo:46px}'}</style><div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 44, paddingTop: 'env(safe-area-inset-top)', background: '#F5F04E', color: '#1A0B2E' }}><div style={{ maxWidth: 480, margin: '0 auto', height: 44, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 8 }}><select aria-label="Equipe da prévia" value={previa} onChange={(e) => setPrevia(e.target.value)} style={{ flex: 1, minWidth: 0, height: 32, border: 0, background: 'transparent', fontWeight: 800, fontSize: 16, color: '#1A0B2E' }}>{Object.values(TEAMS).map((t) => <option key={t.id} value={t.id}>Vendo como jovem: {t.name}</option>)}</select><button onClick={() => { setPrevia(null); nav('/'); }} style={{ height: 32, padding: '0 14px', borderRadius: 999, border: 0, background: '#1A0B2E', color: '#F5F04E', fontWeight: 800, fontSize: 13 }}>Voltar ao painel</button></div></div></>;
}
function Gate() {
  const { session, profile, previa, refresh, signOut } = useAuth();
  const loc = useLocation(); const [, pulou] = useState(0);
  // Convite especial: pergunta ao banco de quem é. undefined = perguntando, null = não tem ou não vale.
  const [quem, setQuem] = useState(() => (convite() ? undefined : null)); const uid = session?.user?.id;
  useEffect(() => { if (!convite() || session === undefined) return undefined; let vivo = true; const t = setTimeout(() => vivo && setQuem((q) => (q === undefined ? 'falhou' : q)), 8000);
    supabase.rpc('ver_convite', { p_codigo: convite() }).then(({ data, error }) => { if (!vivo) return; if (error) { setQuem('falhou'); return; } if (!data) largarConvite(); setQuem(PESSOAS[data] ? data : null); }); return () => { vivo = false; clearTimeout(t); }; }, [uid, session === undefined]);
  // Instalar é o primeiro passo pra todo mundo que abre o link no celular, com ou sem conta.
  // Exceção: convite especial e administração se cadastram antes. No iPhone, instalar abre um app "novo" que esquece o link; com o cadastro feito, a conta já sabe quem é.
  const antes = Boolean(quem !== null && convite()) || (localStorage.getItem('jh_adm') === '1' && !profile?.wants_admin && !profile?.team_id);
  if (!antes && deveInstalar()) return <Instalar onPular={() => pulou((x) => x + 1)} />;
  if (quem === 'falhou') return <div className="screen plain stack" style={{ justifyContent: 'center', minHeight: '100dvh' }}><h1 className="h1" style={{ fontSize: 28 }}>A internet está lenta</h1><p style={{ fontSize: 17, margin: 0 }}>Não deu pra abrir o seu convite agora. Ele continua valendo.</p><button className="btn" onClick={() => window.location.reload()}>TENTAR DE NOVO</button></div>;
  if (session === undefined || quem === undefined) return <div className="screen plain" />;
  if (!session) return <Entrada quem={quem} />;
  if (!profile) return <div className="screen plain" />;
  if (quem && convite()) return <Suspense fallback={<div className="screen plain" />}><Vip quem={quem} onFim={() => setQuem(null)} /></Suspense>;
  const staff = ['admin', 'observador'].includes(profile.role) && !profile.team_id;
  if (profile.wants_admin && !['admin', 'observador'].includes(profile.role)) return <Aguardando />;
  if (staff) return (
    <><PedirAvisos /><Routes>
      <Route path="/" element={<Admin />} />
      <Route path="/minha-area" element={<AreaAdm />} />
      <Route path="/devocional" element={<Devocional />} />
      <Route path="/perfil" element={<Suspense fallback={<div className="screen" />}><Perfil /></Suspense>} />
      <Route path="/perfil/:id" element={<Suspense fallback={<div className="screen" />}><Perfil /></Suspense>} />
      <Route path="/avatar" element={<Suspense fallback={<div className="screen" />}><AvatarPage /></Suspense>} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/jump" element={<Sobre />} />
      <Route path="/eventos" element={<Eventos />} />
      <Route path="/acamp" element={<Acamp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></>
  );
  if (!previa && profile.aut_status === 'pendente' && !noPrazo(profile)) return <EsperandoResponsavel profile={profile} refresh={refresh} signOut={signOut} />;
  if (!previa && profile.aut_status !== 'ok' && !noPrazo(profile)) return <Cadastro />;
  if (!profile.team_id || !profile.whatsapp || !profile.full_name) return <Cadastro />;
  if (!profile.onboarding_done && loc.pathname !== '/admin') return <Onboarding />;
  if (!previa && noPrazo(profile) && localStorage.getItem('jh_pediu_resp') !== uid) return <PedirResponsavel profile={profile} onFim={() => { localStorage.setItem('jh_pediu_resp', uid); pulou((x) => x + 1); }} />;
  return (
    <>{previa ? <BarraPrevia /> : <PedirAvisos />}<Routes>
      <Route path="/sac" element={<Sac />} />
      <Route path="/perfil" element={<Suspense fallback={<div className="screen" />}><Perfil /></Suspense>} />
      <Route path="/perfil/:id" element={<Suspense fallback={<div className="screen" />}><Perfil /></Suspense>} />
      <Route path="/" element={<Home />} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/premios" element={<Premios />} />
      <Route path="/avatar" element={<Suspense fallback={<div className="screen" />}><AvatarPage /></Suspense>} />
      <Route path="/jump" element={<Sobre />} />
      <Route path="/eventos" element={<Eventos />} />
      <Route path="/pontos" element={<Pontos />} />
      <Route path="/acamp" element={<Acamp />} />
      <Route path="/devocional" element={<Devocional />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></>
  );
}
export default function App() {
  return (
    <AuthProvider>
      {DEMO && !window.__PREVIA && <style>{':root{--demo:22px}'}</style>}
      {DEMO && !window.__PREVIA && <div style={{ position: 'fixed', top: 'env(safe-area-inset-top)', left: 0, right: 0, zIndex: 100, textAlign: 'center', fontSize: 10, fontWeight: 800, letterSpacing: '.1em', padding: '3px 0', background: '#F5F04E', color: '#1A0B2E' }}>MODO DEMONSTRAÇÃO · DADOS DE EXEMPLO</div>}
      <Routes>
        <Route path="/c/:code" element={<Convite />} />
        <Route path="/autorizar/:token" element={<Autorizar />} />
        <Route path="/adm" element={<EntradaAdm />} />
        <Route path="/codigo" element={<Codigo />} />
        <Route path="/lideres" element={<EntradaLider />} />
        <Route path="/boss" element={<EntradaVip />} />
        <Route path="*" element={<Gate />} />
      </Routes>
    </AuthProvider>
  );
}
