import { DataTypes } from 'sequelize';

export default (sequelize) =>
  sequelize.define(
    'PedidoItem',
    {
      pedido_id: { type: DataTypes.INTEGER, allowNull: false },
      // Fica null se o produto for excluído (o item continua com nome e preço).
      produto_id: { type: DataTypes.INTEGER },
      // Nome e preço de quando foi comprado, para o histórico não mudar depois.
      nome_produto: { type: DataTypes.STRING(120), allowNull: false },
      preco_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      quantidade: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'pedido_itens', timestamps: false },
  );
