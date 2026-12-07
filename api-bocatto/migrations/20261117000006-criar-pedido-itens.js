'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pedido_itens', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      // Se apagar o pedido, os itens vão junto. Apagar produto já vendido era bloqueado
      // (a migration 20261123000001 mudou isso para deixar produto_id null).
      pedido_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'pedidos', key: 'id' },
        onDelete: 'CASCADE',
      },
      produto_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'produtos', key: 'id' },
        onDelete: 'RESTRICT',
      },
      // Nome e preço de quando foi comprado, para o histórico não mudar se o produto mudar depois.
      nome_produto: { type: Sequelize.STRING(120), allowNull: false },
      preco_unitario: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      quantidade: { type: Sequelize.INTEGER, allowNull: false },
    });

    await queryInterface.sequelize.query(`
      ALTER TABLE pedido_itens
        ADD CONSTRAINT ck_pedido_itens_quantidade CHECK (quantidade > 0),
        ADD CONSTRAINT ck_pedido_itens_preco CHECK (preco_unitario > 0),
        ADD CONSTRAINT uq_pedido_itens_produto UNIQUE (pedido_id, produto_id)
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('pedido_itens');
  },
};
