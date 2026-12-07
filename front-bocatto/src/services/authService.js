import api from './api';

// Retorna { token, usuario }.
export async function login({ email, senha }) {
  const { data } = await api.post('/auth/login', { email, senha });
  return data;
}

// Cria uma conta de cliente. Retorna o usuário (sem token).
export async function cadastrar({ nome, email, senha }) {
  const { data } = await api.post('/auth/cadastro', { nome, email, senha });
  return data;
}
