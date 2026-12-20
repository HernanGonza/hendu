import { avisar } from '../componentes/ui/notificaciones';

// Único punto de uso de avisos y confirmaciones. Los avisos son toasts y la confirmación
// es una ventana de SweetAlert2 con los colores de la organización.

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

const css = (nombre: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();

/** Confirmación con SweetAlert2, con los colores del tema y de la marca de la organización. */
export async function confirmar(datos: DatosConfirmacion): Promise<boolean> {
  const { default: Swal } = await import('sweetalert2');
  const r = await Swal.fire({
    title: datos.titulo,
    text: datos.texto,
    icon: datos.peligrosa ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonText: datos.confirmar,
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
    focusCancel: datos.peligrosa === true,
    background: css('--papel-2'),
    color: css('--tinta'),
    confirmButtonColor: datos.peligrosa ? css('--color-peligro') : css('--color-principal'),
    cancelButtonColor: css('--papel-3'),
    iconColor: datos.peligrosa ? css('--color-peligro') : css('--color-principal'),
    customClass: { popup: 'swal-plataforma', cancelButton: 'swal-cancelar' },
  });
  return r.isConfirmed;
}

/** Las confirmaciones viven fuera de cajones y diálogos: tocarlas no debe cerrarlos. */
export function dejarPasarAlerta(e: { target: EventTarget | null; preventDefault: () => void }) {
  if (e.target instanceof Element && e.target.closest('.swal2-container')) e.preventDefault();
}
