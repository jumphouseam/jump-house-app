import { supabase } from './supabase.js';
export const suporta = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const permissao = () => (suporta() ? Notification.permission : 'sem_suporte');
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
async function assinar() {
  const reg = await navigator.serviceWorker.ready;
  let s = await reg.pushManager.getSubscription();
  if (!s) {
    const { data, error } = await supabase.functions.invoke('avisos', { body: { acao: 'chave' } });
    if (error || !data?.chave) throw new Error('chave');
    s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(data.chave) });
  }
  const { error } = await supabase.rpc('salvar_push', { p_sub: s.toJSON() });
  if (error) throw error;
}
// Precisa ser chamado por um toque da pessoa.
export async function ligar() {
  const p = await Notification.requestPermission(); if (p !== 'granted') return 'negado';
  await assinar(); await supabase.functions.invoke('avisos', { body: { acao: 'teste' } }); return 'ok';
}
export const renovar = () => { if (permissao() === 'granted') assinar().catch(() => {}); };
