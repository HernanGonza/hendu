import { t } from '../../textos/es-ar';
import {
  Anuncio,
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
import { type FilaBarra, porcentaje, resumenHistograma } from './resumen';

const ALTO = 240;
const M = { i: 36, d: 8, s: 14, b: 40 };

/** Histograma de tramos contiguos (sin separación entre barras salvo un filete de papel). */
export function Histograma({
  id,
  titulo,
  tramos,
  selector,
}: {
  id: string;
  titulo: string;
  tramos: FilaBarra[];
  selector?: React.ReactNode;
}) {
  const [ref, ancho] = useAncho<HTMLDivElement>();
  const uid = useIdSvg();
  const total = tramos.reduce((s, f) => s + f.cantidad, 0);
  const { activo, setActivo, propsTeclado } = useActivo(tramos.length);
  const ticks = ticksBonitos(Math.max(0, ...tramos.map((f) => f.cantidad)), 4);
  const ye = escalaLineal([0, ticks.at(-1) ?? 1], [ALTO - M.b, M.s]);
  const banda = Math.max(10, ancho - M.i - M.d) / Math.max(1, tramos.length);
  const resumen = resumenHistograma(titulo, tramos);
  const af = activo === null ? null : tramos[activo];

  return (
    <Marco
      id={id}
      titulo={titulo}
      selector={selector}
      resumen={resumen}
      vacio={total === 0}
      tabla={{
        titulo,
        columnas: [t.indicadores.colTramo, t.indicadores.colCantidad, t.indicadores.colPorcentaje],
        filas: tramos.map((f) => [f.clave, f.cantidad, `${porcentaje(f.cantidad, total)} %`]),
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
                <line x1={M.i} x2={ancho - M.d} y1={ye(v)} y2={ye(v)} stroke="var(--linea)" />
                <text x={M.i - 6} y={ye(v) + 4} textAnchor="end" style={TXT}>
                  {fmt(v)}
                </text>
              </g>
            ))}
            {tramos.map((f, i) => {
              const x = M.i + i * banda;
              return (
                <g
                  key={f.clave}
                  onPointerEnter={() => setActivo(i)}
                  onPointerLeave={() => setActivo(null)}
                  onPointerDown={() => setActivo(i)}
                >
                  <rect x={x} y={M.s} width={banda} height={ye(0) - M.s} fill="transparent" />
                  <rect
                    x={x + 0.5}
                    y={ye(f.cantidad)}
                    width={Math.max(1, banda - 2)}
                    height={Math.max(0, ye(0) - ye(f.cantidad))}
                    fill={rellenoDe(uid, activo === i ? 1 : 2)}
                    stroke="var(--tinta)"
                  />
                  <text x={x + banda / 2} y={ye(f.cantidad) - 4} textAnchor="middle" style={TXT}>
                    {f.cantidad}
                  </text>
                  <text x={x + banda / 2} y={ALTO - 22} textAnchor="middle" style={TXT}>
                    {banda >= 70 || f.clave.length <= banda / 6.5
                      ? f.clave
                      : `${f.clave.slice(0, Math.max(3, Math.floor(banda / 6.5) - 1))}…`}
                  </text>
                </g>
              );
            })}
            <line x1={M.i} x2={ancho - M.d} y1={ye(0)} y2={ye(0)} stroke="var(--tinta)" />
            {af && activo !== null ? (
              <TooltipSvg
                x={M.i + activo * banda + banda / 2}
                y={ye(af.cantidad)}
                ancho={ancho}
                alto={ALTO}
                lineas={[af.clave, `${fmt(af.cantidad)} (${porcentaje(af.cantidad, total)} %)`]}
              />
            ) : null}
          </svg>
        ) : null}
        <Anuncio texto={af ? `${af.clave}: ${af.cantidad}` : ''} />
      </div>
    </Marco>
  );
}
