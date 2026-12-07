import api from './api';

// Pedidos de quem está logado, do mais novo para o mais antigo, já com os itens.
export async function listarMeusPedidos() {
  const { data } = await api.get('/pedidos/meus');
  return data;
}

// Só funciona se o pedido estiver "pendente". Retorna o pedido atualizado.
export async function cancelarPedido(id) {
  const { data } = await api.patch(`/pedidos/${id}/cancelar`);
  return data;
}

// Taxa de entrega fixa que vem da API. Volta como texto: "5.00".
export async function buscarTaxaEntrega() {
  const { data } = await api.get('/pedidos/taxa-entrega');
  return data.taxa_entrega;
}

// Manda só ids e quantidades, o resto a API calcula. Retorna o pedido criado.
export async function criarPedido({ enderecoId, itens }) {
  const { data } = await api.post('/pedidos', {
    endereco_id: enderecoId,
    itens: itens.map((item) => ({ produto_id: item.id, quantidade: item.quantidade })),
  });
  return data;
}

// --- Admin ---

// Todos os pedidos (com itens e cliente), do mais novo para o mais antigo.
export async function listarTodosPedidos() {
  const { data } = await api.get('/pedidos');
  return data;
}

// Avança ou cancela o pedido. A API só aceita as mudanças do fluxo.
export async function alterarStatusPedido(id, status) {
  const { data } = await api.patch(`/pedidos/${id}/status`, { status });
  return data;
}
