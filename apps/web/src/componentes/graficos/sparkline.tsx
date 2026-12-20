import { Marcador } from './base';

/** Sparkline mínima: línea de 1.5px y marcador en el último valor. Va con su valor en texto al lado. */
export function Sparkline({
  valores,
  etiqueta,
  ancho = 96,
  alto = 28,
}: {
  valores: number[];
  etiqueta: string;
  ancho?: number;
  alto?: number;
}) {
  if (valores.length < 2) return null;
  const max = Math.max(...valores, 1);
  const x = (i: number) => 3 + (i / (valores.length - 1)) * (ancho - 6);
  const y = (v: number) => alto - 4 - (v / max) * (alto - 8);
  return (
    <svg width={ancho} height={alto} role="img" aria-label={etiqueta} className="shrink-0">
      <path
        d={valores.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')}
        fill="none"
        stroke="var(--tinta)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Marcador
        forma="circulo"
        x={x(valores.length - 1)}
        y={y(valores.at(-1) ?? 0)}
        r={3}
        color="var(--color-principal-texto)"
      />
    </svg>
  );
}
