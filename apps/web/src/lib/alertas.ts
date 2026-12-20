import { avisar } from '../componentes/ui/notificaciones';

// Único punto de uso de avisos y confirmaciones. Los avisos son toasts (sonner) y la
// confirmación abre el diálogo propio montado una vez en `main` (`<Confirmador />`).

export const avisoBreve = (titulo: string, tipo: 'success' | 'error' | 'info' = 'success') => {
  avisar[tipo](titulo, { duration: 2800 });
};

export const mostrarError = (mensaje: string) => {
  avisar.error('No se pudo completar', { description: mensaje, duration: 6000 });
};

export type DatosConfirmacion = {
  titulo: string;
  texto?: string;
  confirmar: string;
  peligrosa?: boolean;
};

type Pendiente = DatosConfirmacion & { resolver: (acepto: boolean) => void };

let oyente: ((pendiente: Pendiente | null) => void) | null = null;

/** Lo usa el componente `Confirmador` para recibir los pedidos de confirmación. */
export function suscribirConfirmaciones(f: (pendiente: Pendiente | null) => void) {
  oyente = f;
  return () => {
    if (oyente === f) oyente = null;
  };
}

export function confirmar(datos: DatosConfirmacion): Promise<boolean> {
  return new Promise((resolver) => {
    if (!oyente) return resolver(false);
    oyente({ ...datos, resolver });
  });
}
