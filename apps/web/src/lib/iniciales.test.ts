import { describe, expect, it } from 'vitest';
import { inicialesDe } from './iniciales';

describe('inicialesDe', () => {
  it('toma las dos primeras palabras con peso', () => {
    expect(inicialesDe('Sindicato de Trabajadores del Comercio del Litoral')).toBe('ST');
    expect(inicialesDe('Mutual del Sur')).toBe('MS');
  });
  it('con una sola palabra devuelve su inicial', () => {
    expect(inicialesDe('Cooperativa')).toBe('C');
    expect(inicialesDe('  ')).toBe('?');
  });
});
