import { Sequelize } from 'sequelize';

import { env } from './env.js';

// Conexão com o Postgres.
// A API usa o sequelize daqui e o CLI (migrations e seeders) usa o export default.
const conexao = {
  database: env.POSTGRES_DATABASE,
  username: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  dialect: 'postgres',
  logging: false,
  // Nomes das colunas de data em português em todos os models.
  define: {
    createdAt: 'criado_em',
    updatedAt: 'atualizado_em',
  },
};

// Criar a instância ainda não conecta, só conecta na primeira consulta.
export const sequelize = new Sequelize(conexao);

// O CLI escolhe a config pelo NODE_ENV, mas aqui é igual nos três.
// seederStorage salva os seeders já rodados na tabela SequelizeData,
// assim rodar db:seed de novo não duplica os dados.
const configCli = { ...conexao, seederStorage: 'sequelize' };

export default {
  development: configCli,
  test: configCli,
  production: configCli,
};
