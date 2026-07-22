import Stripe from 'stripe';
import { getSupabaseAdmin } from '../../lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Este endpoint se llama desde el formulario "Publicar mi negocio" cuando
// el usuario le da clic a "Ir a pagar". Flujo:
// 1. Guarda el negocio en Supabase con estado 'pendiente_pago'
// 2. Crea una Stripe Checkout Session (suscripción mensual) con el id
//    del negocio en los metadata
// 3. Devuelve la URL de Stripe para redirigir al usuario

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const {
    dueño_id, // uuid del usuario logueado (dueño)
    nombre,
    categoria,
    descripcion,
    vereda,
    direccion,
    ubicacion_lat,
    ubicacion_lng,
    rango_precio,
    whatsapp,
    horario,
    fotos, // array de URLs ya subidas a Supabase Storage
    precios, // array de { item, descripcion, precio }
  } = req.body;

  if (!dueño_id || !nombre || !categoria || !whatsapp) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  const supabaseAdmin = getSupabaseAdmin();

  // 1. Crear el negocio como "pendiente_pago"
  const { data: negocio, error: errorNegocio } = await supabaseAdmin
    .from('negocios')
    .insert({
      dueño_id,
      nombre,
      categoria,
      descripcion,
      vereda,
      direccion,
      ubicacion_lat,
      ubicacion_lng,
      rango_precio,
      whatsapp,
      horario,
      estado: 'pendiente_pago',
    })
    .select()
    .single();

  if (errorNegocio) {
    console.error(errorNegocio);
    return res.status(500).json({ error: 'No se pudo crear el negocio' });
  }

  // Marcar al usuario como "dueño" para que vea el panel de gestión
  await supabaseAdmin.from('profiles').update({ rol: 'dueño' }).eq('id', dueño_id);

  // 2. Guardar fotos y precios asociados
  if (fotos?.length) {
    await supabaseAdmin.from('fotos_negocio').insert(
      fotos.map((url, i) => ({ negocio_id: negocio.id, url, orden: i }))
    );
  }
  if (precios?.length) {
    await supabaseAdmin.from('precios_negocio').insert(
      precios.map((p) => ({ negocio_id: negocio.id, ...p }))
    );
  }

  // 3. Crear la sesión de pago en Stripe
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/publicar/gracias?negocio=${negocio.id}`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/publicar?cancelado=1`,
    metadata: {
      negocio_id: negocio.id,
    },
  });

  // Guardamos el session id por si necesitamos rastrear el pago
  await supabaseAdmin
    .from('negocios')
    .update({ stripe_checkout_session_id: session.id })
    .eq('id', negocio.id);

  return res.status(200).json({ url: session.url });
}
