// Modalidades e regras do Acamp Games (documento do pastor, dez/2026)
export const MODALIDADES = [
  { id: 'futebol', i: '⚽', nome: 'Futebol', cats: ['Masculino', 'Feminino', 'Sub-15'], time: '7 na linha + 1 no gol + 8 reservas', regras: ['Masculino e sub-15: 2 tempos de 20 minutos', 'Feminino: 2 tempos de 15 minutos', 'Lateral pode ser cobrado com as mãos ou com os pés', 'Empatou? Decide em 1 pênalti', 'Tem disputa de terceiro lugar', 'Quem joga futebol não joga vôlei nem videogame'] },
  { id: 'volei', i: '🏐', nome: 'Vôlei', cats: ['Masculino', 'Feminino'], time: '6 jogadores + 6 reservas', regras: ['3 sets de 15 pontos', 'Proibido queimar o saque', 'Não pode bloquear o saque', 'Quem joga vôlei não joga futebol'] },
  { id: 'cabo', i: '💪', nome: 'Cabo de guerra', cats: ['Masculino', 'Feminino'], time: '8 competidores + 8 reservas', regras: ['São 3 puxadas', 'Calçado é opcional', 'Quem sentar tem 5 segundos pra levantar, e um árbitro conta o tempo', 'O último da fila pode amarrar a corda no quadril', 'Tem disputa de terceiro lugar'] },
  { id: 'queimada', i: '🔥', nome: 'Queimada', cats: [], time: '8 jogadores + 2 reservas', regras: ['Cada jogador tem direito a uma vida, se o time adversário pegar a bola. Depois disso, vale só a posse de bola', 'Quem for queimado vai pra linha do fundo'] },
  { id: 'barra', i: '🚩', nome: 'Barra bandeira', cats: [], time: 'Quantidade a definir', regras: ['As regras ainda vão ser divulgadas pela organização'] },
  { id: 'airsoft', i: '🎯', nome: 'Airsoft', cats: [], time: 'Quantidade a definir', regras: ['As regras ainda vão ser divulgadas pela organização'] },
  { id: 'circuito', i: '🧗', nome: 'Circuito', cats: [], time: 'Todos da equipe', regras: ['Prova de agilidade e resistência, com obstáculos', 'Equipe mista'] },
  { id: 'promax', i: '⚡', nome: 'Circuito Pro Max', cats: [], time: 'Quantidade a definir', regras: ['As regras ainda vão ser divulgadas pela organização'] },
  { id: 'velocross', i: '🚲', nome: 'Velocross', cats: [], time: '4 jogadores', regras: ['Corrida de velocípede', 'Revezamento entre os 4 jogadores'] },
  { id: 'fifa', i: '🎮', nome: 'Futebol no videogame', cats: [], time: '2 jogadores, misto (homem e mulher)', regras: ['Partida de 10 minutos', 'Quem joga futebol de campo não pode jogar videogame'] },
  { id: 'freefire', i: '📱', nome: 'Free Fire', cats: [], time: '4 jogadores', regras: ['Modo Contra Squad, 4 contra 4', 'As outras regras ainda vão ser divulgadas pela organização'] },
  { id: 'grito', i: '📣', nome: 'Grito de guerra', cats: [], time: 'A equipe toda', regras: ['Os juízes dão nota de 10 a 50', 'As notas definem a colocação'] },
  { id: 'mascote', i: '🐆', nome: 'Entrada do mascote', cats: [], time: 'Apresentação da equipe', regras: ['Até 2 minutos de apresentação', 'Os juízes dão nota de 10 a 50', 'As notas definem a colocação'] }
];
export const GERAIS = ['Usar a pulseira do evento', 'Usar a camisa do time', 'Não xingar: quem xingar sai do jogo', 'Proibido usar roupa curta', 'Os capitães não podem ser substituídos', 'Respeitar as decisões da organização e dos árbitros', 'Entregar a lista de jogadores até uma semana antes do evento', 'Quem joga vôlei não joga futebol', 'Quem joga futebol não joga vôlei nem videogame', 'Chegar no horário marcado', 'Quem não está jogando fica do lado de fora do campo', 'Ficar atento às chamadas'];
export const PENALIDADE = 'Substituição do jogador ou W.O. a favor do time adversário.';
