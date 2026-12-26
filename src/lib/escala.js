export const hojeManaus = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Manaus' });
export const diaBonito = (d) => { const [y, m, x] = d.split('-').map(Number); const s = new Date(y, m - 1, x).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); return s[0].toUpperCase() + s.slice(1); };
export const horaBonita = (h) => (h ? h.slice(0, 5).replace(':', 'h') : '');
export const ST = { confirmado: ['✅', 'Confirmou', '#7BE08A'], recusado: ['❌', 'Não pode', '#FF8A7A'], pendente: ['⏳', 'Sem resposta', '#F5F04E'] };
