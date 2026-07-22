import Stripe from 'stripe';
import { getSupabaseAdmin } from '../../lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  const { negocio_id } = req.body;
  const supabaseAdmin = getSupabaseAdmin();

  const { data: negocio, error } = await supabaseAdmin
    .from('negocios')
    .select('stripe_customer_id')
    .eq('id', negocio_id)
    .single();

  if (error || !negocio?.stripe_customer_id) {
    return res.status(400).json({ error: 'Este negocio no tiene una suscripción activa aún' });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: negocio.stripe_customer_id,
    return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/panel`,
  });

  return res.status(200).json({ url: session.url });
}
