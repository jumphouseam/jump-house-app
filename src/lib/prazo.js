// Menor de idade usa o app por 7 dias enquanto o responsável não assina. Quem manda é o banco (profiles.aut_prazo).
export const noPrazo = (p) => p?.aut_status === 'pendente' && Boolean(p.aut_prazo) && new Date(p.aut_prazo) > new Date();
export const faltam = (p) => Math.max(1, Math.ceil((new Date(p.aut_prazo) - Date.now()) / 86400000));
