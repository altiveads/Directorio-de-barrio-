import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../lib/useAuth';
import { subirFotos } from '../lib/uploadFotos';

const CATEGORIAS = ['Comida', 'Panadería', 'Ferretería', 'Domicilios', 'Artesanías', 'Belleza', 'Otros'];

export default function Publicar() {
  const router = useRouter();
  const { user, loading: cargandoUser } = useAuth();
  const [paso, setPaso] = useState(1);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    nombre: '',
    categoria: CATEGORIAS[0],
    descripcion: '',
    vereda: '',
    direccion: '',
    whatsapp: '',
    rango_precio: '$',
    horario: '',
  });
  const [archivos, setArchivos] = useState([]);
  const [precios, setPrecios] = useState([{ item: '', descripcion: '', precio: '' }]);

  function actualizarCampo(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function actualizarPrecio(i, campo, valor) {
    setPrecios((prev) => prev.map((p, idx) => (idx === i ? { ...p, [campo]: valor } : p)));
  }

  async function confirmarYPagar() {
    if (!user) {
      router.push('/login');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const urlsFotos = await subirFotos(archivos, user.id);

      const res = await fetch('/api/crear-sesion-pago', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dueño_id: user.id,
          ...form,
          fotos: urlsFotos,
          precios: precios.filter((p) => p.item && p.precio).map((p) => ({ ...p, precio: Number(p.precio) })),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || 'Algo salió mal, intenta de nuevo.');
      }
    } catch (e) {
      setError('Algo salió mal, intenta de nuevo.');
    }
    setEnviando(false);
  }

  if (cargandoUser) return null;

  return (
    <div className="bg-surface min-h-screen">
      <header className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4 max-w-container-max mx-auto">
        <h1 className="font-headline-md text-headline-md text-primary">Directorio Barrio</h1>
        <span className="text-label-md text-on-surface-variant">Paso {paso} de 3</span>
      </header>

      <div className="max-w-2xl mx-auto flex items-center gap-2 px-margin-mobile mb-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`h-2 flex-1 rounded-full ${n <= paso ? 'bg-primary' : 'bg-surface-container-high'}`} />
        ))}
      </div>

      <main className="max-w-2xl mx-auto px-margin-mobile pb-24">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {paso === 1 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-md text-headline-md text-primary">Cuéntanos sobre tu negocio</h2>
              <p className="text-on-surface-variant">Esta información ayudará a tus vecinos a encontrarte fácilmente.</p>

              <div>
                <label className="font-label-md text-label-md">Nombre del negocio</label>
                <input
                  value={form.nombre}
                  onChange={(e) => actualizarCampo('nombre', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Ej. Panadería La Esperanza"
                />
              </div>

              <div>
                <label className="font-label-md text-label-md">Categoría</label>
                <select
                  value={form.categoria}
                  onChange={(e) => actualizarCampo('categoria', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-label-md text-label-md">Vereda / Sector</label>
                <input
                  value={form.vereda}
                  onChange={(e) => actualizarCampo('vereda', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                  placeholder="Ej. Vereda Central"
                />
              </div>

              <div>
                <label className="font-label-md text-label-md">Dirección</label>
                <input
                  value={form.direccion}
                  onChange={(e) => actualizarCampo('direccion', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                  placeholder="Calle 123 #45-67"
                />
              </div>

              <div>
                <label className="font-label-md text-label-md">WhatsApp de contacto</label>
                <input
                  value={form.whatsapp}
                  onChange={(e) => actualizarCampo('whatsapp', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                  placeholder="300 123 4567"
                />
              </div>

              <div>
                <label className="font-label-md text-label-md">Descripción</label>
                <textarea
                  value={form.descripcion}
                  onChange={(e) => actualizarCampo('descripcion', e.target.value)}
                  rows={4}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                  placeholder="Describe qué hace que tu negocio sea especial..."
                />
              </div>

              <button
                onClick={() => setPaso(2)}
                disabled={!form.nombre || !form.whatsapp}
                className="mt-4 bg-primary text-on-primary py-3 rounded-full font-bold disabled:opacity-50"
              >
                Siguiente paso →
              </button>
            </div>
          )}

          {paso === 2 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-md text-headline-md text-primary">Fotos y precios</h2>

              <div>
                <label className="font-label-md text-label-md">Fotos (hasta 6)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setArchivos(Array.from(e.target.files).slice(0, 6))}
                  className="w-full mt-1"
                />
                {archivos.length > 0 && <p className="text-label-sm text-on-surface-variant mt-1">{archivos.length} foto(s) seleccionadas</p>}
              </div>

              <div>
                <label className="font-label-md text-label-md">Rango de precios</label>
                <select
                  value={form.rango_precio}
                  onChange={(e) => actualizarCampo('rango_precio', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                >
                  <option value="$">$ (económico)</option>
                  <option value="$$">$$ (moderado)</option>
                  <option value="$$$">$$$ (alto)</option>
                </select>
              </div>

              <div>
                <label className="font-label-md text-label-md">Horario (opcional)</label>
                <input
                  value={form.horario}
                  onChange={(e) => actualizarCampo('horario', e.target.value)}
                  className="w-full mt-1 p-3 border border-outline-variant rounded-xl"
                  placeholder="Lunes a sábado, 7am - 6pm"
                />
              </div>

              <div>
                <label className="font-label-md text-label-md">Lista de precios (opcional)</label>
                {precios.map((p, i) => (
                  <div key={i} className="flex gap-2 mt-2">
                    <input
                      placeholder="Producto"
                      value={p.item}
                      onChange={(e) => actualizarPrecio(i, 'item', e.target.value)}
                      className="flex-1 p-2 border border-outline-variant rounded-lg text-body-md"
                    />
                    <input
                      placeholder="Precio"
                      type="number"
                      value={p.precio}
                      onChange={(e) => actualizarPrecio(i, 'precio', e.target.value)}
                      className="w-28 p-2 border border-outline-variant rounded-lg text-body-md"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setPrecios([...precios, { item: '', descripcion: '', precio: '' }])}
                  className="text-primary text-label-sm font-bold mt-2"
                >
                  + Agregar otro producto
                </button>
              </div>

              <div className="flex justify-between mt-4">
                <button onClick={() => setPaso(1)} className="text-on-surface-variant font-bold">← Atrás</button>
                <button onClick={() => setPaso(3)} className="bg-primary text-on-primary px-6 py-3 rounded-full font-bold">Siguiente paso →</button>
              </div>
            </div>
          )}

          {paso === 3 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-md text-headline-md text-primary">Confirma y publica</h2>
              <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-1">
                <p><strong>{form.nombre}</strong> — {form.categoria}</p>
                <p className="text-on-surface-variant text-label-sm">{form.vereda}, {form.direccion}</p>
                <p className="text-on-surface-variant text-label-sm">WhatsApp: {form.whatsapp}</p>
                <p className="text-on-surface-variant text-label-sm">{archivos.length} foto(s) • {precios.filter(p => p.item).length} producto(s)</p>
              </div>

              <div className="bg-primary/10 rounded-xl p-4">
                <p className="font-label-md text-label-md text-primary">Suscripción mensual: $15.000 COP</p>
                <p className="text-label-sm text-on-surface-variant">Se renueva cada mes. Puedes cancelar cuando quieras desde tu panel.</p>
              </div>

              {error && <p className="text-error text-label-sm">{error}</p>}

              <div className="flex justify-between mt-4">
                <button onClick={() => setPaso(2)} className="text-on-surface-variant font-bold">← Atrás</button>
                <button
                  onClick={confirmarYPagar}
                  disabled={enviando}
                  className="bg-primary text-on-primary px-6 py-3 rounded-full font-bold disabled:opacity-60"
                >
                  {enviando ? 'Un momento...' : 'Ir a pagar →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
