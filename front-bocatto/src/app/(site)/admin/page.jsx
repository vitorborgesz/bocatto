import PainelPedidos from '@/components/admin/PainelPedidos';
import AreaProtegida from '@/components/auth/AreaProtegida';

export const metadata = { title: 'Painel' };

// Página /admin: a única só do admin, com os pedidos de todos os clientes.
// Se um cliente abrir, volta para o início (e a API também bloqueia com 403).
export default function PainelPage() {
  return (
    <AreaProtegida perfil="admin">
      <PainelPedidos />
    </AreaProtegida>
  );
}
