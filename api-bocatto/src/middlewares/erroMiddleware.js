import { ForeignKeyConstraintError, UniqueConstraintError, ValidationError } from 'sequelize';

import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

// Quando nenhuma rota bateu.
export function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// Todo erro das rotas, controllers e services cai aqui (no Express 5 até erro de async).
// O Express só sabe que é middleware de erro porque tem os 4 parâmetros.
// eslint-disable-next-line no-unused-vars
export function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ erro: err.message });
  }

  // Tem que vir antes do ValidationError, porque o UniqueConstraintError herda dele.
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ erro: 'Já existe um registro com esses dados' });
  }

  if (err instanceof ValidationError) {
    return res.status(400).json({
      erro: 'Dados inválidos',
      detalhes: err.errors.map((e) => ({ campo: e.path, mensagem: e.message })),
    });
  }

  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({ erro: 'Registro relacionado não existe ou ainda está em uso' });
  }

  // Quando bate num CHECK do banco (ex.: preço zero).
  if (err.parent?.code === '23514') {
    return res.status(400).json({ erro: 'Dados inválidos' });
  }

  // Valor que não combina com a coluna, tipo /produtos/abc.
  if (err.parent?.code === '22P02') {
    return res.status(400).json({ erro: 'Parâmetro inválido' });
  }

  // JSON quebrado no corpo da requisição.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' });
  }

  console.error(err);
  return res.status(500).json({
    erro: 'Erro interno do servidor',
    // O detalhe do erro só aparece fora de produção.
    ...(env.NODE_ENV === 'production' ? {} : { detalhe: err.message }),
  });
}
