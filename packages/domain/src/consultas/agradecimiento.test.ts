import { describe, expect, it } from 'vitest';
import { esCierreDeCortesia } from './agradecimiento';

describe('esCierreDeCortesia', () => {
  it.each([
    'Gracias, quedo atento.',
    'Muchas gracias!',
    'ok gracias',
    'Perfecto, gracias',
    'Listo, gracias',
    'dale, gracias 🙏',
    '👍',
  ])('reconoce "%s"', (texto) => expect(esCierreDeCortesia(texto)).toBe(true));

  it.each([
    'Gracias, pero sigo sin recibir la credencial. ¿Cuándo llega?',
    'Hola, quiero consultar por mi cuota',
    '¿Cómo hago el trámite?',
    '',
  ])('no reconoce "%s"', (texto) => expect(esCierreDeCortesia(texto)).toBe(false));
});
