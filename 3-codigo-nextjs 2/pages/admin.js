import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';

const CATEGORIAS = ['Comida', 'Panadería', 'Ferretería', 'Domicilios', 'Artesanías', 'Belleza', 'Otros'];

async function llamarApi(ruta, opciones = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token}`,
      ...(opciones.headers || {}),
    },
  });
  return res.json();
}

export default function Admin() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [tab, setTab] = useState('negocios');
  const [negocios, setNegocios] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [nuevo, setNuevo] = useState({ nombre: '', categoria: CATEGORIAS[0], whatsapp: '', descripcion: '', vereda: '', rango_precio: '$', es_fundador: false });

  useEffect(() => {
    if (!loading && (!user || (profile && profile.rol !== 'admin'))) {
      router.push('/');
    }
  }, [loading, user, profile]);

  useEffect(() => {
    if (profile?.rol === 'admin') cargarTodo();
  }, [profile]);

  async function cargarTodo() {
    const n = await llamarApi('/api/admin/negocios');
    setNegocios(n.negocios || []);
    const c = await llamarApi('/api/admin/comentarios');
    setComentarios((c.comentarios || []).filter((x) => !x.eliminado));
    const u = await llamarApi('/api/admin/usuarios');
    setUsuarios(u.usuarios || []);
  }

  async function altaRapida(e) {
    e.preventDefault();
    await llamarApi('/api/admin/negocios', { method: 'POST', body: JSON.stringify(nuevo) });
    setNuevo({ nombre: '', categoria: CATEGORIAS[0], whatsapp: '', descripcion: '', vereda: '', rango_precio: '$', es_fundador: false });
    cargarTodo();
  }

  async function cambiarEstado(id, estado) {
    await llamarApi(`/api/admin/negocios/${id}`, { method: 'PATCH', body: JSON.stringify({ estado }) });
    cargarTodo();
  }

  async function borrarNegocio(id) {
    if (!confirm('¿Seguro que quieres eliminar este negocio? Esta acción no se puede deshacer.')) return;
    await llamarApi(`/api/admin/negocios/${id}`, { method: 'DELETE' });
    cargarTodo();
  }

  async function borrarComentario(id) {
    await llamarApi('/api/admin/comentarios', { method: 'DELETE', body: JSON.stringify({ id }) });
    cargarTodo();
  }

  if (loading || profile?.rol !== 'admin') return null;

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-outline-variant/20 p-6 hidden md:flex flex-col gap-1">
        <h1 className="font-headline-md text-headline-md text-primary mb-1">Directorio Barrio</h1>
        <p className="text-label-sm text-on-surface-variant mb-6">Panel de Administrador</p>
        {[
          ['negocios', 'Negocios'],
          ['moderacion', 'Moderación'],
          ['usuarios', 'Usuarios'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`text-left px-4 py-2 rounded-lg font-label-md ${tab === id ? 'bg-secondary-container text-secondary' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
          >
            {label}
          </button>
        ))}
        <a href="/" className="mt-auto text-label-sm text-on-surface-variant hover:text-primary pt-6">← Volver al sitio</a>
      </aside>

      <main className="flex-1 p-6 md:p-10 flex flex-col gap-8">
        {tab === 'negocios' && (
          <>
            <h2 className="font-headline-md text-headline-md">Gestión de Negocios</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
              {/* Alta rápida */}
              <form onSubmit={altaRapida} className="bg-secondary text-white rounded-xl p-6 flex flex-col gap-3 h-fit">
                <h3 className="font-headline-md text-headline-md">⚡ Alta Rápida</h3>
                <input
                  placeholder="Nombre del negocio"
                  value={nuevo.nombre}
                  onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
                  required
                  className="p-2 rounded-lg text-on-surface"
                />
                <select
                  value={nuevo.categoria}
                  onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })}
                  className="p-2 rounded-lg text-on-surface"
                >
                  {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  placeholder="WhatsApp"
                  value={nuevo.whatsapp}
                  onChange={(e) => setNuevo({ ...nuevo, whatsapp: e.target.value })}
                  required
                  className="p-2 rounded-lg text-on-surface"
                />
                <input
                  placeholder="Vereda / Sector"
                  value={nuevo.vereda}
                  onChange={(e) => setNuevo({ ...nuevo, vereda: e.target.value })}
                  className="p-2 rounded-lg text-on-surface"
                />
                <textarea
                  placeholder="Descripción"
                  value={nuevo.descripcion}
                  onChange={(e) => setNuevo({ ...nuevo, descripcion: e.target.value })}
                  className="p-2 rounded-lg text-on-surface"
                  rows={2}
                />
                <label className="flex items-center gap-2 text-label-sm">
                  <input
                    type="checkbox"
                    checked={nuevo.es_fundador}
                    onChange={(e) => setNuevo({ ...nuevo, es_fundador: e.target.checked })}
                  />
                  Es Fundador (gratuito)
                </label>
                <button type="submit" className="bg-primary text-on-primary py-2 rounded-full font-bold mt-2">
                  Registrar Negocio
                </button>
              </form>

              {/* Lista */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-outline-variant/20 overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-label-sm text-on-surface-variant border-b border-outline-variant/20">
                      <th className="p-4">Negocio</th>
                      <th className="p-4">Estado</th>
                      <th className="p-4">Categoría</th>
                      <th className="p-4"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {negocios.map((n) => (
                      <tr key={n.id} className="border-b border-outline-variant/10">
                        <td className="p-4 font-label-md text-label-md">{n.nombre}</td>
                        <td className="p-4">
                          <select
                            value={n.estado}
                            onChange={(e) => cambiarEstado(n.id, e.target.value)}
                            className="text-label-sm border border-outline-variant rounded-full px-2 py-1"
                          >
                            <option value="pendiente_pago">Pendiente</option>
                            <option value="activo">Activo</option>
                            <option value="fundador">Fundador</option>
                            <option value="vencido">Vencido</option>
                            <option value="suspendido">Suspendido</option>
                          </select>
                        </td>
                        <td className="p-4 text-label-sm text-on-surface-variant">{n.categoria}</td>
                        <td className="p-4">
                          <button onClick={() => borrarNegocio(n.id)} className="text-error text-label-sm font-bold">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {negocios.length === 0 && <p className="p-6 text-on-surface-variant italic">Aún no hay negocios registrados.</p>}
              </div>
            </div>
          </>
        )}

        {tab === 'moderacion' && (
          <>
            <h2 className="font-headline-md text-headline-md">Moderación de Reseñas</h2>
            <div className="flex flex-col gap-3">
              {comentarios.map((c) => (
                <div key={c.id} className="bg-white rounded-xl border border-outline-variant/20 p-4 flex justify-between items-start">
                  <div>
                    <p className="font-label-md text-label-md">{c.profiles?.nombre || 'Vecino'} en {c.negocios?.nombre}</p>
                    <div className="flex items-center gap-1 text-primary my-1">
                      {Array.from({ length: c.calificacion }).map((_, i) => (
                        <span key={i} className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      ))}
                    </div>
                    <p className="text-on-surface-variant text-body-md">{c.texto}</p>
                  </div>
                  <button onClick={() => borrarComentario(c.id)} className="text-error text-label-sm font-bold whitespace-nowrap ml-4">Eliminar</button>
                </div>
              ))}
              {comentarios.length === 0 && <p className="text-on-surface-variant italic">No hay reseñas pendientes de revisión.</p>}
            </div>
          </>
        )}

        {tab === 'usuarios' && (
          <>
            <h2 className="font-headline-md text-headline-md">Usuarios Registrados</h2>
            <div className="bg-white rounded-xl border border-outline-variant/20 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-label-sm text-on-surface-variant border-b border-outline-variant/20">
                    <th className="p-4">Nombre</th>
                    <th className="p-4">Correo</th>
                    <th className="p-4">Rol</th>
                    <th className="p-4">Registro</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u.id} className="border-b border-outline-variant/10">
                      <td className="p-4 font-label-md text-label-md">{u.nombre || '—'}</td>
                      <td className="p-4 text-label-sm text-on-surface-variant">{u.email}</td>
                      <td className="p-4">
                        <span className="text-[10px] bg-secondary-container text-secondary px-2 py-0.5 rounded-full font-bold uppercase">{u.rol}</span>
                      </td>
                      <td className="p-4 text-label-sm text-on-surface-variant">{new Date(u.created_at).toLocaleDateString('es-CO')}</td>
                      <td className="p-4">
                        {u.whatsapp && (
                          <a href={`https://wa.me/57${u.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-primary text-label-sm font-bold">
                            Contactar
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
