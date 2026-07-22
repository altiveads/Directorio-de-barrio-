import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import Header from '../components/Header';

const CATEGORIAS = [
  { id: 'Comida', icon: 'restaurant' },
  { id: 'Panadería', icon: 'bakery_dining' },
  { id: 'Ferretería', icon: 'construction' },
  { id: 'Domicilios', icon: 'delivery_dining' },
  { id: 'Artesanías', icon: 'palette' },
  { id: 'Belleza', icon: 'face_3' },
  { id: 'Otros', icon: 'more_horiz' },
];

export default function Home() {
  const { user } = useAuth();
  const [negocios, setNegocios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    async function cargar() {
      setLoading(true);
      let query = supabase
        .from('negocios_con_rating')
        .select('*')
        .in('estado', ['activo', 'fundador'])
        .order('created_at', { ascending: false });

      if (categoriaActiva) query = query.eq('categoria', categoriaActiva);
      if (busqueda) query = query.ilike('nombre', `%${busqueda}%`);

      const { data, error } = await query;
      if (!error) setNegocios(data || []);
      setLoading(false);
    }
    cargar();
  }, [categoriaActiva, busqueda]);

  const destacados = negocios.slice(0, 2);
  const resto = negocios.slice(2);

  return (
    <div className="bg-surface text-on-surface font-body-md min-h-screen overflow-x-hidden">
      <Head>
        <title>Directorio Barrio — Negocios locales de Santa Elena y veredas</title>
        <meta name="description" content="Encuentra comida, panaderías, ferreterías, domicilios y más negocios locales de tu vereda, todo en un solo lugar." />
        <meta property="og:title" content="Directorio Barrio" />
        <meta property="og:description" content="Todo lo que buscas, a la vuelta de la esquina." />
        <meta property="og:type" content="website" />
      </Head>
      <Header />

      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-6 pb-24">
        {/* Buscador */}
        <div className="relative mb-6">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
          <input
            className="w-full bg-surface-container-low border-none rounded-full py-3 pl-10 pr-4 text-label-md focus:ring-2 focus:ring-primary transition-all"
            placeholder="Buscar parches o servicios..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {/* Filtros */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline-md text-headline-md text-on-surface">¿Qué estás buscando hoy?</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            <button
              onClick={() => setCategoriaActiva(null)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap transition-all ${
                !categoriaActiva ? 'bg-primary text-on-primary shadow-md' : 'bg-white text-secondary border border-outline-variant hover:bg-secondary-container'
              }`}
            >
              <span className="font-label-md">Todos</span>
            </button>
            {CATEGORIAS.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoriaActiva(cat.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap transition-all ${
                  categoriaActiva === cat.id ? 'bg-primary text-on-primary shadow-md' : 'bg-white text-secondary border border-outline-variant hover:bg-secondary-container'
                }`}
              >
                <span className="material-symbols-outlined">{cat.icon}</span>
                <span className="font-label-md">{cat.id}</span>
              </button>
            ))}
          </div>
        </section>

        {loading && <p className="text-on-surface-variant">Cargando negocios...</p>}

        {!loading && negocios.length === 0 && (
          <p className="text-on-surface-variant italic">Aún no hay negocios en esta categoría, ¡sé el primero!</p>
        )}

        {/* Destacados */}
        {destacados.length > 0 && (
          <section className="mb-12">
            <h3 className="font-headline-md text-headline-md mb-6">Negocios destacados esta semana</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
              {destacados.map((n) => (
                <Link key={n.id} href={`/negocio/${n.id}`} className="relative group overflow-hidden rounded-xl bg-white shadow-lg border border-outline-variant/30 transition-all hover:shadow-xl block">
                  <div className="absolute top-4 left-4 z-10 flex gap-2">
                    {n.estado === 'activo' && (
                      <span className="bg-tertiary text-on-tertiary px-3 py-1 rounded-full text-label-sm font-bold shadow-sm">Verificado</span>
                    )}
                    {n.estado === 'fundador' && (
                      <span className="bg-secondary text-white px-3 py-1 rounded-full text-label-sm font-bold shadow-sm">Fundador</span>
                    )}
                  </div>
                  <div className="h-64 relative overflow-hidden bg-surface-container-high">
                    {n.foto_portada && (
                      <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" src={n.foto_portada} alt={n.nombre} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <p className="text-label-sm opacity-90">{n.categoria}</p>
                      <h4 className="font-headline-md text-headline-md">{n.nombre}</h4>
                    </div>
                  </div>
                  <div className="p-6 flex justify-between items-end">
                    <div>
                      <div className="flex items-center gap-1 text-primary mb-2">
                        <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="text-on-surface-variant text-label-sm ml-1">{n.rating_promedio} ({n.total_resenas} reseñas)</span>
                      </div>
                      <div className="flex items-center gap-4 text-on-surface-variant text-label-md">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base">location_on</span> {n.vereda}
                        </span>
                        <span className="text-primary font-bold">{n.rango_precio}</span>
                      </div>
                    </div>
                    <span className="bg-primary text-on-primary px-6 py-2 rounded-full font-label-md">Ver más</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Grid principal */}
        {resto.length > 0 && (
          <section>
            <h3 className="font-headline-md text-headline-md mb-8">Explora todos los negocios</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
              {resto.map((n) => (
                <Link key={n.id} href={`/negocio/${n.id}`} className="bg-white rounded-xl shadow-sm border border-outline-variant/20 overflow-hidden hover:shadow-md transition-all group block">
                  <div className="h-48 relative bg-surface-container-high">
                    {n.foto_portada && <img className="w-full h-full object-cover" src={n.foto_portada} alt={n.nombre} />}
                    {n.estado === 'activo' && (
                      <div className="absolute top-2 right-2">
                        <span className="bg-tertiary/90 text-on-tertiary px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">Verificado</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <h5 className="font-label-md text-base leading-tight truncate">{n.nombre}</h5>
                      <span className="text-primary text-xs font-bold">{n.rango_precio}</span>
                    </div>
                    <p className="text-on-surface-variant text-label-sm mb-3">{n.categoria} • {n.vereda}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-primary">
                        <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                        <span className="font-label-sm text-on-surface">{n.rating_promedio}</span>
                      </div>
                      {n.estado === 'fundador' && (
                        <span className="text-[10px] bg-secondary-container text-secondary px-2 py-0.5 rounded-full font-bold">FUNDADOR</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* FAB publicar negocio */}
      <Link
        href={user ? '/publicar' : '/login'}
        className="fixed bottom-8 right-8 bg-tertiary-container text-on-tertiary-container w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 z-40"
      >
        <span className="material-symbols-outlined">add</span>
      </Link>
    </div>
  );
}
