// Pega erros comuns de digitação no e-mail antes de mandar o código.
const CERTOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'outlook.com.br', 'yahoo.com', 'yahoo.com.br', 'icloud.com', 'live.com', 'hotmail.com.br', 'uol.com.br', 'bol.com.br', 'terra.com.br', 'me.com', 'msn.com', 'ymail.com', 'aol.com', 'mail.com', 'globo.com', 'gmx.com', 'proton.me', 'protonmail.com'];
const ALVOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'icloud.com'];
const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
export const limpar = (e) => (e || '').trim().toLowerCase().replace(/\s+/g, '');
export const valido = (e) => /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(limpar(e));
export function sugestao(e) {
  const [nome, dom] = limpar(e).split('@'); if (!nome || !dom || CERTOS.includes(dom)) return null;
  const perto = ALVOS.map((d) => [dist(dom, d), d]).sort((a, b) => a[0] - b[0])[0];
  if (perto[0] <= 2) return `${nome}@${perto[1]}`;
  if (/\.(con|cm|comm|vom|xom|cpm)$/.test(dom)) return `${nome}@${dom.replace(/\.[a-z]+$/, '.com')}`;
  return null;
}
