'use strict';

// Deixa excluir produto que já foi vendido.
// Antes a FK era RESTRICT e o banco não deixava. Agora é SET NULL: o item do pedido
// continua com o nome e o preço copiados, só perde a ligação com o produto.
// Não mexe em nenhum dado, só muda a regra da coluna.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      `ALTER TABLE pedido_itens
         DROP CONSTRAINT pedido_itens_produto_id_fkey,
         ALTER COLUMN produto_id DROP NOT NULL,
         ADD CONSTRAINT pedido_itens_produto_id_fkey
           FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE SET NULL`,
    );
  },

  // Só dá para desfazer se nenhum item estiver com produto_id null.
  async down(queryInterface) {
    await queryInterface.sequelize.query(
      `ALTER TABLE pedido_itens
         DROP CONSTRAINT pedido_itens_produto_id_fkey,
         ALTER COLUMN produto_id SET NOT NULL,
         ADD CONSTRAINT pedido_itens_produto_id_fkey
           FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE RESTRICT`,
    );
  },
};
