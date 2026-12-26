// Convite especial (link único). O código fica só no banco; aqui ficam os textos de cada pessoa.
const K = 'jh_cv';
export const convite = () => { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } };
export const guardarConvite = (c) => { try { localStorage.setItem(K, c); ['jh_convite', 'jh_vip', 'jh_adm'].forEach((k) => localStorage.removeItem(k)); } catch (e) {} };
export const largarConvite = () => { try { localStorage.removeItem(K); } catch (e) {} };
const BASE = { skin: 3, hairColor: 0, eyes: 'normal', mouth: 'sorriso', acc: {} };
export const PESSOAS = {
  rene: { tag: 'Ap. Renê Terra Nova', nome: 'Renê Terra Nova', oi: 'SEJA BEM-VINDO,', quem: 'BIG BOSS!', chama: 'Apóstolo', avatar: { ...BASE, hair: 'baixinho', hairColor: 1, barba: 'rala', mouth: 'sorrisao', camisa: 'jaqueta' },
    msg: 'Obrigado por fazer parte dessa história. É uma honra ter o senhor aqui com a gente na Jump House.',
    mimos: [['🧥', 'Uma jaqueta que só o senhor tem', 'A do Atualizei, com o nome na manga e BIG BOSS nas costas'], ['🔥', 'Tudo do Atualizei liberado', 'As camisas e o boné também são seus'], ['🧍', 'Um boneco 3D pra deixar com a sua cara', 'Cabelo, barba, óculos, tudo do seu jeito'], ['🔑', 'As portas da casa abertas', 'Acesso à administração já liberado']], fim: 'BORA, BIG BOSS!' },
  helcio: { tag: 'Pastor Helcio Maia Neto', nome: 'Helcio da Silva Maia Neto', oi: 'SEJA BEM-VINDO,', quem: 'MEU PASTOR!', chama: 'Pastor', avatar: { ...BASE, hair: 'social', camisa: 'pastores' },
    msg: 'Obrigado por cuidar de cada um de nós e por sonhar a Jump House com a gente. Essa casa também é sua.',
    mimos: [['💜', 'O moletom roxo dos pastores', 'Só o senhor e a pastora Larissa têm'], ['🧍', 'Um boneco 3D pra deixar com a sua cara', 'Cabelo, barba, óculos, tudo do seu jeito'], ['🔑', 'As portas da casa abertas', 'Acesso à administração já liberado']], fim: 'BORA, PASTOR!' },
  larissa: { tag: 'Pastora Larissa Terra Nova Maia', nome: 'Larissa Terra Nova Maia', oi: 'SEJA BEM-VINDA,', quem: 'MINHA PASTORA!', chama: 'Pastora', avatar: { ...BASE, skin: 2, hair: 'ondulado', hairColor: 1, eyes: 'cilios', camisa: 'pastores' },
    msg: 'Obrigado por cuidar de cada um de nós e por sonhar a Jump House com a gente. Essa casa também é sua.',
    mimos: [['💜', 'O moletom roxo dos pastores', 'Só a senhora e o pastor Helcio têm'], ['🧍', 'Um boneco 3D pra deixar com a sua cara', 'Cabelo, olhos, acessórios, tudo do seu jeito'], ['🔑', 'As portas da casa abertas', 'Acesso à administração já liberado']], fim: 'BORA, PASTORA!' },
  // Quem cuida do SAC. A função no SAC nunca aparece pros jovens, então aqui não tem cargo nem roupa especial.
  sac: { tag: 'Equipe do SAC', nome: '', oi: 'SEJA BEM-VINDO,', quem: 'PASTOR!', chama: 'Pastor', avatar: { ...BASE, hair: 'social' }, generico: true, sigilo: ['O que eu ler no SAC fica só entre mim e a equipe do SAC', 'Se alguém correr perigo, aviso a equipe na hora e ajudo a pessoa a buscar socorro'],
    msg: 'Obrigado por aceitar cuidar do coração dos nossos jovens. No SAC, eles escrevem sem dizer o nome, e a sua resposta pode mudar o dia de alguém.',
    mimos: [['💬', 'O SAC já está liberado', 'As mensagens chegam no painel, no botão SAC'], ['🔔', 'Liga os avisos do app', 'Assim o celular avisa quando alguém escrever'], ['🔑', 'As portas da casa abertas', 'Acesso à administração já liberado']], fim: 'BORA, PASTOR!' },
};
