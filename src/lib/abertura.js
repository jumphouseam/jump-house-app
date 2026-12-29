// Chamadas já fechadas nesta abertura. Só zera quando o app é fechado de verdade e aberto de novo; minimizar e voltar não mostra de novo.
export const vistas = {};
// Quando o próprio app recarrega pra pegar versão nova, quem já fechou as chamadas não vê de novo.
try { Object.assign(vistas, JSON.parse(sessionStorage.getItem('jh_vistas') || '{}')); sessionStorage.removeItem('jh_vistas'); } catch (e) {}
export const guardaVistas = () => { try { sessionStorage.setItem('jh_vistas', JSON.stringify(vistas)); } catch (e) {} };
