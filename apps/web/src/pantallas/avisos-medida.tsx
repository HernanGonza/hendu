/** Regla de medida: marcas cada `paso`, tramo lleno en tinta hasta `valor`. Sirve para caracteres y cupo. */
export function ReglaMedida({
  valor,
  max,
  paso,
  etiqueta,
  alerta = false,
}: {
  valor: number;
  max: number;
  paso: number;
  etiqueta: string;
  alerta?: boolean;
}) {
  const marcas = Math.floor(max / paso);
  const fr = Math.min(1, Math.max(0, valor / Math.max(1, max)));
  return (
    // biome-ignore lint/a11y/useSemanticElements: <meter> no admite marcas de regla; se usa un svg con role meter
    <svg
      role="meter"
      aria-label={etiqueta}
      aria-valuenow={valor}
      aria-valuemin={0}
      aria-valuemax={max}
      width="100%"
      height="22"
      className="block"
    >
      <rect
        x="0"
        y="9"
        width={`${fr * 100}%`}
        height="5"
        fill={alerta ? 'var(--color-peligro)' : 'var(--tinta)'}
      />
      <line x1="0" x2="100%" y1="14.5" y2="14.5" stroke="var(--tinta)" strokeWidth="1" />
      {Array.from({ length: marcas + 1 }, (_, i) => (
        <line
          // biome-ignore lint/suspicious/noArrayIndexKey: marcas fijas
          key={i}
          x1={`${((i * paso) / max) * 100}%`}
          x2={`${((i * paso) / max) * 100}%`}
          y1={i % 2 === 0 ? 10 : 12}
          y2="19"
          stroke="var(--tinta)"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

/** Marcas de registro de imprenta (cruz con círculo) en las cuatro esquinas de un marco relativo. */
export function MarcasDeRegistro() {
  const pos = ['left-1 top-1', 'right-1 top-1', 'left-1 bottom-1', 'right-1 bottom-1'];
  return (
    <>
      {pos.map((p) => (
        <svg
          key={p}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          aria-hidden="true"
          className={`pointer-events-none absolute text-tinta ${p}`}
        >
          <circle cx="7" cy="7" r="3.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M7 0V14M0 7H14" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
  );
}
