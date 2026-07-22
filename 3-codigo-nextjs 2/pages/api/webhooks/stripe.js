import Stripe from 'stripe';
import { buffer } from 'micro';
import { getSupabaseAdmin } from '../../../lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Stripe necesita el body "crudo" (sin parsear) para verificar la firma
export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  const buf = await buffer(req);
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Firma de webhook inválida:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const supabaseAdmin = getSupabaseAdmin();

  // Pago confirmado → publicar el negocio automáticamente
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const negocioId = session.metadata?.negocio_id;

    if (negocioId) {
      await supabaseAdmin
        .from('negocios')
        .update({
          estado: 'activo',
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
        })
        .eq('id', negocioId);
    }
  }

  // Suscripción cancelada o vencida → marcar el negocio como vencido
  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object;
    await supabaseAdmin
      .from('negocios')
      .update({ estado: 'vencido' })
      .eq('stripe_subscription_id', subscription.id);
  }

  return res.status(200).json({ received: true });
}
