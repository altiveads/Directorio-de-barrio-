import { getSupabaseAdmin } from './supabase';

// Verifica que el request traiga un token de sesión válido y que el usuario
// tenga rol 'admin'. Se usa al inicio de cada ruta /api/admin/*.
export async function requireAdmin(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) return { error: 'No autenticado', status: 401 };

  const supabaseAdmin = getSupabaseAdmin();
  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
  if (userError || !userData?.user) return { error: 'Token inválido', status: 401 };

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('rol')
    .eq('id', userData.user.id)
    .single();

  if (profile?.rol !== 'admin') return { error: 'No autorizado', status: 403 };

  return { user: userData.user };
}
