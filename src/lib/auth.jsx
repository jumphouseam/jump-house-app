import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase.js';
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  // Prévia: o admin navega como um jovem. Só muda a tela deste aparelho, nada é gravado na conta.
  const [previa, setPrev] = useState(() => { try { return sessionStorage.getItem('jh_previa'); } catch (e) { return null; } });
  const setPrevia = (t) => { try { if (t) sessionStorage.setItem('jh_previa', t); else sessionStorage.removeItem('jh_previa'); } catch (e) {} setPrev(t || null); };
  const loadProfile = useCallback(async (uid) => {
    if (!uid) { setProfile(null); return null; }
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    setProfile(data || null); return data;
  }, []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); loadProfile(data.session?.user?.id); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); loadProfile(s?.user?.id); });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);
  const naPrevia = Boolean(previa && profile && ['admin', 'observador'].includes(profile.role) && !profile.team_id);
  const visto = naPrevia ? { ...profile, team_id: previa, whatsapp: profile.whatsapp || '-', full_name: profile.full_name || 'Admin', bairro: profile.bairro || 'Prévia', onboarding_done: true } : profile;
  const value = { session, user: session?.user, profile: visto, previa: naPrevia ? previa : null, setPrevia, refresh: () => loadProfile(session?.user?.id), signOut: () => { setPrevia(null); return supabase.auth.signOut(); } };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
