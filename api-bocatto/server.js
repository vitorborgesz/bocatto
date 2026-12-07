import cors from 'cors';
import express from 'express';

import { env } from './src/config/env.js';
import { rotaNaoEncontrada, tratarErros } from './src/middlewares/erroMiddleware.js';
import { sequelize } from './src/models/index.js';
import authRoute from './src/routes/authRoute.js';
import categoriaRoute from './src/routes/categoriaRoute.js';
import enderecoRoute from './src/routes/enderecoRoute.js';
import pedidoRoute from './src/routes/pedidoRoute.js';
import produtoRoute from './src/routes/produtoRoute.js';

const app = express();

// Só os fronts do CORS_ORIGINS podem chamar a API pelo navegador.
// (Isso não bloqueia Postman/curl, o CORS é coisa do navegador.)
app.use(cors({ origin: env.CORS_ORIGINS }));
app.use(express.json());

// Rota para testar se a API e o banco estão no ar. Se o banco cair, volta 503.
app.get('/health', async (req, res) => {
  try {
    await sequelize.query('SELECT 1');
    res.json({ status: 'ok', banco: 'ok' });
  } catch {
    res.status(503).json({ status: 'degradado', banco: 'indisponível' });
  }
});

app.use('/auth', authRoute);
app.use('/categorias', categoriaRoute);
app.use('/produtos', produtoRoute);
app.use('/enderecos', enderecoRoute);
app.use('/pedidos', pedidoRoute);

// Esses dois têm que ficar depois de todas as rotas.
app.use(rotaNaoEncontrada);
app.use(tratarErros);

try {
  await sequelize.authenticate();
  console.log('Conectado ao banco de dados.');
} catch (erro) {
  console.error('Não foi possível conectar ao banco de dados:', erro.message);
  process.exit(1);
}

app.listen(env.PORT, () => {
  console.log(`API do Bocatto rodando em http://localhost:${env.PORT}`);
});
