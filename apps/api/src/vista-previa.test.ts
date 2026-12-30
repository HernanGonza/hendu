import { describe, expect, it } from 'vitest';
import { inyectarVistaPrevia } from './vista-previa';

const HTML = '<html><head><title>Validá tus datos</title></head><body></body></html>';

describe('vista previa de la página de validación', () => {
  it('pone el nombre de la organización en el título y la descripción', () => {
    const salida = inyectarVistaPrevia(HTML, 'Mutual Ejemplo');
    expect(salida).toContain('<title>Mutual Ejemplo · Validá tus datos</title>');
    expect(salida).toContain('property="og:title" content="Mutual Ejemplo · Validá tus datos"');
    expect(salida).toContain('Mutual Ejemplo te pide validar tus datos');
  });

  it('usa un texto genérico si no se conoce la organización', () => {
    const salida = inyectarVistaPrevia(HTML, null);
    expect(salida).toContain('<title>Validá tus datos</title>');
    expect(salida).toContain('Validá tus datos desde esta página');
  });

  it('escapa el nombre para que no rompa el HTML', () => {
    const salida = inyectarVistaPrevia(HTML, '"><script>x</script>');
    expect(salida).not.toContain('<script>');
    expect(salida).toContain('&quot;&gt;&lt;script&gt;');
  });

  it('solo usa el logo como imagen si es una dirección https', () => {
    expect(inyectarVistaPrevia(HTML, 'Org', 'data:image/svg+xml;base64,AAA')).not.toContain(
      'og:image',
    );
    expect(inyectarVistaPrevia(HTML, 'Org', 'https://ejemplo.test/logo.png')).toContain(
      'og:image" content="https://ejemplo.test/logo.png"',
    );
  });
});
