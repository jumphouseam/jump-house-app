import { useEffect } from 'react';
import { guardaVistas } from './abertura.js';
// O app instalado guarda a versão antiga por um tempo. Ao abrir ou voltar pra ele, confere se saiu versão nova e recarrega.
const atual = () => document.querySelector('script[type=module][src*="/assets/index-"]')?.getAttribute('src')?.match(/index-[^"/]+\.js/)?.[0];
let ultima = 0, sair = false;
// Cadastro, convite especial e painel marcam body[data-ocupado]: ali nunca recarrega sozinho.
const ocupado = () => Boolean(document.body.dataset.ocupado || document.querySelector('.overlay, [role=dialog]:not([data-chamada]), input:focus, textarea:focus')) || [...document.querySelectorAll('input:not([type=checkbox]), textarea')].some((i) => i.value) || window.location.pathname.includes('/autorizar');
async function confere() {
  if (sair || document.hidden || Date.now() - ultima < 20000) return; ultima = Date.now();
  try {
    const h = await (await fetch(import.meta.env.BASE_URL + '?v0=' + Date.now(), { cache: 'no-store' })).text(); const nova = h.match(/index-[^"/]+\.js/)?.[0], minha = atual();
    if (!nova || !minha || nova === minha || ocupado() || sessionStorage.getItem('jh_atualizou') === nova) return;
    sessionStorage.setItem('jh_atualizou', nova); sair = true; await fetch(import.meta.env.BASE_URL, { cache: 'reload' }).catch(() => {}); guardaVistas(); window.location.reload();
  } catch (e) {}
}
export const useOcupado = () => useEffect(() => { document.body.dataset.ocupado = '1'; return () => { delete document.body.dataset.ocupado; }; }, []);
// Confere ao abrir e quando a pessoa volta depois de mais de 1 minuto fora.
export function vigiarVersao() { let fora = 0; setTimeout(confere, 2500); document.addEventListener('visibilitychange', () => { if (document.hidden) fora = Date.now(); else if (fora && Date.now() - fora > 60000) confere(); }); }
