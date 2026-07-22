# Directorio Barrio — Código del sitio

## Cómo probarlo en tu computador

1. Necesitas tener **Node.js** instalado (https://nodejs.org, versión LTS).
2. Abre una terminal dentro de esta carpeta y corre:
   ```
   npm install
   npm run dev
   ```
3. Abre http://localhost:3000 en tu navegador.

El archivo `.env.local` ya tiene tus llaves de Supabase y Stripe cargadas — no lo compartas ni lo subas a un repo público.

## Qué hay hecho — TODO completo

- ✅ `/` (Home/Directorio) — lee negocios reales desde Supabase, filtra por categoría y busca por nombre.
- ✅ `/login` — registro e inicio de sesión reales con Supabase Auth (correo/contraseña + Google).
- ✅ `/negocio/[id]` — perfil de negocio: galería, precios, mapa, reseñas y calificaciones, botón de WhatsApp.
- ✅ `/publicar` — formulario de 3 pasos (info, fotos/precios, pago) conectado a Stripe.
- ✅ `/publicar/gracias` — página de confirmación tras el pago.
- ✅ `/panel` — dashboard del dueño: editar negocio, subir/borrar fotos, ver reseñas, gestionar suscripción.
- ✅ `/admin` — panel de administrador: alta rápida de negocios, moderación de reseñas, lista de usuarios con contacto.
- ✅ `/api/crear-sesion-pago` — crea el negocio y genera el link de pago de Stripe.
- ✅ `/api/webhooks/stripe` — cuando Stripe confirma el pago, publica el negocio automáticamente.
- ✅ `/api/crear-portal-sesion` — portal de Stripe para que el dueño gestione su suscripción.
- ✅ `/api/admin/*` — rutas protegidas para las acciones del panel de administrador.

Revisa **`4-ULTIMOS-PASOS.md`** para la guía de cómo hacerte admin y desplegar.

## Para Google Login

Si quieres que funcione el botón "Continuar con Google": en Supabase ve a
**Authentication → Providers → Google**, actívalo y sigue los pasos para
conectar tu proyecto de Google Cloud (te puedo guiar cuando lleguemos ahí).
Si no lo activas todavía, el login con correo/contraseña funciona igual.
