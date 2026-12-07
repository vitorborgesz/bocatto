import { DataTypes } from 'sequelize';

// cliente faz pedidos. admin é a equipe do Bocatto (painel e cardápio).
export const PERFIS = ['cliente', 'admin'];

export default (sequelize) =>
  sequelize.define(
    'Usuario',
    {
      nome: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
      // Só o hash do bcrypt, a senha mesmo nunca é salva.
      senha_hash: { type: DataTypes.STRING(255), allowNull: false },
      perfil: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'cliente',
        validate: { isIn: [PERFIS] },
      },
      ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      tableName: 'usuarios',
      // Nenhuma consulta devolve o hash. No login usa Usuario.unscoped().
      defaultScope: { attributes: { exclude: ['senha_hash'] } },
    },
  );
