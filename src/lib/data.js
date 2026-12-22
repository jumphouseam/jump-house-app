export const TEAMS = {
  aguia: { id: 'aguia', name: 'Águia', color: '#2E62F0', grad: 'linear-gradient(160deg,#2E62F0,#0C2470)', img: 'img/aguia.webp', title: 'img/t_aguia.webp', light: false },
  onca: { id: 'onca', name: 'Onça', color: '#F39A1E', grad: 'linear-gradient(160deg,#F39A1E,#8A4A06)', img: 'img/onca.webp', title: 'img/t_onca.webp', light: false },
  jacare: { id: 'jacare', name: 'Jacaré', color: '#5E8F30', grad: 'linear-gradient(160deg,#5E8F30,#1C3510)', img: 'img/jacare.webp', title: 'img/t_jacare.webp', light: false },
  camaleao: { id: 'camaleao', name: 'Camaleão', color: '#A6E02E', grad: 'linear-gradient(160deg,#B8F03A,#2E7D8C)', img: 'img/camaleao.webp', title: 'img/t_camaleao.webp', light: true }
};
export const LEADERS = [
  { team: 'aguia', people: [['Ana Clara Lavareda', 'img/aguia1.webp'], ['Davi Habner', 'img/aguia2.webp']] },
  { team: 'onca', people: [['Ana Melina', 'img/onca1.webp'], ['Felipe Tobias', 'img/onca2.webp']] },
  { team: 'jacare', people: [['Raissa Carvalho', 'img/jacare1.webp'], ['Gabriel Magalhães', 'img/jacare2.webp']] },
  { team: 'camaleao', people: [['Débora Roskildes', 'img/camaleao1.webp'], ['Davih Terra Nova', 'img/camaleao2.webp']] }
];
const norm = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().split(/\s+/);
// Reconhece os 8 líderes de equipe pelo primeiro nome + algum sobrenome
export const acharCapitao = (nome) => {
  const n = norm(nome); if (n.length < 2) return null;
  for (const { team, people } of LEADERS) for (const [full, img] of people) {
    const f = norm(full); const sobre = full === 'Ana Clara Lavareda' ? ['lavareda'] : full === 'Ana Melina' ? null : f.slice(1);
    if (full === 'Ana Melina' ? n[0] === 'ana' && n[1] === 'melina' : n[0] === f[0] && n.slice(1).some((x) => sobre.includes(x))) return { team, name: full, img };
  }
  return null;
};
export const CAMP = new Date('2027-03-19T00:00:00-04:00');
export const REASONS = {
  presenca_jump: 'marcou presença na Jump House',
  presenca_evento: 'marcou presença no encontro',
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
  { key: 'bone', name: 'Boné da equipe', mission: '4 presenças na Jump House', img: 'img/prize_bone.png', goal: 4, stat: 'jump' },
  { key: 'ouro', name: 'Moletom dourado', mission: '5 novas vidas', img: 'img/prize_ouro.png', goal: 5, stat: 'vidas' },
  { key: 'coroa', name: 'Coroa', mission: '10 novas vidas', img: 'img/prize_coroa.png', goal: 10, stat: 'vidas' },
  { key: 'aura', name: 'Aura dourada', mission: '30 devocionais', img: 'img/prize_aura.png', goal: 30, stat: 'devos' },
  { key: 'neon', name: 'Tênis neon', mission: '8 células (líder)', img: 'img/prize_neon.png', goal: 8, stat: 'celulas' },
  { key: 'trofeu', name: 'Troféu', mission: '300 pontos', img: 'img/prize_trofeu.png', goal: 300, stat: 'pontos' }
];
