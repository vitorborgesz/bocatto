import Checkout from '@/components/checkout/Checkout';

export const metadata = { title: 'Finalizar pedido' };

// Página /checkout: qualquer conta logada pode fazer pedido (cliente ou admin).
// O login já é exigido no (site)/layout.jsx.
export default function CheckoutPage() {
  return <Checkout />;
}
