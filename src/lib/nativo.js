// Versão de loja (iPhone) e versão do navegador usam o mesmo código. Aqui ficam só as diferenças.
export const NATIVO = import.meta.env.VITE_NATIVO === '1';
// Endereço público: links de convite e do e-mail precisam abrir pra quem não tem o app
export const SITE = NATIVO ? 'https://jumphouseam.github.io/jump-house-app/' : window.location.origin + import.meta.env.BASE_URL;
// Mesma assinatura do navigator.geolocation.getCurrentPosition
export function posicao(ok, falha, opcoes) {
  if (!NATIVO) { navigator.geolocation.getCurrentPosition(ok, falha, opcoes); return; }
  import('@capacitor/geolocation').then(({ Geolocation }) => Geolocation.getCurrentPosition(opcoes)).then(ok, (e) => falha && falha(e));
}
// Devolve false quando o aparelho não tem a janela de compartilhar
export async function compartilhar(text) {
  if (NATIVO) { const { Share } = await import('@capacitor/share'); try { await Share.share({ text }); } catch (e) {} return true; }
  if (!navigator.share) return false;
  try { await navigator.share({ text }); } catch (e) {} return true;
}
