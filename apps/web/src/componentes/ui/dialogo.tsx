import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/clases';
import { t } from '../../textos/es-ar';

type Props = {
  abierto: boolean;
  alCambiar: (abierto: boolean) => void;
  titulo: string;
  descripcion?: string;
  children: ReactNode;
};

function Cabecera({ titulo, descripcion }: { titulo: string; descripcion?: string }) {
  return (
    <div className="doble-regla mb-6 flex items-start justify-between gap-4 pb-3">
      <div className="min-w-0">
        <Dialog.Title className="font-display text-[22px] leading-tight text-tinta">
          {titulo}
        </Dialog.Title>
        <Dialog.Description
          className={descripcion ? 'mt-1 text-[13px] text-tinta-suave' : 'sr-only'}
        >
          {descripcion ?? titulo}
        </Dialog.Description>
      </div>
      <Dialog.Close
        aria-label={t.comun.cerrar}
        className="grid size-8 shrink-0 place-items-center rounded-control text-tinta hover:bg-papel-3"
      >
        <X className="size-5" strokeWidth={1.5} aria-hidden />
      </Dialog.Close>
    </div>
  );
}

/** Diálogo centrado: papel con filete, sin radio, entra con 8px + fade (200ms). */
export function Dialogo({ abierto, alCambiar, titulo, descripcion, children }: Props) {
  return (
    <Dialog.Root open={abierto} onOpenChange={alCambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="velo fixed inset-0 z-40 bg-tinta/45" />
        <Dialog.Content
          className={cn(
            'dialogo fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(32rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto',
            'border border-tinta bg-papel p-6 text-tinta shadow-canto',
          )}
        >
          <Cabecera titulo={titulo} descripcion={descripcion} />
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Hoja lateral (Sheet): entra desde la derecha. Mismas props que `Dialogo` + `ancho` opcional. */
export function Hoja({
  abierto,
  alCambiar,
  titulo,
  descripcion,
  children,
  ancho = '28rem',
}: Props & { ancho?: string }) {
  return (
    <Dialog.Root open={abierto} onOpenChange={alCambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="velo fixed inset-0 z-40 bg-tinta/45" />
        <Dialog.Content
          style={{ width: `min(${ancho}, 100vw)` }}
          className="hoja fixed inset-y-0 right-0 z-50 overflow-auto border-l border-tinta bg-papel p-6 text-tinta shadow-canto"
        >
          <Cabecera titulo={titulo} descripcion={descripcion} />
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
