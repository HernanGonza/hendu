import { describe, expect, it } from 'vitest';
import { colorTextoSobre, construirTema, esHexValido, razonDeContraste } from './tema';

describe('contraste WCAG', () => {
  it('negro sobre blanco es 21:1', () => {
    expect(razonDeContraste('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });
  it('un color contra sí mismo es 1:1', () => {
    expect(razonDeContraste('#3D6E05', '#3D6E05')).toBeCloseTo(1, 5);
  });
  it('acepta hex de 3 y 6 dígitos, con o sin mayúsculas', () => {
    expect(razonDeContraste('#fff', '#000')).toBeCloseTo(21, 1);
    expect(esHexValido('#1e3a8a')).toBe(true);
    expect(esHexValido('verde')).toBe(false);
    expect(esHexValido('#12345')).toBe(false);
  });
});

describe('texto sobre el color principal', () => {
  it('fondo oscuro: texto blanco', () => {
    expect(colorTextoSobre('#1E3A8A')).toBe('#FFFFFF');
    expect(colorTextoSobre('#334155')).toBe('#FFFFFF');
  });
  it('fondo claro: texto oscuro', () => {
    const texto = colorTextoSobre('#FFD500');
    expect(texto).not.toBe('#FFFFFF');
    expect(razonDeContraste(texto, '#FFD500')).toBeGreaterThanOrEqual(4.5);
  });
  it('siempre cumple AA (4.5:1), para cualquier color', () => {
    for (let r = 0; r < 256; r += 15) {
      for (let g = 0; g < 256; g += 15) {
        for (let b = 0; b < 256; b += 15) {
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
          expect(razonDeContraste(colorTextoSobre(hex), hex), hex).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});

describe('construirTema', () => {
  const tema = construirTema({ colorPrincipal: '#3D6E05', colorAcento: '#D95B33' });

  it('define los tokens de marca y su texto accesible', () => {
    expect(tema['--color-principal']).toBe('#3D6E05');
    expect(tema['--color-acento']).toBe('#D95B33');
    for (const [clave, base] of [
      ['--color-sobre-principal', '--color-principal'],
      ['--color-sobre-acento', '--color-acento'],
    ] as const) {
      expect(razonDeContraste(tema[clave], tema[base])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('el color principal usado como texto sobre fondo blanco también cumple AA', () => {
    for (const color of ['#FFD500', '#3D6E05', '#7DD3FC', '#1E3A8A']) {
      const t = construirTema({ colorPrincipal: color, colorAcento: color });
      expect(
        razonDeContraste(t['--color-principal-texto'], '#FFFFFF'),
        color,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('todo valor es un hex válido', () => {
    for (const valor of Object.values(tema)) expect(esHexValido(valor), valor).toBe(true);
  });

  it('rechaza colores que no son hex', () => {
    expect(() => construirTema({ colorPrincipal: 'rojo', colorAcento: '#000000' })).toThrow();
  });
});
