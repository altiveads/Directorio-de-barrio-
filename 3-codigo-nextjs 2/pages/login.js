import { useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';

export default function Login() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setLoading(true);

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(
          error.message === 'Invalid login credentials'
            ? 'Correo o contraseña incorrectos.'
            : error.message
        );
      } else {
        router.push('/');
      }
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre } },
      });

      if (error) {
        setError(error.message);
      } else if (data?.user && data.user.identities?.length === 0) {
        // Supabase devuelve esto cuando el correo ya está registrado
        setError('Ya existe una cuenta con este correo. Inicia sesión en vez de registrarte.');
      } else if (!data?.session) {
        // El proyecto tiene activada la confirmación por correo
        setMensaje('¡Cuenta creada! Revisa tu correo y confirma tu cuenta antes de iniciar sesión.');
      } else {
        router.push('/');
      }
    }
    setLoading(false);
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
  }

  return (
    <div className="bg-surface-bright text-on-surface font-body-md min-h-screen flex flex-col items-center justify-center relative overflow-x-hidden">
      <div className="fixed inset-0 mesh-gradient opacity-30 pointer-events-none" />

      <main className="w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12 relative z-10 flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-24">
        {/* Branding */}
        <div className="w-full md:w-1/2 flex flex-col gap-6 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg transform -rotate-6">
              <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                storefront
              </span>
            </div>
            <h1 className="font-headline-md text-headline-md font-bold text-primary">Directorio Barrio</h1>
          </div>
          <div className="space-y-4">
            <h2 className="font-headline-xl-mobile md:font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-surface leading-tight">
              Todo lo que buscas, <span className="text-primary">a la vuelta de la esquina.</span>
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
              Conéctate con los negocios que dan vida a tu comunidad. Una sola cuenta para ser parte del cambio local.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="p-4 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex items-start gap-3">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>reviews</span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">Comenta y valora</p>
                <p className="text-label-sm text-on-surface-variant">Ayuda a otros vecinos a elegir lo mejor.</p>
              </div>
            </div>
            <div className="p-4 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 flex items-start gap-3">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>store</span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">Gestiona tu negocio</p>
                <p className="text-label-sm text-on-surface-variant">Llega a miles de clientes locales gratis.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-md bg-surface-container-lowest p-8 md:p-10 rounded-3xl shadow-xl login-card border border-outline-variant/20">
          <div className="flex flex-col gap-6">
            <div className="text-center md:text-left">
              <h3 className="font-headline-md text-headline-md text-on-surface">Bienvenido</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">Ingresa o crea tu cuenta en segundos.</p>
            </div>

            <button
              onClick={handleGoogleLogin}
              type="button"
              className="w-full flex items-center justify-center gap-3 py-3 px-6 bg-white border border-outline-variant rounded-full font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low transition-all active:scale-95 duration-150"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continuar con Google
            </button>

            <div className="flex items-center gap-4 py-2">
              <div className="h-px flex-1 bg-outline-variant" />
              <span className="text-label-sm text-outline font-medium">O USA TU CORREO</span>
              <div className="h-px flex-1 bg-outline-variant" />
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="flex flex-col gap-1.5">
                  <label className="font-label-md text-label-md text-on-surface-variant px-1" htmlFor="name">Nombre completo</label>
                  <div className="relative group">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">person</span>
                    <input
                      id="name"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary-container focus:border-primary outline-none transition-all font-body-md"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-label-md text-on-surface-variant px-1" htmlFor="email">Correo electrónico</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">mail</span>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary-container focus:border-primary outline-none transition-all font-body-md"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label-md text-label-md text-on-surface-variant px-1" htmlFor="password">Contraseña</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">lock</span>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary-container focus:border-primary outline-none transition-all font-body-md"
                  />
                </div>
              </div>

              {error && <p className="text-error text-label-sm">{error}</p>}
              {mensaje && <p className="text-tertiary text-label-sm">{mensaje}</p>}

              <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full py-4 bg-primary text-on-primary font-label-md text-label-md rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 duration-150 disabled:opacity-60"
              >
                {loading ? 'Un momento...' : isLogin ? 'Entrar a mi Barrio' : 'Crear mi cuenta'}
              </button>
            </form>

            <div className="text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                <span>{isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}</span>{' '}
                <button type="button" className="text-primary font-bold hover:underline" onClick={() => { setIsLogin(!isLogin); setError(''); setMensaje(''); }}>
                  {isLogin ? 'Regístrate gratis' : 'Inicia sesión'}
                </button>
              </p>
            </div>

            <div className="mt-4 p-4 bg-primary-fixed/30 rounded-xl flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-fixed-variant">info</span>
              <p className="text-label-sm text-on-primary-fixed-variant leading-snug">
                <strong>Tip:</strong> Usa el mismo correo para publicar tu negocio y responder reseñas de tus clientes.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
