import { Suspense } from 'react';

import FormLogin from '@/components/auth/FormLogin';

export const metadata = { title: 'Entrar' };

// Página /login: depois de entrar volta para o ?voltar=... ou vai para o cardápio.
// O Suspense é porque o formulário usa useSearchParams (que só existe no navegador).
export default function LoginPage() {
  return (
    <Suspense>
      <FormLogin />
    </Suspense>
  );
}
