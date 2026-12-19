import { construirTema, type Tema } from '@plataforma/shared';

export type MarcaOrganizacion = {
  nombre: string;
  slug: string;
  nombreProducto: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  colorPrincipal: string;
  colorAcento: string;
  etiquetasUi: Record<string, string>;
  zonaHoraria: string;
};

export function aplicarTema(tema: Tema, destino: HTMLElement = document.documentElement) {
  for (const [clave, valor] of Object.entries(tema)) destino.style.setProperty(clave, valor);
}

export function aplicarMarca(marca: MarcaOrganizacion) {
  aplicarTema(
    construirTema({ colorPrincipal: marca.colorPrincipal, colorAcento: marca.colorAcento }),
  );
  document.title = marca.nombreProducto;
  const icono = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (icono) icono.href = marca.faviconUrl ?? marca.logoUrl ?? 'data:,';
}
