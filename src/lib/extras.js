// Pontos extras e penalidades (folha do congresso técnico, dez/2026). Os valores ficam em settings.pontos.
export const EXTRAS = [['extra_grito', '📣', 'Melhor grito de guerra'], ['extra_organizacao', '📋', 'Melhor organização da equipe'], ['extra_pontualidade', '⏰', 'Pontualidade coletiva'], ['extra_espirito', '🤝', 'Espírito esportivo'], ['extra_limpeza', '🧹', 'Limpeza e conservação dos ambientes'], ['extra_surpresa', '🎁', 'Cumprimento de desafio-surpresa']];
export const PENAS = [['pen_atraso', '⌛', 'Atraso injustificado da equipe'], ['pen_arbitragem', '🚫', 'Desrespeito à arbitragem'], ['pen_linguagem', '🤐', 'Linguagem ofensiva'], ['pen_trapaca', '❌', 'Trapaça comprovada'], ['pen_escalacao', '👥', 'Escalação irregular (mais de duas modalidades)']];
export const AGRESSAO = 'Agressão física: desclassificação do infrator e avaliação disciplinar.';
export const ITENS = Object.fromEntries([...EXTRAS, ...PENAS].map(([k, i, n]) => [k, [i, n]]));
export const ehPena = (k) => String(k).startsWith('pen_');
