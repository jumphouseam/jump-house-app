import React, { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { DEMO } from './lib/supabase.js';
import Entrada from './pages/Entrada.jsx';
import Cadastro from './pages/Cadastro.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Home from './pages/Home.jsx';
import Ranking from './pages/Ranking.jsx';
import Premios from './pages/Premios.jsx';
const AvatarPage = lazy(() => import('./pages/AvatarPage.jsx'));
import Sobre from './pages/Sobre.jsx';
import Devocional from './pages/Devocional.jsx';
import Admin from './pages/Admin.jsx';

function Convite() {
  const { code } = useParams();
  useEffect(() => { if (code) localStorage.setItem('jh_convite', code.toLowerCase()); }, [code]);
  return <Navigate to="/" replace />;
}
function Gate() {
  const { session, profile } = useAuth();
  const loc = useLocation();
  if (session === undefined) return <div className="screen plain" />;
  if (!session) return <Entrada />;
  if (!profile) return <div className="screen plain" />;
  if (!profile.team_id || !profile.whatsapp || !profile.full_name) return <Cadastro />;
  if (!profile.onboarding_done && loc.pathname !== '/admin') return <Onboarding />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/premios" element={<Premios />} />
      <Route path="/avatar" element={<Suspense fallback={<div className="screen" />}><AvatarPage /></Suspense>} />
      <Route path="/jump" element={<Sobre />} />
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
        <Route path="*" element={<Gate />} />
      </Routes>
    </AuthProvider>
  );
}
