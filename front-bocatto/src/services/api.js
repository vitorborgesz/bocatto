import axios from 'axios';

import { CHAVES, lerLocal, salvarLocal } from '@/utils/armazenamentoLocal';

// Um axios só para o projeto todo, todas as chamadas da API passam por aqui.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4444',
});

// Manda o token da sessão em toda requisição.
api.interceptors.request.use((config) => {
  const token = lerLocal(CHAVES.sessao)?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    // Token vencido ou inválido: apaga a sessão e as telas protegidas mandam para o login.
    if (erro.response?.status === 401 && lerLocal(CHAVES.sessao)) {
      salvarLocal(CHAVES.sessao, null);
    }
    return Promise.reject(erro);
  },
);

// Pega a mensagem que a API mandou ({ erro: '...' }) ou usa um texto padrão.
export function mensagemDeErro(erro, padrao = 'Não foi possível concluir a operação.') {
  return erro.response?.data?.erro ?? padrao;
}

export default api;
