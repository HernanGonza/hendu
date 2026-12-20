import { Toaster as Sonner, toast } from 'sonner';

/**
 * Notificaciones (sonner) estilizadas al sistema: papel con filete, esquina recta, canto de papel,
 * barra de 3px por tipo (más ícono y texto: nunca solo color). Montar una sola vez, en `main`.
 */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      visibleToasts={3}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-[min(360px,calc(100vw-2rem))] items-start gap-3 border border-tinta border-l-[3px] bg-papel p-3 text-[13px] text-tinta shadow-canto',
          title: 'font-medium leading-snug',
          description: 'mt-0.5 text-xs text-tinta-suave',
          icon: 'mt-0.5 shrink-0',
          actionButton:
            'ml-auto h-7 shrink-0 border border-tinta px-2 text-xs font-medium hover:bg-papel-3',
          cancelButton: 'ml-auto h-7 shrink-0 px-2 text-xs text-tinta-suave hover:bg-papel-3',
          closeButton: 'bg-papel border border-tinta',
          success: 'border-l-ok',
          error: 'border-l-peligro',
          warning: 'border-l-aviso',
          info: 'border-l-info',
        },
      }}
    />
  );
}

/** Lanzador de notificaciones: `avisar.success('Aviso en camino')`, `avisar.error(…)`. */
export const avisar = toast;
