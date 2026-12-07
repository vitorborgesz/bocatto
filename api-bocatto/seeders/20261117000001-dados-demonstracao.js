'use strict';

// Dados de teste: 1 admin, 1 cliente com endereço, 4 categorias e o cardápio.
// A senha das duas contas vem do SEED_SENHA no .env (em dev é 123456).
// Rodar: npm run db:seed | Desfazer: npm run db:seed:undo

const bcrypt = require('bcryptjs');

const USUARIOS = [
  { nome: 'Equipe Bocatto', email: 'admin@bocatto.com', perfil: 'admin' },
  { nome: 'Cliente Demonstração', email: 'cliente@bocatto.com', perfil: 'cliente' },
];

const ENDERECO_CLIENTE = {
  apelido: 'Casa',
  rua: 'Rua das Palmeiras',
  numero: '120',
  complemento: 'Apto 301',
  bairro: 'Centro',
  cidade: 'Chapecó',
  cep: '89801000',
};

// As fotos ficam em front-bocatto/public/images/produtos.
const CARDAPIO = {
  'Hambúrgueres': [
    { nome: 'Bocatto Clássico', descricao: 'Blend 180 g, queijo prato, alface, tomate e molho da casa.', preco: 32.0, imagem_url: '/images/produtos/bocatto-classico.jpeg' },
    { nome: 'Bocatto Bacon', descricao: 'Blend 180 g, cheddar e bacon crocante.', preco: 36.0, imagem_url: '/images/produtos/bocatto-bacon.jpg' },
    { nome: 'Bocatto Duplo', descricao: 'Dois blends de 150 g, cheddar em dobro, cebola caramelizada e molho da casa.', preco: 42.0, imagem_url: '/images/produtos/bocatto-duplo.jpg' },
  ],
  Pizzas: [
    { nome: 'Pizza Margherita', descricao: 'Molho de tomate, muçarela e manjericão.', preco: 49.9, imagem_url: '/images/produtos/pizza-marguerita.jpg' },
    { nome: 'Pizza Calabresa', descricao: 'Calabresa artesanal e cebola roxa.', preco: 52.9, imagem_url: '/images/produtos/pizza-calabresa.jpg' },
  ],
  Bebidas: [
    { nome: 'Refrigerante lata', descricao: '350 ml.', preco: 6.5, imagem_url: '/images/produtos/referigerante-lata.webp' },
    { nome: 'Suco natural', descricao: 'Laranja ou limão, 500 ml.', preco: 9.9, imagem_url: '/images/produtos/suco-natural.jpg' },
    { nome: 'Água mineral', descricao: '500 ml, com ou sem gás.', preco: 4.5, imagem_url: '/images/produtos/agua-mineral.jpg' },
  ],
  Sobremesas: [
    { nome: 'Brownie com sorvete', descricao: 'Brownie de chocolate meio amargo e sorvete de creme.', preco: 18.0, imagem_url: '/images/produtos/brownie-sorvete.jpg' },
    { nome: 'Petit gâteau', descricao: 'Bolinho de chocolate com recheio cremoso.', preco: 22.0, imagem_url: '/images/produtos/petit-gateau.jpg' },
  ],
};

const CATEGORIAS = Object.keys(CARDAPIO);
const EMAILS = USUARIOS.map((u) => u.email);

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const senha = process.env.SEED_SENHA || '123456';
    if (senha.length < 6) {
      throw new Error('SEED_SENHA precisa ter pelo menos 6 caracteres.');
    }
    const senha_hash = await bcrypt.hash(senha, 10);

    await queryInterface.sequelize.transaction(async (transaction) => {
      const usuarios = await queryInterface.bulkInsert(
        'usuarios',
        USUARIOS.map((u) => ({ ...u, senha_hash })),
        { returning: ['id', 'email'], transaction },
      );
      const cliente = usuarios.find((u) => u.email === 'cliente@bocatto.com');

      await queryInterface.bulkInsert(
        'enderecos',
        [{ ...ENDERECO_CLIENTE, usuario_id: cliente.id }],
        { transaction },
      );

      const categorias = await queryInterface.bulkInsert(
        'categorias',
        CATEGORIAS.map((nome) => ({ nome })),
        { returning: ['id', 'nome'], transaction },
      );

      const produtos = categorias.flatMap((categoria) =>
        CARDAPIO[categoria.nome].map((produto) => ({ imagem_url: null, ...produto, categoria_id: categoria.id })),
      );
      await queryInterface.bulkInsert('produtos', produtos, { transaction });
    });
  },

  // Apaga só o que foi criado aqui, na ordem certa por causa das FKs.
  // Os pedidos dessas contas saem junto (e os itens vão em cascata).
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const opcoes = { replacements: { emails: EMAILS, categorias: CATEGORIAS }, transaction };
      await queryInterface.sequelize.query(
        'DELETE FROM pedidos WHERE usuario_id IN (SELECT id FROM usuarios WHERE email IN (:emails))',
        opcoes,
      );
      // Os endereços saem junto com os usuários (cascata).
      await queryInterface.sequelize.query('DELETE FROM usuarios WHERE email IN (:emails)', opcoes);
      await queryInterface.sequelize.query(
        'DELETE FROM produtos WHERE categoria_id IN (SELECT id FROM categorias WHERE nome IN (:categorias))',
        opcoes,
      );
      await queryInterface.sequelize.query('DELETE FROM categorias WHERE nome IN (:categorias)', opcoes);
    });
  },
};
