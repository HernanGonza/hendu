import * as Conmutador from '@radix-ui/react-switch';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../../lib/clases';

// Filete completo en tinta suave; el inferior más firme, como un renglón de formulario en papel.
const base =
  'w-full rounded-control border border-linea border-b-tinta-suave bg-papel px-3 text-sm text-tinta placeholder:text-tinta-suave transition-colors hover:border-b-tinta focus-visible:border-b-principal-texto disabled:bg-papel-2 disabled:text-tinta-suave aria-[invalid=true]:border-peligro';

export const Entrada = ({ className, ...p }: ComponentProps<'input'>) => (
  <input className={cn(base, 'h-10', className)} {...p} />
);
export const AreaDeTexto = ({ className, ...p }: ComponentProps<'textarea'>) => (
  <textarea className={cn(base, 'py-2 leading-relaxed', className)} {...p} />
);
export const Selector = ({ className, ...p }: ComponentProps<'select'>) => (
  <select className={cn(base, 'selector h-10', className)} {...p} />
);

/** Casilla cuadrada del sistema. Pasar un `<label>` alrededor o `aria-label`. */
export const Casilla = ({ className, ...p }: Omit<ComponentProps<'input'>, 'type'>) => (
  <input type="checkbox" className={cn('casilla', className)} {...p} />
);

/** Interruptor (Radix Switch) de pista rectangular; el pulgar cambia de lado, no solo de color. */
export function Interruptor({ className, ...p }: ComponentProps<typeof Conmutador.Root>) {
  return (
    <Conmutador.Root
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-control border border-tinta bg-papel transition-colors data-[state=checked]:border-principal data-[state=checked]:bg-principal disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...p}
    >
      <Conmutador.Thumb className="block size-3 translate-x-[3px] rounded-[1px] bg-tinta transition-transform duration-150 data-[state=checked]:translate-x-[19px] data-[state=checked]:bg-sobre-principal" />
    </Conmutador.Root>
  );
}

/** Campo con etiqueta arriba. El control llega como hijo (queda envuelto por el `<label>`). */
export function Campo({
  etiqueta,
  children,
  ayuda,
  error,
  className,
}: {
  etiqueta: string;
  children: ReactNode;
  ayuda?: string;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: el control llega como hijo
    <label className={cn('flex flex-col gap-1.5 text-[13px] font-medium text-tinta', className)}>
      {etiqueta}
      {children}
      {ayuda ? (
        <span id={`${id}-ayuda`} className="text-xs font-normal text-tinta-suave">
          {ayuda}
        </span>
      ) : null}
      {error ? (
        <span role="alert" className="text-xs font-medium text-peligro">
          {error}
        </span>
      ) : null}
    </label>
  );
}
