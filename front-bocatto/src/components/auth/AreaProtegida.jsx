'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import Mordida from '@/components/ui/Mordida';
import { useAuth } from '@/contexts/AuthContext';

// Só mostra o conteúdo se estiver logado (e com o perfil certo, se a página pedir um).
// Sem login vai para /login; com o perfil errado volta para o início.
// Isso só esconde a tela, quem bloqueia de verdade é a API.
export default function AreaProtegida({ perfil, children }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const caminho = usePathname();
  const permitido = Boolean(usuario) && (!perfil || usuario.perfil === perfil);

  useEffect(() => {
    if (carregando || permitido) return;
    if (usuario) {
      router.replace('/');
      return;
    }
    // Guarda a página atual para voltar nela depois do login.
    router.replace(caminho === '/' ? '/login' : `/login?voltar=${encodeURIComponent(caminho)}`);
  }, [carregando, permitido, usuario, router, caminho]);

  if (!permitido) {
    return (
      <div aria-label="Carregando" className="flex flex-1 items-center justify-center py-24">
        <Mordida className="h-8 w-8 animate-pulse text-marca" />
      </div>
    );
  }

  return children;
}
