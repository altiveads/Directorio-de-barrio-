import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';
import Header from '../../components/Header';

export default function PerfilNegocio() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [negocio, setNegocio] = useState(null);
  const [noEncontrado, setNoEncontrado] = useState(false);
  const [fotos, setFotos] = useState([]);
  const [precios, setPrecios] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [fotoActiva, setFotoActiva] = useState(0);
  const [texto, setTexto] = useState('');
  const [calificacion, setCalificacion] = useState(5);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!id) return;
    cargarTodo();
  }, [id]);

  async function cargarTodo() {
    const { data: n, error } = await supabase.from('negocios_con_rating').select('*').eq('id', id).single();
    if (error || !n) {
      setNoEncontrado(true);
      return;
    }
    setNegocio(n);

    const { data: f } = await supabase.from('fotos_negocio').select('*').eq('negocio_id', id).order('orden');
    setFotos(f || []);

    const { data: p } = await supabase.from('precios_negocio').select('*').eq('negocio_id', id);
    setPrecios(p || []);

    const { data: c } = await supabase
      .from('comentarios')
      .select('*, profiles(nombre)')
      .eq('negocio_id', id)
      .eq('eliminado', false)
      .order('created_at', { ascending: false });
    setComentarios(c || []);
  }

  async function enviarReseña(e) {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    setEnviando(true);
    await supabase.from('comentarios').insert({
      negocio_id: id,
      usuario_id: user.id,
      texto,
      calificacion,
    });
    setTexto('');
    setCalificacion(5);
    setEnviando(false);
    cargarTodo();
  }

  if (noEncontrado) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
        <p className="text-headline-md font-headline-md text-primary mb-2">Este negocio no existe o fue eliminado</p>
        <Link href="/" className="text-primary font-bold underline">Volver al directorio</Link>
      </div>
    );
  }

  if (!negocio) {
    return (
      <div className="min-h-screen flex items-center justify-center text-on-surface-variant">
        Cargando negocio...
      </div>
    );
  }

  const whatsappLink = `https://wa.me/57${(negocio.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hola! Vi tu negocio "${negocio.nombre}" en Directorio Barrio y quiero más info.`
  )}`;

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen">
      <Head>
        <title>{negocio.nombre} — Directorio Barrio</title>
        <meta name="description" content={negocio.descripcion || `${negocio.nombre} en ${negocio.vereda}, categoría ${negocio.categoria}.`} />
        <meta property="og:title" content={negocio.nombre} />
        <meta property="og:description" content={negocio.descripcion || `Míralo en Directorio Barrio`} />
        {negocio.foto_portada && <meta property="og:image" content={negocio.foto_portada} />}
        <meta property="og:type" content="website" />
      </Head>
      <Header />

      {/* Galería */}
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <div className="relative h-64 md:h-96 rounded-xl overflow-hidden bg-surface-container-high">
          {fotos.length > 0 ? (
            <img src={fotos[fotoActiva]?.url} alt={negocio.nombre} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-on-surface-variant">Sin fotos aún</div>
          )}
          <div className="absolute top-4 left-4 flex gap-2">
            {negocio.estado === 'activo' && <span className="bg-tertiary text-on-tertiary px-3 py-1 rounded-full text-label-sm font-bold">Verificado</span>}
            {negocio.estado === 'fundador' && <span className="bg-secondary text-white px-3 py-1 rounded-full text-label-sm font-bold">Fundador</span>}
          </div>
          {fotos.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {fotos.map((_, i) => (
                <button key={i} onClick={() => setFotoActiva(i)} className={`w-2 h-2 rounded-full ${i === fotoActiva ? 'bg-white' : 'bg-white/50'}`} />
              ))}
            </div>
          )}
        </div>
      </div>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {/* Columna principal */}
        <div className="md:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/20 p-6">
            <p className="text-label-sm text-primary font-bold uppercase">{negocio.categoria}</p>
            <h1 className="font-headline-lg text-headline-lg text-primary mt-1">{negocio.nombre}</h1>
            <div className="flex items-center gap-1 text-primary mt-2">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="font-bold">{negocio.rating_promedio}</span>
              <span className="text-on-surface-variant text-label-sm">({negocio.total_resenas} reseñas)</span>
            </div>
            <p className="text-on-surface-variant mt-4">{negocio.descripcion}</p>
          </div>

          {precios.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-outline-variant/20 p-6">
              <h3 className="font-headline-md text-headline-md mb-4">Productos / Precios</h3>
              <div className="flex flex-col divide-y divide-outline-variant/20">
                {precios.map((p) => (
                  <div key={p.id} className="flex justify-between py-3">
                    <div>
                      <p className="font-label-md text-label-md">{p.item}</p>
                      {p.descripcion && <p className="text-label-sm text-on-surface-variant">{p.descripcion}</p>}
                    </div>
                    <span className="text-primary font-bold">${Number(p.precio).toLocaleString('es-CO')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reseñas */}
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/20 p-6">
            <h3 className="font-headline-md text-headline-md mb-4">Reseñas de vecinos</h3>

            <form onSubmit={enviarReseña} className="mb-6 flex flex-col gap-3 bg-surface-container-low p-4 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-label-md">Tu calificación:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setCalificacion(n)}>
                    <span
                      className="material-symbols-outlined text-primary"
                      style={{ fontVariationSettings: n <= calificacion ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      star
                    </span>
                  </button>
                ))}
              </div>
              <textarea
                required
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder={user ? 'Cuéntanos tu experiencia...' : 'Inicia sesión para dejar tu reseña'}
                className="w-full p-3 rounded-lg border border-outline-variant focus:ring-2 focus:ring-primary outline-none"
                rows={3}
              />
              <button
                type="submit"
                disabled={enviando}
                className="self-end bg-primary text-on-primary px-6 py-2 rounded-full font-label-md disabled:opacity-60"
              >
                {user ? (enviando ? 'Enviando...' : 'Publicar reseña') : 'Inicia sesión para comentar'}
              </button>
            </form>

            <div className="flex flex-col gap-4">
              {comentarios.map((c) => (
                <div key={c.id} className="bg-surface-container-low p-4 rounded-xl">
                  <div className="flex justify-between items-start">
                    <p className="font-label-md text-label-md">{c.profiles?.nombre || 'Vecino'}</p>
                    <div className="flex items-center gap-1 text-primary">
                      {Array.from({ length: c.calificacion }).map((_, i) => (
                        <span key={i} className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-on-surface-variant text-body-md mt-1">{c.texto}</p>
                </div>
              ))}
              {comentarios.length === 0 && <p className="text-on-surface-variant italic">Sé el primero en dejar una reseña.</p>}
            </div>
          </div>
        </div>

        {/* Columna lateral */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/20 p-6">
            <h3 className="font-headline-md text-headline-md mb-3">¿Cómo llegar?</h3>
            {negocio.ubicacion_lat && negocio.ubicacion_lng ? (
              <iframe
                title="mapa"
                className="w-full h-48 rounded-lg border-0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${negocio.ubicacion_lng - 0.01}%2C${negocio.ubicacion_lat - 0.01}%2C${negocio.ubicacion_lng + 0.01}%2C${negocio.ubicacion_lat + 0.01}&layer=mapnik&marker=${negocio.ubicacion_lat}%2C${negocio.ubicacion_lng}`}
              />
            ) : (
              <div className="w-full h-48 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant text-label-sm">
                Ubicación no disponible
              </div>
            )}
            <p className="text-body-md text-on-surface-variant mt-3">{negocio.direccion}</p>
            {negocio.horario && <p className="text-body-md text-on-surface-variant mt-1">{negocio.horario}</p>}

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="mt-4 w-full flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-full font-bold"
            >
              Contactar por WhatsApp
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
