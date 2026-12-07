'use strict';

// Coluna opcional de apelido ("Casa", "Trabalho") que aparece no checkout.
// Os endereços que já existiam ficam com apelido NULL.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('enderecos', 'apelido', { type: Sequelize.STRING(40), allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('enderecos', 'apelido');
  },
};
