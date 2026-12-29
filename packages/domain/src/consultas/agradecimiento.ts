// Un mensaje corto de agradecimiento o conformidad cierra la charla: no queda esperando respuesta.
// Si trae una pregunta o es largo, se trata como un mensaje normal.
const CORTESIA =
  /^(muchas\s+|mil\s+)?gracias|^(ok|okey|oka|listo|dale|perfecto|genial|buenisimo|excelente|de acuerdo|entendido)\b|^(👍|🙏|🙌|👌)+$/i;

export function esCierreDeCortesia(texto: string): boolean {
  const limpio = texto
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (limpio === '' || limpio.length > 60 || /[?¿]/.test(limpio)) return false;
  return CORTESIA.test(limpio);
}
