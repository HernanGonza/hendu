import Swal from 'sweetalert2';

// Único punto de uso de SweetAlert2: avisos, confirmaciones y errores con los colores del tema.
function colores() {
  const estilo = getComputedStyle(document.documentElement);
  return {
    confirmButtonColor: estilo.getPropertyValue('--color-principal').trim() || '#334155',
    cancelButtonColor: estilo.getPropertyValue('--color-gris-600').trim() || '#57534e',
  };
}

export const avisoBreve = (titulo: string, icono: 'success' | 'error' | 'info' = 'success') =>
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: icono,
    title: titulo,
    showConfirmButton: false,
    timer: 2800,
    timerProgressBar: true,
  });

export const mostrarError = (mensaje: string) =>
  Swal.fire({
    icon: 'error',
    title: 'No se pudo completar',
    text: mensaje,
    confirmButtonText: 'Entendido',
    ...colores(),
  });

export async function confirmar(datos: {
  titulo: string;
  texto?: string;
  confirmar: string;
  peligrosa?: boolean;
}): Promise<boolean> {
  const r = await Swal.fire({
    icon: datos.peligrosa ? 'warning' : 'question',
    title: datos.titulo,
    text: datos.texto,
    showCancelButton: true,
    confirmButtonText: datos.confirmar,
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
    focusCancel: datos.peligrosa === true,
    ...colores(),
  });
  return r.isConfirmed;
}
