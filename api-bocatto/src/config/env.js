import path from 'node:path';

import dotenv from 'dotenv';
import { z } from 'zod';

// Lê o api-bocatto/.env, não importa de qual pasta a API foi iniciada.
dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env'), quiet: true });

// Valida as variáveis logo no início. Se faltar alguma, a API nem sobe
// (melhor quebrar aqui do que no meio de uma requisição).
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4444),

  POSTGRES_HOST: z.string().min(1).default('localhost'),
  POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
  POSTGRES_USER: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),
  POSTGRES_DATABASE: z.string().min(1),

  // Chave curta dá para descobrir na força bruta, e aí dá para falsificar token.
  JWT_SECRET: z.string().min(32, 'precisa ter pelo menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().min(1).default('8h'),

  // Taxa de entrega fixa em reais, somada em todo pedido.
  TAXA_ENTREGA: z.coerce.number().min(0).default(5),

  // Fronts liberados no CORS, separados por vírgula.
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:4100')
    .transform((valor) => valor.split(',').map((origem) => origem.trim()).filter(Boolean)),
});

const resultado = schema.safeParse(process.env);

if (!resultado.success) {
  console.error('Variáveis de ambiente inválidas (confira o .env):');
  for (const problema of resultado.error.issues) {
    console.error(`  - ${problema.path.join('.')}: ${problema.message}`);
  }
  process.exit(1);
}

export const env = resultado.data;
