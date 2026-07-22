import { getSupabaseAdmin } from '../../../lib/supabase';
import { requireAdmin } from '../../../lib/requireAdmin';

export default async function handler(req, res) {
  const auth = await requireAdmin(req);
  if (auth.error) return res.status(auth.status).json({ error: auth.error });

  const supabaseAdmin = getSupabaseAdmin();

  if (req.method === 'GET') {
    const { data, error } = await supabaseAdmin
      .from('negocios')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ negocios: data });
  }

  if (req.method === 'POST') {
    // Alta rápida: el admin monta el negocio directo, sin pasar por Stripe
    const { nombre, categoria, whatsapp, descripcion, vereda, rango_precio, es_fundador } = req.body;

    if (!nombre || !categoria || !whatsapp) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const { data, error } = await supabaseAdmin
      .from('negocios')
      .insert({
        nombre,
        categoria,
        whatsapp,
        descripcion,
        vereda,
        rango_precio: rango_precio || '$',
        estado: es_fundador ? 'fundador' : 'activo',
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ negocio: data });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}
