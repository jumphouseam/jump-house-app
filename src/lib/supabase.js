import { createClient } from '@supabase/supabase-js';
import { mockSupabase } from './mock.js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key && !key.includes('placeholder'));
export const DEMO = !configured;
export const supabase = configured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : mockSupabase;
// Conexão sem login, só pro SAC: a mensagem sai do celular sem dizer de quem é.
export const semNome = configured ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'jh-sem-nome' } }) : mockSupabase;
