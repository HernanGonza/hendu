import * as Tabs from '@radix-ui/react-tabs';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/clases';

/** Pestañas (Radix Tabs). Activa = barra de 3px bajo el rótulo y texto en tinta de marca. */
export const Pestanas = Tabs.Root;

export function ListaPestanas({ className, ...p }: ComponentProps<typeof Tabs.List>) {
  return <Tabs.List className={cn('flex gap-1 border-b border-linea', className)} {...p} />;
}

export function Pestana({ className, ...p }: ComponentProps<typeof Tabs.Trigger>) {
  return (
    <Tabs.Trigger
      className={cn(
        '-mb-px relative inline-flex h-10 items-center px-3 text-sm font-medium text-tinta-suave hover:text-tinta',
        "data-[state=active]:text-principal-texto data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:bottom-0 data-[state=active]:after:h-[3px] data-[state=active]:after:bg-principal data-[state=active]:after:content-['']",
        className,
      )}
      {...p}
    />
  );
}

export function PanelPestana({ className, ...p }: ComponentProps<typeof Tabs.Content>) {
  return <Tabs.Content className={cn('pt-4', className)} {...p} />;
}
