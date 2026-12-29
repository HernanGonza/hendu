const PARTICULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'para']);

/** Iniciales de una organización: las dos primeras palabras con peso ("Sindicato de Trabajadores…" → "ST"). */
export function inicialesDe(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter((p) => p !== '' && !PARTICULAS.has(p.toLowerCase()));
  const letras = palabras.slice(0, 2).map((p) => p.charAt(0));
  return (letras.join('') || nombre.trim().charAt(0) || '?').toUpperCase();
}
