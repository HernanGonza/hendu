import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// Estilos que la dirección visual ("Cuaderno de guardia") prohíbe. Se arman por partes para que
// este archivo no se detecte a sí mismo.
const RAIZ = join(import.meta.dirname, '..');
const CARPETAS = ['apps/web/src', 'apps/public/src'];
const EXTENSIONES = /\.(tsx?|css|html)$/;

const PROHIBIDOS: Array<[string, RegExp]> = [
  ['rounded-xl/2xl/3xl', /(?<![\w-])rounded-(?:[trbl]{1,2}-)?(?:xl|2xl|3xl)(?![\w-])/],
  ['shadow-lg/xl/2xl', /(?<![\w-])shadow-(?:lg|xl|2xl)(?![\w-])/],
  ['bg-gradient', /bg-gradient/],
  ['backdrop-blur', /backdrop-blur/],
  ['degradé from-/via-/to-', /(?<![\w-])(?:from|via|to)-(?:\[|[a-z]+-\d{2,3}|[a-z]+\/|\d+%)/],
  ['fuente ' + 'In' + 'ter', /\bIn(?:ter)\b(?!\w)(?=[\s"',;:]|$)/],
];

function listar(carpeta: string): string[] {
  return readdirSync(carpeta).flatMap((nombre) => {
    if (nombre === 'node_modules' || nombre === 'dist') return [];
    const ruta = join(carpeta, nombre);
    return statSync(ruta).isDirectory() ? listar(ruta) : [ruta];
  });
}

describe('estilo prohibido', () => {
  it('ninguna pantalla usa recursos visuales vetados', () => {
    const hallazgos: string[] = [];
    for (const carpeta of CARPETAS) {
      for (const ruta of listar(join(RAIZ, carpeta)).filter((r) => EXTENSIONES.test(r))) {
        const lineas = readFileSync(ruta, 'utf8').split('\n');
        lineas.forEach((linea, i) => {
          for (const [nombre, patron] of PROHIBIDOS) {
            if (patron.test(linea)) hallazgos.push(`${relative(RAIZ, ruta)}:${i + 1} ${nombre}`);
          }
        });
      }
    }
    expect(hallazgos).toEqual([]);
  });
});
