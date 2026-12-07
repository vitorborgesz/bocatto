import MeusPedidos from '@/components/pedidos/MeusPedidos';

export const metadata = { title: 'Meus pedidos' };

// Página /pedidos: os pedidos de quem está logado (cliente ou admin).
// Os pedidos de todo mundo ficam na /admin.
export default function PedidosPage() {
  return <MeusPedidos />;
}
