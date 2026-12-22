import React, { useEffect, useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { DEMO } from './lib/supabase.js';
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
import Acamp from './pages/Acamp.jsx';
import Codigo from './pages/Codigo.jsx';
import Pontos from './pages/Pontos.jsx';
import Admin from './pages/Admin.jsx';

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

function Gate() {
  const { session, profile } = useAuth();
  const loc = useLocation(); const [, pulou] = useState(0);
  if (session === undefined) return <div className="screen plain" />;
  if (!session) return deveInstalar() && localStorage.getItem('jh_vip') !== 'helcio' ? <Instalar onPular={() => pulou(1)} /> : <Entrada />;
  if (!profile) return <div className="screen plain" />;
  const staff = ['admin', 'observador'].includes(profile.role) && profile.wants_admin && !profile.team_id;
  if (profile.wants_admin && !['admin', 'observador'].includes(profile.role)) return <Aguardando />;
  if (staff) return (
    <Routes>
      <Route path="/" element={<Admin />} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/jump" element={<Sobre />} />
      <Route path="/acamp" element={<Acamp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
  if (!profile.team_id || !profile.whatsapp || !profile.full_name) return <Cadastro />;
  if (!profile.onboarding_done && loc.pathname !== '/admin') return <Onboarding />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/premios" element={<Premios />} />
      <Route path="/avatar" element={<Suspense fallback={<div className="screen" />}><AvatarPage /></Suspense>} />
      <Route path="/jump" element={<Sobre />} />
      <Route path="/pontos" element={<Pontos />} />
      <Route path="/acamp" element={<Acamp />} />
      <Route path="/devocional" element={<Devocional />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
export default function App() {
  return (
    <AuthProvider>
      {DEMO && <style>{':root{--demo:22px}'}</style>}
      {DEMO && <div style={{ position: 'fixed', top: 'env(safe-area-inset-top)', left: 0, right: 0, zIndex: 100, textAlign: 'center', fontSize: 10, fontWeight: 800, letterSpacing: '.1em', padding: '3px 0', background: '#F5F04E', color: '#1A0B2E' }}>MODO DEMONSTRAÇÃO · DADOS DE EXEMPLO</div>}
      <Routes>
        <Route path="/c/:code" element={<Convite />} />
        <Route path="/adm" element={<EntradaAdm />} />
        <Route path="/codigo" element={<Codigo />} />
        <Route path="/lideres" element={<EntradaLider />} />
        <Route path="/boss" element={<EntradaVip />} />
        <Route path="*" element={<Gate />} />
      </Routes>
    </AuthProvider>
  );
}
