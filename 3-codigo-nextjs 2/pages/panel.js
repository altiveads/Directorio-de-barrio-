import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import { subirFotos } from '../lib/uploadFotos';

export default function Panel() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [negocios, setNegocios] = useState([]);
  const [comentariosPorNegocio, setComentariosPorNegocio] = useState({});

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [loading, user]);

  useEffect(() => {
    if (user) cargarNegocios();
  }, [user]);

  async function cargarNegocios() {
    const { data } = await supabase
      .from('negocios')
      .select('*, fotos_negocio(*), precios_negocio(*)')
      .eq('dueño_id', user.id)
      .order('created_at', { ascending: false });
    setNegocios(data || []);

    for (const n of data || []) {
      const { data: c } = await supabase
        .from('comentarios')
        .select('*, profiles(nombre)')
        .eq('negocio_id', n.id)
        .eq('eliminado', false)
        .order('created_at', { ascending: false });
      setComentariosPorNegocio((prev) => ({ ...prev, [n.id]: c || [] }));
    }
  }

  async function guardarCambios(negocio, cambios) {
    await supabase.from('negocios').update(cambios).eq('id', negocio.id);
    cargarNegocios();
  }

  async function subirNuevasFotos(negocio, files) {
    const urls = await subirFotos(files, negocio.id);
    const inserts = urls.map((url, i) => ({ negocio_id: negocio.id, url, orden: (negocio.fotos_negocio?.length || 0) + i }));
    await supabase.from('fotos_negocio').insert(inserts);
    cargarNegocios();
  }

  async function borrarFoto(fotoId) {
    await supabase.from('fotos_negocio').delete().eq('id', fotoId);
    cargarNegocios();
  }

  async function abrirPortalPago(negocioId) {
    const res = await fetch('/api/crear-portal-sesion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ negocio_id: negocioId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else alert(data.error);
  }

  if (loading || !user) return null;

  return (
    <div className="bg-surface min-h-screen">
      <header className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4 max-w-container-max mx-auto">
        <h1 className="font-headline-md text-headline-md text-primary">Mi Panel</h1>
        <a href="/" className="text-label-md text-on-surface-variant hover:text-primary">← Directorio</a>
      </header>

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pb-24 flex flex-col gap-8">
        <div className="flex justify-between items-center">
          <p className="text-on-surface-variant">¡Hola de nuevo! Aquí administras tus negocios.</p>
          <a href="/publicar" className="bg-primary text-on-primary px-5 py-2 rounded-full font-bold text-label-md">+ Nuevo Negocio</a>
        </div>

        {negocios.length === 0 && (
          <p className="text-on-surface-variant italic">Aún no tienes negocios publicados. ¡Crea el primero!</p>
        )}

        {negocios.map((n) => (
          <NegocioCard
            key={n.id}
            negocio={n}
            comentarios={comentariosPorNegocio[n.id] || []}
            onGuardar={(cambios) => guardarCambios(n, cambios)}
            onSubirFotos={(files) => subirNuevasFotos(n, files)}
            onBorrarFoto={borrarFoto}
            onAbrirPortal={() => abrirPortalPago(n.id)}
          />
        ))}
      </main>
    </div>
  );
}

function NegocioCard({ negocio, comentarios, onGuardar, onSubirFotos, onBorrarFoto, onAbrirPortal }) {
  const [campos, setCampos] = useState({
    nombre: negocio.nombre,
    whatsapp: negocio.whatsapp,
    descripcion: negocio.descripcion || '',
  });

  const estadoTexto = {
    activo: 'Suscripción activa',
    fundador: 'Cuenta fundadora gratuita',
    pendiente_pago: 'Pago pendiente',
    vencido: 'Suscripción vencida',
    suspendido: 'Cuenta suspendida',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-outline-variant/20 p-6 grid grid-cols-1 md:grid-cols-3 gap-gutter">
      <div className="md:col-span-2 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline-md text-headline-md">Información de mi negocio</h2>
          <span className="text-label-sm bg-surface-container-low px-3 py-1 rounded-full">{negocio.categoria}</span>
        </div>

        <div>
          <label className="font-label-md text-label-md">Nombre comercial</label>
          <input
            value={campos.nombre}
            onChange={(e) => setCampos({ ...campos, nombre: e.target.value })}
            className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
          />
        </div>

        <div>
          <label className="font-label-md text-label-md">WhatsApp de contacto</label>
          <input
            value={campos.whatsapp}
            onChange={(e) => setCampos({ ...campos, whatsapp: e.target.value })}
            className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
          />
        </div>

        <div>
          <label className="font-label-md text-label-md">Descripción</label>
          <textarea
            value={campos.descripcion}
            onChange={(e) => setCampos({ ...campos, descripcion: e.target.value })}
            rows={3}
            className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
          />
        </div>

        <button
          onClick={() => onGuardar(campos)}
          className="self-start bg-primary text-on-primary px-6 py-2 rounded-full font-label-md"
        >
          Guardar cambios
        </button>

        <div>
          <label className="font-label-md text-label-md">Fotos</label>
          <div className="flex gap-2 mt-2 flex-wrap">
            {(negocio.fotos_negocio || []).map((f) => (
              <div key={f.id} className="relative w-24 h-24">
                <img src={f.url} className="w-full h-full object-cover rounded-lg" />
                <button
                  onClick={() => onBorrarFoto(f.id)}
                  className="absolute -top-2 -right-2 bg-error text-white rounded-full w-6 h-6 text-xs"
                >
                  ✕
                </button>
              </div>
            ))}
            <label className="w-24 h-24 border-2 border-dashed border-outline-variant rounded-lg flex items-center justify-center cursor-pointer text-on-surface-variant text-label-sm">
              + Agregar
              <input type="file" accept="image/*" multiple hidden onChange={(e) => onSubirFotos(Array.from(e.target.files))} />
            </label>
          </div>
        </div>

        <div>
          <p className="font-label-md text-label-md mb-2">Reseñas recibidas ({comentarios.length})</p>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {comentarios.map((c) => (
              <div key={c.id} className="bg-surface-container-low p-3 rounded-lg">
                <p className="text-label-sm font-bold">{c.profiles?.nombre || 'Vecino'} — {c.calificacion}★</p>
                <p className="text-label-sm text-on-surface-variant">{c.texto}</p>
              </div>
            ))}
            {comentarios.length === 0 && <p className="text-label-sm text-on-surface-variant italic">Aún no tienes reseñas.</p>}
          </div>
        </div>
      </div>

      <div className="bg-primary/10 rounded-xl p-5 h-fit flex flex-col gap-3">
        <h3 className="font-label-md text-label-md text-primary">Estado de cuenta</h3>
        <p className="font-headline-md text-headline-md text-primary">{estadoTexto[negocio.estado] || negocio.estado}</p>
        {negocio.estado !== 'fundador' && (
          <button onClick={onAbrirPortal} className="bg-primary text-on-primary py-2 rounded-full font-label-md">
            Gestionar suscripción
          </button>
        )}
        <a href={`/negocio/${negocio.id}`} className="text-primary text-label-sm font-bold text-center">
          Ver mi página pública →
        </a>
      </div>
    </div>
  );
}
