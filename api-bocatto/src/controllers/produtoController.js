import { ForeignKeyConstraintError } from 'sequelize';

import { Produto } from '../models/index.js';
import { AppError } from '../utils/appError.js';

const INCLUIR_CATEGORIA = { association: 'categoria', attributes: ['id', 'nome'] };

// Cardápio: só os produtos ativos. Dá para filtrar com ?categoria_id=1
export async function listarAtivos(req, res) {
  const where = { ativo: true };
  if (req.query.categoria_id) {
    where.categoria_id = req.query.categoria_id;
  }

  const produtos = await Produto.findAll({ where, include: [INCLUIR_CATEGORIA], order: [['nome', 'ASC']] });
  res.json(produtos);
}

// Para o admin: traz também os inativos.
export async function listarTodos(req, res) {
  const produtos = await Produto.findAll({ include: [INCLUIR_CATEGORIA], order: [['nome', 'ASC']] });
  res.json(produtos);
}

export async function criar(req, res) {
  const produto = await Produto.create(req.body);
  res.status(201).json(produto);
}

// Edição parcial, serve também para ativar/desativar ({ "ativo": false }).
export async function atualizar(req, res) {
  const produto = await Produto.findByPk(req.params.id);
  if (!produto) {
    throw new AppError(404, 'Produto não encontrado');
  }

  await produto.update(req.body);
  // Busca de novo no banco. Sem isso o preço voltava como número (12.9)
  // em vez de texto ("12.90"), que é como o resto da API devolve.
  await produto.reload();
  res.json(produto);
}

// Apaga o produto de vez. Os pedidos antigos continuam com nome e preço do item
// (o produto_id do item vira null, migration 20261123000001).
export async function excluir(req, res) {
  const produto = await Produto.findByPk(req.params.id);
  if (!produto) {
    throw new AppError(404, 'Produto não encontrado');
  }

  try {
    await produto.destroy();
  } catch (erro) {
    // Só cai aqui se a migration de cima ainda não foi rodada.
    if (erro instanceof ForeignKeyConstraintError) {
      throw new AppError(409, 'Este produto aparece em pedidos e o banco ainda não permite excluí-lo. Rode npm run db:migrate.');
    }
    throw erro;
  }
  res.status(204).end();
}
