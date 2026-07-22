import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Gracias() {
  const router = useRouter();
  const { negocio } = router.query;

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md">
        <span className="material-symbols-outlined text-tertiary text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>
          check_circle
        </span>
        <h1 className="font-headline-md text-headline-md text-primary mt-4">¡Listo, tu negocio está publicado!</h1>
        <p className="text-on-surface-variant mt-2">
          Tu pago se confirmó y tu negocio ya aparece en el directorio. Puedes editarlo en cualquier momento desde tu panel.
        </p>
        <div className="flex flex-col gap-3 mt-6">
          {negocio && (
            <Link href={`/negocio/${negocio}`} className="bg-primary text-on-primary py-3 rounded-full font-bold">
              Ver mi negocio
            </Link>
          )}
          <Link href="/panel" className="text-primary font-bold">
            Ir a mi panel
          </Link>
        </div>
      </div>
    </div>
  );
}
