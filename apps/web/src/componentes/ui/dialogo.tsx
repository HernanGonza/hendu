import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { t } from '../../textos/es-ar';

export function Dialogo({
  abierto,
  alCambiar,
  titulo,
  descripcion,
  children,
}: {
  abierto: boolean;
  alCambiar: (abierto: boolean) => void;
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={abierto} onOpenChange={alCambiar}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-gris-900/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(32rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl bg-white p-6 shadow-xl">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">{titulo}</Dialog.Title>
              <Dialog.Description
                className={descripcion ? 'mt-1 text-sm text-gris-600' : 'sr-only'}
              >
                {descripcion ?? titulo}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t.comun.cerrar}
              className="rounded p-1 text-gris-600 hover:bg-gris-200"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
