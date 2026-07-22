import { createClient } from '@supabase/supabase-js';

// Cliente para usar en el navegador (páginas, componentes) — respeta RLS
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Cliente para usar SOLO en rutas /api (servidor) — se salta RLS, uso admin
// Nunca importar este archivo desde un componente de cliente.
export function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
