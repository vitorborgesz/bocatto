import { Suspense } from 'react';

import FormCadastro from '@/components/auth/FormCadastro';

export const metadata = { title: 'Criar conta' };

// Página /cadastro: cria a conta de cliente e já entra no site.
// O Suspense é porque o formulário usa useSearchParams (que só existe no navegador).
export default function CadastroPage() {
  return (
    <Suspense>
      <FormCadastro />
    </Suspense>
  );
}
