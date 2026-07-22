import { getSupabaseAdmin } from '../../../lib/supabase';
import { requireAdmin } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  const auth = await requireAdmin(req);
  if (auth.error) return res.status(auth.status).json({ error: auth.error });

  const supabaseAdmin = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin
      .from('comentarios')
      .select('*, negocios(nombre), profiles(nombre)')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ comentarios: data });
  }

  if (req.method === 'DELETE') {
    const { id } = req.body;
    const { error } = await supabaseAdmin
      .from('comentarios')
      .update({ eliminado: true })
      .eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}
