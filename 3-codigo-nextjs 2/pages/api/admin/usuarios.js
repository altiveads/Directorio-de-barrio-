import { getSupabaseAdmin } from '../../../lib/supabase';
import { requireAdmin } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  const auth = await requireAdmin(req);
  if (auth.error) return res.status(auth.status).json({ error: auth.error });

  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });

  const supabaseAdmin = getSupabaseAdmin();

  // Traemos los perfiles (nombre, rol, whatsapp)
  const { data: profiles, error: profilesError } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (profilesError) return res.status(500).json({ error: profilesError.message });

  // Traemos los correos desde auth.users (requiere service_role)
  const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
  if (authError) return res.status(500).json({ error: authError.message });

  const usuarios = profiles.map((p) => {
    const authUser = authUsers.users.find((u) => u.id === p.id);
    return { ...p, email: authUser?.email || null };
  });

  return res.status(200).json({ usuarios });
}
