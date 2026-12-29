export const TEAMS = {
  aguia: { id: 'aguia', texto: '#8FB1FF', name: 'Águia', color: '#2E62F0', grad: 'linear-gradient(160deg,#2E62F0,#0C2470)', img: 'img/aguia.webp', title: 'img/t_aguia.webp', light: false },
  onca: { id: 'onca', texto: '#FFB547', name: 'Onça', color: '#F39A1E', grad: 'linear-gradient(160deg,#F39A1E,#8A4A06)', img: 'img/onca.webp', title: 'img/t_onca.webp', light: false },
  jacare: { id: 'jacare', texto: '#A5DC6B', name: 'Jacaré', color: '#5E8F30', grad: 'linear-gradient(160deg,#5E8F30,#1C3510)', img: 'img/jacare.webp', title: 'img/t_jacare.webp', light: false },
  camaleao: { id: 'camaleao', texto: '#C4F25A', name: 'Camaleão', color: '#A6E02E', grad: 'linear-gradient(160deg,#B8F03A,#2E7D8C)', img: 'img/camaleao.webp', title: 'img/t_camaleao.webp', light: true }
};
// Quem é da administração não tem equipe: usa as cores da Jump.
export const ADM = { id: null, texto: '#F5F04E', name: 'Administração', color: '#F2D52E', grad: 'linear-gradient(160deg,#7A28D2,#2A0B52)', img: 'img/logo.png', linha: 'JUMP HOUSE' };
// Equipes e líderes em ordem alfabética
export const LEADERS = [
  { team: 'aguia', people: [['Ana Clara Lavareda', 'img/aguia1.webp'], ['Davi Habner', 'img/aguia2.webp']] },
  { team: 'camaleao', people: [['Davih Terra Nova', 'img/camaleao2.webp'], ['Débora Roskildes', 'img/camaleao1.webp']] },
  { team: 'jacare', people: [['Enzo Litaiff', 'img/jacare2.webp?v=2'], ['Raissa Carvalho', 'img/jacare1.webp']] },
  { team: 'onca', people: [['Ana Melina', 'img/onca1.webp'], ['Felipe Tobias', 'img/onca2.webp']] }
];
export const CAMP = new Date('2027-03-19T00:00:00-04:00');
export const REASONS = {
  presenca_jump: 'marcou presença na Jump House',
  inscricao: 'se inscreveu no Acamp',
  presenca_evento: 'marcou presença no Culto da Virada',
  presenca_domingo: 'marcou presença no culto de domingo',
  nova_vida_g1: 'trouxe uma nova vida',
  nova_vida_g2: 'tem uma nova vida na rede',
  nova_vida_g3: 'tem uma nova vida na rede',
  presenca_g1: 'tem convidado no culto',
  presenca_g2: 'tem a rede crescendo',
  presenca_g3: 'tem a rede crescendo',
  celula: 'fez a célula da semana',
  devocional: 'fez o devocional do dia',
  prova: 'venceu uma prova'
};
export const PRIZES = [
  { key: 'bonejump', name: 'Boné da Jump House', mission: '4 presenças na Jump House', img: 'img/premio_bonejump.webp', goal: 4, stat: 'jump' },
  { key: 'ouro', name: 'Moletom dourado', mission: '5 novas vidas', img: 'img/premio_ouro.webp', goal: 5, stat: 'vidas' },
  { key: 'coroa', name: 'Coroa', mission: '10 novas vidas', img: 'img/premio_coroa.webp', goal: 10, stat: 'vidas' },
  { key: 'aura', name: 'Aura dourada', mission: '30 devocionais', img: 'img/premio_aura.webp', goal: 30, stat: 'devos' },
  { key: 'neon', name: 'Tênis neon', mission: '8 células (líder)', img: 'img/premio_neon.webp', goal: 8, stat: 'celulas' },
  { key: 'trofeu', name: 'Troféu', mission: 'Equipe campeã do Acamp', img: 'img/premio_trofeu.webp', goal: 1, stat: 'campea', falta: 'No Acamp' }
];
// Medalhas ficam pra próxima atualização. Pra ligar tudo de volta: true.
export const TEM_MEDALHAS = false;
// Squads e escalas também ficam pra próxima atualização.
export const TEM_SQUADS = false;
