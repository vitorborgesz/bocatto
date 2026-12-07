import AreaProtegida from '@/components/auth/AreaProtegida';
import Header from '@/components/layout/Header';

// Layout de todas as páginas do site, igual para cliente e admin.
// Só abre logado (senão vai para /login). A /admin se protege na própria página.
export default function SiteLayout({ children }) {
  return (
    <AreaProtegida>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </AreaProtegida>
  );
}
