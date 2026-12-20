import type { ReactNode } from 'react';
import { cn } from '../../lib/clases';

/**
 * Encabezado de panel: meta en mono (opcional) + título en Fraunces 22px + acciones a la derecha,
 * cerrado con doble regla que se dibuja al montar.
 */
export function EncabezadoPanel({
  titulo,
  meta,
  descripcion,
  acciones,
  nivel = 1,
  className,
}: {
  titulo: ReactNode;
  /** Línea mono sobre el título (p. ej. un `<Folio>` o un conteo). */
  meta?: ReactNode;
  descripcion?: ReactNode;
  acciones?: ReactNode;
  nivel?: 1 | 2 | 3;
  className?: string;
}) {
  const Titulo = `h${nivel}` as const;
  return (
    <header
      className={cn(
        'doble-regla mb-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pb-3',
        className,
      )}
    >
      <div className="min-w-0">
        {meta ? <div className="folio mb-1">{meta}</div> : null}
        <Titulo className="font-display text-[22px] leading-tight text-tinta">{titulo}</Titulo>
        {descripcion ? <p className="mt-1 text-[13px] text-tinta-suave">{descripcion}</p> : null}
      </div>
      {acciones ? <div className="flex flex-wrap items-center gap-2">{acciones}</div> : null}
    </header>
  );
}
