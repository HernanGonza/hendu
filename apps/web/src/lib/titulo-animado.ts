/** Título de la pestaña como cartel que pasa una sola vez y queda fijo. Respeta "reducir movimiento". */
const PASO_MS = 350;
const SEPARADOR = '   ·   ';

let texto = '';
let posicion = 0;
let temporizador: ReturnType<typeof setInterval> | null = null;

function detener() {
  if (temporizador) clearInterval(temporizador);
  temporizador = null;
}

function pintar() {
  const ciclo = texto + SEPARADOR;
  if (posicion >= ciclo.length) {
    detener();
    document.title = texto;
    return;
  }
  document.title = ciclo.slice(posicion) + ciclo.slice(0, posicion);
  posicion += 1;
}

export function fijarTitulo(nuevo: string) {
  if (nuevo === texto) return;
  texto = nuevo;
  posicion = 0;
  detener();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.title = texto;
    return;
  }
  pintar();
  temporizador = setInterval(pintar, PASO_MS);
}
