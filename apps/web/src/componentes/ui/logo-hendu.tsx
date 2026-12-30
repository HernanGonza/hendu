import type { CSSProperties } from 'react';
import { cn } from '../../lib/clases';

/**
 * Símbolo de Hendu: una burbuja de chat con una onda de voz adentro ("hendu" es oír, escuchar).
 * La burbuja usa `currentColor`; las barras son el naranja de marca.
 */
export const NARANJA = '#ff9d00';

const BARRAS: [number, number][] = [
  [24, 12],
  [37, 26],
  [50, 38],
  [63, 22],
  [76, 10],
];

export function SimboloHendu({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label="Hendu"
      className={cn('shrink-0', className)}
      style={style}
      fill="none"
    >
      <path
        d="M7 12 H93 V70 H42 L24 90 V70 H7 Z"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinejoin="miter"
      />
      {BARRAS.map(([x, alto]) => (
        <path
          key={x}
          d={`M${x} ${41 - alto / 2} V${41 + alto / 2}`}
          stroke={NARANJA}
          strokeWidth="7"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** Símbolo + palabra "Hendu" (Geist seminegrita, apretada). `alto` es la altura del símbolo en px. */
export function LogoHendu({ alto = 32, className }: { alto?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center', className)} style={{ gap: alto * 0.3 }}>
      <SimboloHendu style={{ height: alto, width: alto }} />
      <span
        className="font-semibold leading-none"
        style={{ fontSize: alto * 0.78, letterSpacing: '-0.045em' }}
      >
        Hendu
      </span>
    </span>
  );
}
