import { Router } from 'express';

import * as pedidoController from '../controllers/pedidoController.js';
import { autenticar, exigirPerfil } from '../middlewares/authMiddleware.js';
import { validar } from '../middlewares/validacaoMiddleware.js';
import { pedidoSchema, statusPedidoSchema } from '../utils/pedidoSchema.js';

const router = Router();
// Qualquer conta logada (o admin também pode comprar). Cada um só mexe nos próprios pedidos.
const usuarioLogado = [autenticar, exigirPerfil('cliente', 'admin')];
// Gestão: pedidos de todos os clientes.
const somenteAdmin = [autenticar, exigirPerfil('admin')];

// Pública, o carrinho usa para mostrar a taxa.
router.get('/taxa-entrega', pedidoController.taxaEntrega);

// Pedidos do próprio usuário
router.post('/', usuarioLogado, validar(pedidoSchema), pedidoController.criar);
router.get('/meus', usuarioLogado, pedidoController.listarMeus);
router.patch('/:id/cancelar', usuarioLogado, pedidoController.cancelar);

// Só admin
router.get('/', somenteAdmin, pedidoController.listarTodos);
router.patch('/:id/status', somenteAdmin, validar(statusPedidoSchema), pedidoController.alterarStatus);

export default router;
