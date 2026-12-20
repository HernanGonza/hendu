import type { ReactNode } from 'react';
import { cn } from '../../lib/clases';
import { t } from '../../textos/es-ar';
import { Boton } from './boton';
import { Ilustracion, type NombreIlustracion } from './ilustracion';
import { Sello } from './sello';

/** Estado vacío: ilustración de línea + frase + acción opcional. */
export function EstadoVacio({
  ilustracion = 'sobre',
  titulo,
  descripcion,
  accion,
  className,
}: {
  ilustracion?: NombreIlustracion;
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'animar-asentar flex h-full min-h-56 w-full flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      <Ilustracion nombre={ilustracion} className="text-tinta-suave" />
      <p className="font-display text-lg leading-snug text-tinta">{titulo}</p>
      {descripcion ? <p className="max-w-sm text-[13px] text-tinta-suave">{descripcion}</p> : null}
      {accion ? <div className="mt-1">{accion}</div> : null}
    </div>
  );
}

/** Estado de error: sello "No pudimos cargar", causa en lenguaje claro y Reintentar. */
export function EstadoError({
  causa = t.error.descripcion,
  alReintentar,
  titulo = t.error.titulo,
  className,
}: {
  causa?: string;
  alReintentar?: () => void;
  titulo?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex h-full min-h-56 w-full flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      <Ilustracion nombre="sello" className="text-tinta-suave" />
      <Sello tono="peligro">{titulo}</Sello>
      <p className="max-w-sm text-[13px] text-tinta-suave">{causa}</p>
      {alReintentar ? (
        <Boton variante="secundario" tamano="sm" onClick={alReintentar}>
          {t.comun.reintentar}
        </Boton>
      ) : null}
    </div>
  );
}

/**
 * Esqueleto: bloque plano en papel-3 con pulso de opacidad (sin brillo ni degradé).
 * Darle la forma real con `className` (alto, ancho). `lineas` apila varias líneas de texto.
 */
export function Esqueleto({ className, lineas }: { className?: string; lineas?: number }) {
  if (lineas && lineas > 1) {
    return (
      <div className="flex flex-col gap-2" aria-hidden>
        {Array.from({ length: lineas }, (_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: líneas decorativas
            key={i}
            className={cn(
              'animar-pulso h-3.5 bg-papel-3',
              i === lineas - 1 ? 'w-2/3' : 'w-full',
              className,
            )}
          />
        ))}
      </div>
    );
  }
  return <div aria-hidden className={cn('animar-pulso h-4 bg-papel-3', className)} />;
}
