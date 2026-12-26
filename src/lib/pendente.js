// E-mail que está esperando o código. Fica guardado só neste aparelho, por pouco tempo:
// assim a tela do código continua lá quando a pessoa vai no e-mail e volta.
const K = 'jh_espera_codigo';
export const guardar = (email) => { try { localStorage.setItem(K, JSON.stringify({ email, em: Date.now() })); } catch (e) {} };
export const esquecer = () => { try { localStorage.removeItem(K); } catch (e) {} };
export const esperando = () => { try { const x = JSON.parse(localStorage.getItem(K)); return x?.email && Date.now() - x.em < 50 * 60000 ? x.email : null; } catch (e) { return null; } };
