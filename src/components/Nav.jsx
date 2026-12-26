import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
const I = {
  home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', rank: 'M8 21V11M16 21V7M12 21V3M4 21h16',
  prize: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
  acamp: 'M12 4L3 20h18zM12 4l-1.5-2M12 4l1.5-2M12 12l-4 8M12 12l4 8',
  eventos: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5M9 16l2 2 4-4',
  avatar: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01'
};
const items = [['/', 'Início', I.home], ['/ranking', 'Ranking', I.rank], ['/eventos', 'Eventos', I.eventos], ['/acamp', 'Acamp', I.acamp], ['/premios', 'Prêmios', I.prize], ['/avatar', 'Avatar', I.avatar]];
export default function Nav() {
  const { profile } = useAuth();
  const staff = ['admin', 'observador'].includes(profile?.role) && profile?.wants_admin && !profile?.team_id;
  const list = staff ? [['/', 'Painel', I.home], ['/ranking', 'Ranking', I.rank], ['/eventos', 'Eventos', I.eventos], ['/acamp', 'Acamp', I.acamp], ['/jump', 'Jump', I.info], ['/perfil', 'Perfil', I.avatar]] : items;
  return (
    <nav className="nav" aria-label="Menu principal" style={staff ? { gridTemplateColumns: 'repeat(6,1fr)' } : undefined}>
      {list.map(([to, label, d]) => (
        <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'on' : '')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
