import { t } from '../../textos/es-ar';
import {
  Anuncio,
  Leyenda,
  Patrones,
  rellenoDe,
  TooltipSvg,
  TXT,
  useActivo,
  useAncho,
  useIdSvg,
} from './base';
import { escalaLineal, fmt, ticksBonitos } from './escalas';
import { Marco } from './marco';

export type SerieBarras = { nombre: string; valores: number[] };
const ALTO = 260;
const M = { i: 36, d: 8, s: 14, b: 28 };

/** Barras verticales: simples, agrupadas o apiladas. Cada serie con su trama (nunca solo color). */
export function BarrasVerticales({
  id,
  titulo,
  categorias,
  series,
  modo = 'agrupado',
  unidad = '',
  selector,
  resumen,
}: {
  id: string;
  titulo: string;
  categorias: string[];
  series: SerieBarras[];
  modo?: 'agrupado' | 'apilado';
  unidad?: string;
  selector?: React.ReactNode;
  resumen: string;
}) {
  const [ref, ancho] = useAncho<HTMLDivElement>();
  const uid = useIdSvg();
  const n = categorias.length;
  const { activo, setActivo, propsTeclado } = useActivo(n);
  const totales = categorias.map((_, i) => series.reduce((s, x) => s + (x.valores[i] ?? 0), 0));
  const maxVal =
    modo === 'apilado' ? Math.max(0, ...totales) : Math.max(0, ...series.flatMap((s) => s.valores));
  const ticks = ticksBonitos(maxVal, 4);
  const tope = ticks.at(-1) ?? 1;
  const yEsc = escalaLineal([0, tope], [ALTO - M.b, M.s]);
  const plotW = Math.max(10, ancho - M.i - M.d);
  const banda = plotW / Math.max(1, n);
  const grosor = Math.min(28, Math.max(3, (banda - 4) / (modo === 'agrupado' ? series.length : 1)));
  const cadaK = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 54))));
  const etiquetarValores = n * (modo === 'agrupado' ? series.length : 1) <= 14 && banda > 28;
  const total = totales.reduce((s, v) => s + v, 0);

  return (
    <Marco
      id={id}
      titulo={titulo}
      selector={selector}
      resumen={resumen}
      vacio={total === 0}
      leyenda={
        series.length > 1 ? (
          <Leyenda tipo="barra" items={series.map((s, i) => ({ nombre: s.nombre, indice: i }))} />
        ) : null
      }
      tabla={{
        titulo,
        columnas: [t.indicadores.colPeriodo, ...series.map((s) => s.nombre)],
        filas: categorias.map((c, i) => [c, ...series.map((s) => s.valores[i] ?? 0)]),
      }}
    >
      <div ref={ref}>
        {ancho > 0 ? (
          <svg
            data-grafico
            width={ancho}
            height={ALTO}
            role="img"
            aria-label={resumen}
            className="block"
            {...propsTeclado}
          >
            <Patrones id={uid} />
            {ticks.map((v) => (
              <g key={v}>
                <line
                  x1={M.i}
                  x2={ancho - M.d}
                  y1={yEsc(v)}
                  y2={yEsc(v)}
                  stroke="var(--linea)"
                  strokeWidth="1"
                />
                <text x={M.i - 6} y={yEsc(v) + 4} textAnchor="end" style={TXT}>
                  {fmt(v)}
                </text>
              </g>
            ))}
            <line
              x1={M.i}
              x2={ancho - M.d}
              y1={yEsc(0)}
              y2={yEsc(0)}
              stroke="var(--tinta)"
              strokeWidth="1"
            />
            {categorias.map((c, i) => {
              const x0 = M.i + i * banda + banda / 2;
              let acum = 0;
              return (
                <g
                  key={c}
                  onPointerEnter={() => setActivo(i)}
                  onPointerLeave={() => setActivo(null)}
                  onPointerDown={() => setActivo(i)}
                >
                  <rect
                    x={x0 - banda / 2}
                    y={M.s}
                    width={banda}
                    height={ALTO - M.s - M.b}
                    fill={activo === i ? 'var(--papel-2)' : 'transparent'}
                  />
                  {series.map((s, k) => {
                    const v = s.valores[i] ?? 0;
                    const h = yEsc(0) - yEsc(v);
                    const x =
                      modo === 'agrupado'
                        ? x0 - (series.length * grosor) / 2 + k * grosor
                        : x0 - grosor / 2;
                    const y = modo === 'agrupado' ? yEsc(v) : yEsc(acum + v);
                    acum += v;
                    if (v <= 0) return null;
                    return (
                      <g key={s.nombre}>
                        <rect
                          x={x}
                          y={y}
                          width={Math.max(1, grosor - (modo === 'agrupado' ? 1.5 : 0))}
                          height={Math.max(1, h - (modo === 'apilado' ? 1.5 : 0))}
                          fill={rellenoDe(uid, k)}
                          stroke="var(--tinta)"
                          strokeWidth="1"
                          style={{
                            transformBox: 'fill-box',
                            transformOrigin: 'bottom',
                            animation: 'crecer 220ms cubic-bezier(0.2, 0, 0, 1) both',
                          }}
                        />
                        {etiquetarValores && modo === 'agrupado' ? (
                          <text x={x + grosor / 2} y={y - 4} textAnchor="middle" style={TXT}>
                            {fmt(v)}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                  {i % cadaK === 0 ? (
                    <text x={x0} y={ALTO - 10} textAnchor="middle" style={TXT}>
                      {c}
                    </text>
                  ) : null}
                </g>
              );
            })}
            {activo !== null && categorias[activo] !== undefined ? (
              <TooltipSvg
                x={M.i + activo * banda + banda / 2}
                y={M.s + 20}
                ancho={ancho}
                alto={ALTO}
                lineas={[
                  categorias[activo] as string,
                  ...series.map((s) => `${s.nombre}: ${fmt(s.valores[activo] ?? 0)}${unidad}`),
                ]}
              />
            ) : null}
          </svg>
        ) : null}
        <Anuncio
          texto={
            activo !== null
              ? `${categorias[activo]}: ${series.map((s) => `${s.nombre} ${s.valores[activo] ?? 0}`).join(', ')}`
              : ''
          }
        />
      </div>
    </Marco>
  );
}
