import { t } from '../../textos/es-ar';
import {
  Anuncio,
  Patrones,
  rellenoDe,
  TooltipSvg,
  TXT,
  TXT_TINTA,
  useActivo,
  useAncho,
  useIdSvg,
} from './base';
import { fmt } from './escalas';
import { Marco } from './marco';
import { type FilaBarra, porcentaje, resumenBarras } from './resumen';

const FILA = 36;

/** Barras horizontales finas: etiqueta y cifra directas sobre cada barra. Una sola serie en tinta. */
export function BarrasHorizontales({
  id,
  titulo,
  filas,
  selector,
  destacar,
}: {
  id: string;
  titulo: string;
  filas: FilaBarra[];
  selector?: React.ReactNode;
  /** Clave de la fila que lleva la tinta de marca (una por gráfico). */
  destacar?: string;
}) {
  const [ref, ancho] = useAncho<HTMLDivElement>();
  const uid = useIdSvg();
  const total = filas.reduce((s, f) => s + f.cantidad, 0);
  const max = Math.max(1, ...filas.map((f) => f.cantidad));
  const { activo, setActivo, propsTeclado } = useActivo(filas.length);
  const alto = filas.length * FILA + 4;
  const maxChars = Math.max(8, Math.floor((ancho - 90) / 6.8));
  const corto = (s: string) => (s.length > maxChars ? `${s.slice(0, maxChars - 1)}…` : s);
  const af = activo === null ? null : filas[activo];

  return (
    <Marco
      id={id}
      titulo={titulo}
      selector={selector}
      resumen={resumenBarras(titulo, filas)}
      vacio={total === 0}
      tabla={{
        titulo,
        columnas: [
          t.indicadores.colCategoria,
          t.indicadores.colCantidad,
          t.indicadores.colPorcentaje,
        ],
        filas: filas.map((f) => [f.clave, f.cantidad, `${porcentaje(f.cantidad, total)} %`]),
      }}
    >
      <div ref={ref}>
        {ancho > 0 ? (
          <svg
            data-grafico
            width={ancho}
            height={alto}
            role="img"
            aria-label={resumenBarras(titulo, filas)}
            className="block"
            {...propsTeclado}
          >
            <Patrones id={uid} />
            {filas.map((f, i) => {
              const y = i * FILA;
              const w = Math.max(f.cantidad > 0 ? 2 : 0, (f.cantidad / max) * ancho);
              const marca = destacar === f.clave;
              return (
                <g
                  key={f.clave}
                  onPointerEnter={() => setActivo(i)}
                  onPointerLeave={() => setActivo(null)}
                  onPointerDown={() => setActivo(i)}
                >
                  <rect x="0" y={y} width={ancho} height={FILA} fill="transparent" />
                  <text
                    x="0"
                    y={y + 14}
                    style={
                      activo === i
                        ? TXT_TINTA
                        : {
                            ...TXT,
                            fill: 'var(--tinta)',
                            fontFamily: 'var(--font-sans)',
                            fontSize: 13,
                          }
                    }
                  >
                    {corto(f.clave)}
                  </text>
                  <text x={ancho} y={y + 14} textAnchor="end" style={TXT_TINTA}>
                    {fmt(f.cantidad)} · {porcentaje(f.cantidad, total)} %
                  </text>
                  <line x1="0" x2={ancho} y1={y + 28.5} y2={y + 28.5} stroke="var(--linea)" />
                  <rect
                    x="0"
                    y={y + 21}
                    width={w}
                    height="7"
                    fill={marca ? 'var(--color-principal-texto)' : rellenoDe(uid, 0)}
                    stroke={activo === i ? 'var(--tinta)' : 'none'}
                    strokeWidth="1"
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'left',
                      animation: 'dibujar 220ms cubic-bezier(0.2, 0, 0, 1) both',
                    }}
                  />
                </g>
              );
            })}
            {af && activo !== null ? (
              <TooltipSvg
                x={Math.min(ancho - 4, (af.cantidad / max) * ancho)}
                y={activo * FILA + 24}
                ancho={ancho}
                alto={alto}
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
