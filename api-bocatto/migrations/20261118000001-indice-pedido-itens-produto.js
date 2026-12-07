'use strict';

// O Postgres não cria índice sozinho em FK. Sem esse índice, quando um produto
// é apagado ele teria que olhar a tabela pedido_itens inteira.
// (pedido_id já tem índice por causa do UNIQUE (pedido_id, produto_id).)

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex('pedido_itens', ['produto_id'], { name: 'ix_pedido_itens_produto' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('pedido_itens', 'ix_pedido_itens_produto');
  },
};
