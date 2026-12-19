// Tokens de tema marca blanca. Los colores de cada organización entran por configuración;
// acá solo se derivan el texto accesible y las variantes (hover, suave).

export type Tema = Record<
  | '--color-principal'
  | '--color-sobre-principal'
  | '--color-principal-hover'
  | '--color-principal-suave'
  | '--color-principal-texto'
  | '--color-acento'
  | '--color-sobre-acento'
  | '--color-acento-suave',
  string
>;

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
export const esHexValido = (valor: string) => HEX.test(valor);

function aRgb(hex: string): [number, number, number] {
  if (!esHexValido(hex)) throw new Error(`Color inválido: ${hex}`);
  const base = hex.slice(1);
  const completo = base.length === 3 ? [...base].map((c) => c + c).join('') : base;
  return [0, 2, 4].map((i) => Number.parseInt(completo.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function aHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`.toUpperCase();
}

function luminancia(hex: string): number {
  const [r, g, b] = aRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function razonDeContraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (claro + 0.05) / (oscuro + 0.05);
}

const BLANCO = '#FFFFFF';
const OSCURO = '#1C1917';
const NEGRO = '#000000';
const AA = 4.5;

// Blanco si cumple AA; si no, texto oscuro; en el borde estrecho donde ninguno llega, negro.
export function colorTextoSobre(fondo: string): string {
  for (const candidato of [BLANCO, OSCURO, NEGRO]) {
    if (razonDeContraste(candidato, fondo) >= AA) return candidato;
  }
  return NEGRO;
}

function mezclar(hex: string, con: string, cantidad: number): string {
  const a = aRgb(hex);
  const b = aRgb(con);
  return aHex(
    [0, 1, 2].map((i) => (a[i] ?? 0) * (1 - cantidad) + (b[i] ?? 0) * cantidad) as [
      number,
      number,
      number,
    ],
  );
}

// El color principal usado como texto o enlace sobre fondo blanco: se oscurece hasta cumplir AA.
function textoDeMarcaSobreBlanco(hex: string): string {
  let color = aHex(aRgb(hex));
  for (let i = 0; i < 20 && razonDeContraste(color, BLANCO) < AA; i++)
    color = mezclar(color, NEGRO, 0.12);
  return color;
}

export function construirTema(datos: { colorPrincipal: string; colorAcento: string }): Tema {
  const principal = aHex(aRgb(datos.colorPrincipal));
  const acento = aHex(aRgb(datos.colorAcento));
  return {
    '--color-principal': principal,
    '--color-sobre-principal': colorTextoSobre(principal),
    '--color-principal-hover': mezclar(principal, NEGRO, 0.15),
    '--color-principal-suave': mezclar(principal, BLANCO, 0.88),
    '--color-principal-texto': textoDeMarcaSobreBlanco(principal),
    '--color-acento': acento,
    '--color-sobre-acento': colorTextoSobre(acento),
    '--color-acento-suave': mezclar(acento, BLANCO, 0.88),
  };
}

// Tema por defecto: neutro, grises y un azul sobrio.
export const TEMA_NEUTRO = construirTema({ colorPrincipal: '#334155', colorAcento: '#0369A1' });
