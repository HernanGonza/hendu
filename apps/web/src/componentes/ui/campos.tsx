import type { ComponentProps } from 'react';
import { cn } from '../../lib/clases';

const base =
  'w-full rounded-control border border-gris-300 bg-white px-3 text-sm text-gris-900 placeholder:text-gris-500 disabled:bg-gris-100';

export const Entrada = ({ className, ...p }: ComponentProps<'input'>) => (
  <input className={cn(base, 'h-10', className)} {...p} />
);
export const AreaDeTexto = ({ className, ...p }: ComponentProps<'textarea'>) => (
  <textarea className={cn(base, 'py-2', className)} {...p} />
);
export const Selector = ({ className, ...p }: ComponentProps<'select'>) => (
  <select className={cn(base, 'h-10', className)} {...p} />
);

export function Campo({
  etiqueta,
  children,
  ayuda,
}: {
  etiqueta: string;
  children: React.ReactNode;
  ayuda?: string;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: el control llega como hijo
    <label className="flex flex-col gap-1.5 text-sm font-medium text-gris-800">
      {etiqueta}
      {children}
      {ayuda ? <span className="text-xs font-normal text-gris-600">{ayuda}</span> : null}
    </label>
  );
}
