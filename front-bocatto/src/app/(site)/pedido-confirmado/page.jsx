import PedidoConfirmado from '@/components/checkout/PedidoConfirmado';

export const metadata = { title: 'Pedido confirmado' };

// Página que o checkout abre depois de confirmar: /pedido-confirmado?pedido=123
export default async function PedidoConfirmadoPage({ searchParams }) {
  const { pedido } = await searchParams;
  // Só mostra o número se for número mesmo, porque vem da URL.
  const numero = /^\d{1,10}$/.test(pedido ?? '') ? pedido : null;

  return <PedidoConfirmado numero={numero} />;
}
