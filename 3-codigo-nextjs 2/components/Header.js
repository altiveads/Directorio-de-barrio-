import Link from 'next/link';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';

export default function Header() {
  const { user, profile } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  async function cerrarSesion() {
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  return (
    <header className="sticky top-0 w-full z-50 bg-surface shadow-sm">
      <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-base max-w-container-max mx-auto">
        <Link href="/" className="font-headline-md text-headline-md font-bold text-primary">
          Directorio Barrio
        </Link>

        {/* Links de navegación - solo desktop */}
        <nav className="hidden md:flex gap-6 items-center">
          <Link className="text-on-surface-variant hover:text-primary font-label-md text-label-md" href="/">Directorio</Link>
          {user && (
            <Link className="text-on-surface-variant hover:text-primary font-label-md text-label-md" href="/panel">Mis Negocios</Link>
          )}
          {profile?.rol === 'admin' && (
            <Link className="text-on-surface-variant hover:text-primary font-label-md text-label-md" href="/admin">Admin</Link>
          )}
        </nav>

        {/* Estado de sesión - SIEMPRE visible, en mobile y desktop */}
        <div className="relative">
          {user ? (
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="flex items-center gap-2 text-primary font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-3xl">account_circle</span>
              <span className="hidden md:inline">{profile?.nombre || 'Mi cuenta'}</span>
            </button>
          ) : (
            <Link href="/login" className="bg-primary text-on-primary px-4 py-2 rounded-full text-label-md font-bold">
              Entrar
            </Link>
          )}

          {menuAbierto && user && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-outline-variant/20 py-2 flex flex-col">
              <Link href="/panel" className="px-4 py-2 text-label-md hover:bg-surface-container-low md:hidden">Mis Negocios</Link>
              {profile?.rol === 'admin' && (
                <Link href="/admin" className="px-4 py-2 text-label-md hover:bg-surface-container-low md:hidden">Admin</Link>
              )}
              <button onClick={cerrarSesion} className="px-4 py-2 text-label-md text-error text-left hover:bg-surface-container-low">
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
