// Convite pra colocar o app na tela de início, antes do cadastro.
const ua = navigator.userAgent || '';
export const IOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
export const ANDROID = /Android/i.test(ua);
export const IOS_CHROME = IOS && /CriOS/i.test(ua);
export const EMBUTIDO = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly/i.test(ua); // navegador de dentro de outro app
export const instalado = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
let evento = null; const ouvintes = new Set(); const avisa = () => ouvintes.forEach((f) => f());
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); evento = e; avisa(); });
export const podeInstalar = () => Boolean(evento);
export const ouvir = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };
export async function instalar() { if (!evento) return false; const e = evento; evento = null; e.prompt(); const r = await e.userChoice; avisa(); return r?.outcome === 'accepted'; }
// No iPhone, o app da tela de início não enxerga o que o Safari guardou. Então o convite vai junto no próprio endereço salvo.
export function prepararIOS() {
  if (!IOS || instalado()) return;
  const c = localStorage.getItem('jh_convite'); const q = localStorage.getItem('jh_vip') === 'lider' ? '?lider=1' : c ? '?c=' + c : '';
  if (!q) return;
  document.querySelector('link[rel=manifest]')?.remove();
  window.history.replaceState(window.history.state, '', import.meta.env.BASE_URL + q);
}
// Quem abriu por dentro do Instagram etc.: manda pro navegador de verdade, levando o convite junto.
export const abrirFora = () => {
  const c = localStorage.getItem('jh_convite'); const q = localStorage.getItem('jh_vip') === 'lider' ? '?lider=1' : c ? '?c=' + c : '';
  const u = window.location.host + import.meta.env.BASE_URL + q;
  window.location.href = IOS ? 'x-safari-https://' + u : `intent://${u}#Intent;scheme=https;package=com.android.chrome;end`;
};
export const faltaInstalar = () => (IOS || ANDROID) && !instalado();
const PULOU = 'jh_pulou_instalar';
export const pular = () => { try { sessionStorage.setItem(PULOU, '1'); } catch (e) {} };
export const deveInstalar = () => (IOS || ANDROID) && !instalado() && sessionStorage.getItem(PULOU) !== '1' && localStorage.getItem('jh_adm') !== '1';
