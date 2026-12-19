import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// Las marcas se arman por partes para que este archivo no las contenga escritas.
const MARCAS = [
  ['ute', 'dyc'],
  ['tac', 'uara'],
].map((partes) => partes.join(''));
const RAIZ = join(import.meta.dirname, '..');
const IGNORADAS = new Set(['node_modules', '.git', 'docs', 'graft', '.claude', 'dist', 'coverage']);

function listarArchivos(carpeta: string): string[] {
  return readdirSync(carpeta).flatMap((nombre) => {
    if (IGNORADAS.has(nombre) || nombre === 'pnpm-lock.yaml') return [];
    const ruta = join(carpeta, nombre);
    return statSync(ruta).isDirectory() ? listarArchivos(ruta) : [ruta];
  });
}

describe('marca blanca', () => {
  it('ningún archivo del producto nombra a una organización ni al proveedor', () => {
    const hallazgos = listarArchivos(RAIZ)
      .filter((ruta) => !ruta.endsWith('.env'))
      .filter((ruta) => {
        const contenido = readFileSync(ruta, 'utf8').toLowerCase();
        return MARCAS.some((marca) => contenido.includes(marca));
      })
      .map((ruta) => relative(RAIZ, ruta));
    expect(hallazgos).toEqual([]);
  });
});
