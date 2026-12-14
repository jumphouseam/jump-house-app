import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase.js';
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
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
  const value = { session, user: session?.user, profile, refresh: () => loadProfile(session?.user?.id), signOut: () => supabase.auth.signOut() };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
