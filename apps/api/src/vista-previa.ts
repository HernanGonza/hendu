/**
 * Vista previa al compartir el link de validación (WhatsApp y similares). Los rastreadores no
 * ejecutan JavaScript, así que las etiquetas se inyectan en el HTML al servirlo. Solo se usa
 * el nombre público de la organización: nunca datos del afiliado.
 */

function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function etiquetasDeValidacion(
  organizacion: string | null,
  logoUrl?: string | null,
): string {
  const titulo = organizacion ? `${organizacion} · Validá tus datos` : 'Validá tus datos';
  const descripcion = organizacion
    ? `${organizacion} te pide validar tus datos. Es un paso rápido y seguro, desde esta página.`
    : 'Validá tus datos desde esta página. Es un paso rápido y seguro.';
  const t = escapar(titulo);
  const d = escapar(descripcion);
  // Solo una dirección https sirve de imagen; los logos embebidos (data:) no.
  const imagen = logoUrl?.startsWith('https://')
    ? `\n    <meta property="og:image" content="${escapar(logoUrl)}" />\n    <meta name="twitter:card" content="summary" />`
    : '\n    <meta name="twitter:card" content="summary" />';
  return [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta name="description" content="${d}" />`,
  ]
    .map((linea) => `    ${linea}`)
    .join('\n')
    .concat(imagen);
}

/** Reemplaza el `<title>` y suma las etiquetas de vista previa antes de `</head>`. */
export function inyectarVistaPrevia(
  html: string,
  organizacion: string | null,
  logoUrl?: string | null,
): string {
  const titulo = organizacion ? `${organizacion} · Validá tus datos` : 'Validá tus datos';
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`)
    .replace('</head>', `${etiquetasDeValidacion(organizacion, logoUrl)}\n  </head>`);
}
