import { getSupabaseAdmin } from '../../../../lib/supabase';
import { requireAdmin } from '../../../../lib/requireAdmin';

export default async function handler(req, res) {
  const auth = await requireAdmin(req);
  if (auth.error) return res.status(auth.status).json({ error: auth.error });

  const { id } = req.query;
  const supabaseAdmin = getSupabaseAdmin();

  if (req.method === 'PATCH') {
    const { data, error } = await supabaseAdmin
      .from('negocios')
      .update(req.body)
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ negocio: data });
  }

  if (req.method === 'DELETE') {
    const { error } = await supabaseAdmin.from('negocios').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}
