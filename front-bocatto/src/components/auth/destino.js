// Decide para onde mandar o usuário depois do login ou do cadastro.

// Só aceita caminho do próprio site ("/pedidos"), nunca "//site.com" ou link de fora.
export function destinoSeguro(valor) {
  return valor?.startsWith('/') && !valor.startsWith('//') ? valor : null;
}

// Volta para a página que pediu o login ou vai para o cardápio.
// Cliente nunca vai para /admin, porque lá ele seria barrado.
export function destinoDoUsuario(usuario, voltar) {
  if (!voltar) return '/';
  if (voltar.startsWith('/admin') && usuario.perfil !== 'admin') return '/';
  return voltar;
}

// Mantém o ?voltar= quando troca entre /login e /cadastro.
export const comVoltar = (caminho, voltar) =>
  voltar ? `${caminho}?voltar=${encodeURIComponent(voltar)}` : caminho;
