// Os 63 bairros oficiais de Manaus, por zona.
export const ZONAS = {
  Norte: ['Cidade de Deus', 'Cidade Nova', 'Colônia Santo Antônio', 'Colônia Terra Nova', 'Lago Azul', 'Monte das Oliveiras', 'Nova Cidade', 'Novo Aleixo', 'Novo Israel', 'Santa Etelvina'],
  Sul: ['Betânia', 'Cachoeirinha', 'Centro', 'Colônia Oliveira Machado', 'Crespo', 'Distrito Industrial I', 'Educandos', 'Japiim', 'Morro da Liberdade', 'Nossa Senhora Aparecida', 'Petrópolis', 'Praça 14 de Janeiro', 'Presidente Vargas', 'Raiz', 'Santa Luzia', 'São Francisco', 'São Lázaro', 'Vila Buriti'],
  'Centro-Sul': ['Adrianópolis', 'Aleixo', 'Chapada', 'Flores', 'Nossa Senhora das Graças', 'Parque 10 de Novembro', 'São Geraldo'],
  Leste: ['Armando Mendes', 'Colônia Antônio Aleixo', 'Coroado', 'Distrito Industrial II', 'Gilberto Mestrinho', 'Jorge Teixeira', 'Mauazinho', 'Puraquequara', 'São José Operário', 'Tancredo Neves', 'Zumbi dos Palmares'],
  Oeste: ['Compensa', 'Glória', 'Lírio do Vale', 'Nova Esperança', 'Ponta Negra', 'Santo Agostinho', 'Santo Antônio', 'São Jorge', 'São Raimundo', 'Tarumã', 'Tarumã-Açu', 'Vila da Prata'],
  'Centro-Oeste': ['Alvorada', 'Da Paz', 'Dom Pedro', 'Planalto', 'Redenção']
};
// Nomes que o povo usa e que não são bairro oficial: a busca leva pro certo.
export const APELIDOS = { 'Vieiralves': 'Nossa Senhora das Graças', 'Aparecida': 'Nossa Senhora Aparecida', 'Parque Dez': 'Parque 10 de Novembro', 'Praça Quatorze': 'Praça 14 de Janeiro', 'Bairro da Paz': 'Da Paz', 'Bairro da União': 'Parque 10 de Novembro', 'Zumbi': 'Zumbi dos Palmares', 'Morro': 'Morro da Liberdade' };
export const FORA = 'Fora de Manaus';
export const BAIRROS = Object.entries(ZONAS).flatMap(([z, l]) => l.map((b) => [b, z])).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
