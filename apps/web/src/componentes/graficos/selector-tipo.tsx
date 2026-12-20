import { t } from '../../textos/es-ar';

/** Selector segmentado del tipo de gráfico (botones con aria-pressed; el activo va invertido). */
export function SelectorTipo<T extends string>({
  valor,
  opciones,
  alCambiar,
}: {
  valor: T;
  opciones: readonly T[];
  alCambiar: (v: T) => void;
}) {
  return (
    <fieldset className="m-0 inline-flex min-w-0 border border-tinta p-0">
      <legend className="sr-only">{t.indicadores.tipoGrafico}</legend>
      {opciones.map((o, i) => (
        <button
          key={o}
          type="button"
          aria-pressed={valor === o}
          onClick={() => alCambiar(o)}
          className={`min-h-8 px-2.5 text-[12px] pointer-coarse:min-h-11 ${i > 0 ? 'border-l border-tinta' : ''} ${valor === o ? 'bg-tinta text-papel' : 'bg-papel text-tinta hover:bg-papel-3'}`}
        >
          {(t.indicadores.tipos as Record<string, string>)[o] ?? o}
        </button>
      ))}
    </fieldset>
  );
}
