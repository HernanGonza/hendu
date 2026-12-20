import type { RespuestaReporte } from '@plataforma/shared';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { SlidersHorizontal } from 'lucide-react';
import { type ReactNode, useMemo, useRef, useState } from 'react';
import {
  BarrasHorizontales,
  BarrasVerticales,
  ContextoDeReporte,
  Dispersion,
  Histograma,
  LineaSerie,
  MapaCalor,
  MenuExportar,
  Sparkline,
  Torta,
} from '../componentes/graficos';
import { mediana, resumenSerie, variacion } from '../componentes/graficos/resumen';
import { SelectorTipo } from '../componentes/graficos/selector-tipo';
import { Boton } from '../componentes/ui/boton';
import { Hoja } from '../componentes/ui/dialogo';
import { EncabezadoPanel } from '../componentes/ui/encabezado-panel';
import { Esqueleto, EstadoError } from '../componentes/ui/estados';
import { NumeroGrande } from '../componentes/ui/numero-grande';
import { api } from '../lib/api';
import { type Agrupar, etiquetaPeriodo } from '../lib/reportes/fechas';
import { aSearch, type Filtros, leerFiltros } from '../lib/reportes/filtros';
import { useReporte } from '../lib/reportes/use-reporte';
import { useSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { exportarReporte, filtrosComoTexto, reunirReporte } from './indicadores-exportar';
import { PanelFiltros } from './indicadores-filtros';

const ti = t.indicadores;
const GRILLA = 'grid gap-x-8 gap-y-10 grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))]';
const fmtN = (n: number) => new Intl.NumberFormat('es-AR').format(n);
const horas = (h: number | null) =>
  h === null
    ? ti.sinDato
    : h < 1
      ? `${Math.round(h * 60)} min`
      : `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 }).format(h)} h`;

function Cifra({
  etiqueta,
  valor,
  actual,
  anterior,
  grande = false,
  clave,
  extra,
}: {
  etiqueta: string;
  valor: number | string;
  actual?: number | null;
  anterior?: number | null;
  grande?: boolean;
  clave: string;
  extra?: ReactNode;
}) {
  const v = actual != null && anterior != null ? variacion(actual, anterior) : null;
  return (
    <div className="min-w-0">
      <p className="folio mb-2">{etiqueta}</p>
      <div className="flex items-end gap-4">
        <NumeroGrande
          valor={valor}
          clave={`ind-${clave}`}
          tamano={grande ? 56 : 36}
          formato={fmtN}
        />
        {extra}
      </div>
      {anterior != null ? (
        <p className="folio mt-2 normal-case text-tinta">
          {v ? ti.vsAnterior(v, anterior) : ti.sinComparacion}
        </p>
      ) : null}
    </div>
  );
}

function Seccion({ n, titulo, children }: { n: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="border-t border-tinta pt-3">
      <h2
        id={`sec-${n}`}
        className="mb-5 flex items-baseline gap-3 font-display text-[22px] leading-tight text-tinta"
      >
        <span className="folio">{n}</span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

type TipoSerie = 'linea' | 'area' | 'barras' | 'apiladas';
type TipoCat = 'horizontales' | 'barras' | 'torta' | 'dona';

function Categorias({
  id,
  titulo,
  filas,
  destacar,
}: {
  id: string;
  titulo: string;
  filas: { clave: string; cantidad: number }[];
  destacar?: string;
}) {
  const [tipo, setTipo] = useState<TipoCat>('horizontales');
  const selector = (
    <SelectorTipo
      valor={tipo}
      opciones={['horizontales', 'barras', 'torta', 'dona'] as const}
      alCambiar={setTipo}
    />
  );
  if (tipo === 'torta' || tipo === 'dona')
    return (
      <Torta id={id} titulo={titulo} filas={filas} dona={tipo === 'dona'} selector={selector} />
    );
  if (tipo === 'barras') {
    const total = filas.reduce((s, f) => s + f.cantidad, 0);
    return (
      <BarrasVerticales
        id={id}
        titulo={titulo}
        selector={selector}
        categorias={filas.map((f) => f.clave)}
        series={[{ nombre: ti.colCantidad, valores: filas.map((f) => f.cantidad) }]}
        resumen={`${titulo}: ${total} en total.`}
      />
    );
  }
  return (
    <BarrasHorizontales
      id={id}
      titulo={titulo}
      filas={filas}
      selector={selector}
      destacar={destacar}
    />
  );
}

function Serie({ d, agrupar }: { d: RespuestaReporte; agrupar: Agrupar }) {
  const [tipo, setTipo] = useState<TipoSerie>('linea');
  const periodos = d.serie.map((p) => etiquetaPeriodo(p.periodo, agrupar));
  const creadas = d.serie.map((p) => p.creadas);
  const resueltas = d.serie.map((p) => p.resueltas);
  const series = [
    { nombre: ti.creadas, valores: creadas },
    { nombre: ti.resueltas, valores: resueltas },
  ];
  const resumen = resumenSerie(ti.graficos.serie, periodos, creadas, 'consultas creadas');
  const selector = (
    <SelectorTipo
      valor={tipo}
      opciones={['linea', 'area', 'barras', 'apiladas'] as const}
      alCambiar={setTipo}
    />
  );
  return tipo === 'barras' || tipo === 'apiladas' ? (
    <BarrasVerticales
      id="serie"
      titulo={ti.graficos.serie}
      categorias={periodos}
      series={series}
      modo={tipo === 'apiladas' ? 'apilado' : 'agrupado'}
      selector={selector}
      resumen={resumen}
    />
  ) : (
    <LineaSerie
      id="serie"
      titulo={ti.graficos.serie}
      periodos={periodos}
      series={series}
      area={tipo === 'area'}
      selector={selector}
      resumen={resumen}
    />
  );
}

function Altas({ d, agrupar }: { d: RespuestaReporte; agrupar: Agrupar }) {
  const [tipo, setTipo] = useState<'linea' | 'barras'>('barras');
  const periodos = d.altas.map((p) => etiquetaPeriodo(p.periodo, agrupar));
  const valores = d.altas.map((p) => p.cantidad);
  const resumen = resumenSerie(ti.graficos.altas, periodos, valores, 'altas');
  const selector = (
    <SelectorTipo valor={tipo} opciones={['barras', 'linea'] as const} alCambiar={setTipo} />
  );
  return tipo === 'barras' ? (
    <BarrasVerticales
      id="altas"
      titulo={ti.graficos.altas}
      categorias={periodos}
      series={[{ nombre: ti.graficos.altas, valores }]}
      selector={selector}
      resumen={resumen}
    />
  ) : (
    <LineaSerie
      id="altas"
      titulo={ti.graficos.altas}
      periodos={periodos}
      series={[{ nombre: ti.graficos.altas, valores }]}
      selector={selector}
      resumen={resumen}
    />
  );
}

function Cuerpo({ d, f }: { d: RespuestaReporte; f: Filtros }) {
  const r = d.resumen;
  const a = d.anterior?.resumen;
  const sub = (k: keyof typeof r) => a?.[k] ?? null;
  const filasEstado = d.porEstado.map((e) => ({
    clave: (t.estados as Record<string, string>)[e.clave] ?? e.etiqueta,
    cantidad: e.cantidad,
  }));
  const filasCanal = d.porCanal.map((e) => ({
    clave: (t.canales as Record<string, string>)[e.clave] ?? e.etiqueta,
    cantidad: e.cantidad,
  }));
  const filasPrioridad = d.porPrioridad.map((e) => ({
    clave: (t.prioridades as Record<string, string>)[e.clave] ?? e.etiqueta,
    cantidad: e.cantidad,
  }));
  const prioridades = [...new Set(d.dispersion.map((p) => p.prioridad))];
  const horasRes = d.dispersion.map((p) => p.horas);
  const medDisp = mediana(horasRes);
  return (
    <div className="space-y-8">
      <section
        aria-label="Resumen"
        className="grid gap-x-10 gap-y-8 pb-2 @3xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]"
      >
        <Cifra
          grande
          clave="creadas"
          etiqueta={ti.creadas}
          valor={r.creadas}
          actual={r.creadas}
          anterior={sub('creadas')}
          extra={
            d.serie.length > 1 ? (
              <Sparkline
                valores={d.serie.map((p) => p.creadas)}
                etiqueta={resumenSerie(
                  ti.graficos.serie,
                  d.serie.map((p) => p.periodo),
                  d.serie.map((p) => p.creadas),
                  'consultas',
                )}
                ancho={120}
                alto={36}
              />
            ) : null
          }
        />
        <div className="grid content-start gap-8">
          <Cifra
            clave="resueltas"
            etiqueta={ti.resueltas}
            valor={r.resueltas}
            actual={r.resueltas}
            anterior={sub('resueltas')}
          />
          <Cifra
            clave="abiertas"
            etiqueta={ti.abiertas}
            valor={r.abiertas}
            actual={r.abiertas}
            anterior={sub('abiertas')}
          />
        </div>
        <div className="grid content-start gap-8">
          <Cifra
            clave="primera"
            etiqueta={ti.primeraRespuesta}
            valor={horas(r.medianaPrimeraRespuestaHoras)}
          />
          <Cifra
            clave="resolucion"
            etiqueta={ti.resolucion}
            valor={horas(r.medianaResolucionHoras)}
          />
        </div>
      </section>
      <dl className="folio flex flex-wrap gap-x-8 gap-y-2 border-y border-linea py-3 text-tinta">
        {[
          [ti.vencidas, fmtN(r.vencidas)],
          [ti.escaladas, fmtN(r.escaladas)],
          [ti.reabiertas, fmtN(r.reabiertas)],
          [
            ti.cumplimiento,
            r.cumplimientoPlazoPct === null
              ? ti.sinDato
              : `${new Intl.NumberFormat('es-AR').format(r.cumplimientoPlazoPct)} %`,
          ],
        ].map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt>{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <Seccion n="01" titulo={ti.secciones.volumen}>
        <div className={GRILLA}>
          <div className="[grid-column:1/-1]">
            <Serie d={d} agrupar={f.agrupar} />
          </div>
          <div className="[grid-column:1/-1]">
            <MapaCalor id="calor" titulo={ti.graficos.calor} celdas={d.mapaCalor} />
          </div>
        </div>
      </Seccion>

      <Seccion n="02" titulo={ti.secciones.tiempos}>
        <div className={GRILLA}>
          <Histograma
            id="histograma"
            titulo={ti.graficos.histograma}
            tramos={d.histograma.map((h) => ({ clave: h.tramo, cantidad: h.cantidad }))}
          />
          <Dispersion
            id="dispersion"
            titulo={ti.graficos.dispersion}
            ejeX={ti.ejeMensajes}
            ejeY={ti.ejeHoras}
            series={prioridades.map((p) => ({
              nombre: (t.prioridades as Record<string, string>)[p] ?? p,
              puntos: d.dispersion
                .filter((x) => x.prioridad === p)
                .map((x) => ({ x: x.mensajes, y: x.horas })),
            }))}
            resumen={
              medDisp === null
                ? `${ti.graficos.dispersion}: todavía no hay datos de este período.`
                : `${ti.graficos.dispersion}: ${d.dispersion.length} consultas resueltas; mediana de ${horas(medDisp)}.`
            }
          />
        </div>
      </Seccion>

      <Seccion n="03" titulo={ti.secciones.plazos}>
        <div className={GRILLA}>
          <BarrasHorizontales
            id="plazos"
            titulo={ti.graficos.plazos}
            destacar={ti.vencidas}
            filas={[
              { clave: ti.vencidas, cantidad: r.vencidas },
              { clave: ti.escaladas, cantidad: r.escaladas },
              { clave: ti.reabiertas, cantidad: r.reabiertas },
            ]}
          />
          <Categorias id="porPrioridad" titulo={ti.graficos.porPrioridad} filas={filasPrioridad} />
        </div>
      </Seccion>

      <Seccion n="04" titulo={ti.secciones.carga}>
        <div className={GRILLA}>
          <Categorias
            id="porArea"
            titulo={ti.graficos.porArea}
            filas={d.porArea.map((x) => ({ clave: x.etiqueta, cantidad: x.cantidad }))}
          />
          <BarrasVerticales
            id="porOperadora"
            titulo={ti.graficos.porOperadora}
            categorias={d.porOperadora.map((o) => o.etiqueta)}
            series={[
              { nombre: ti.asignadas, valores: d.porOperadora.map((o) => o.cantidad) },
              { nombre: ti.resueltas, valores: d.porOperadora.map((o) => o.resueltas) },
            ]}
            resumen={`${ti.graficos.porOperadora}: ${d.porOperadora.length} operadoras con consultas asignadas.`}
          />
        </div>
      </Seccion>

      <Seccion n="05" titulo={ti.secciones.canalesTemas}>
        <div className={GRILLA}>
          <Categorias id="porCanal" titulo={ti.graficos.porCanal} filas={filasCanal} />
          <Categorias
            id="porTema"
            titulo={ti.graficos.porTema}
            filas={d.porTema.map((x) => ({ clave: x.etiqueta, cantidad: x.cantidad }))}
          />
          <Categorias id="porEstado" titulo={ti.graficos.porEstado} filas={filasEstado} />
        </div>
      </Seccion>

      <Seccion n="06" titulo={ti.secciones.avisosAltas}>
        <div className={GRILLA}>
          <BarrasHorizontales
            id="avisos"
            titulo={ti.graficos.avisos}
            filas={d.avisos.porEstado.map((e) => ({ clave: e.estado, cantidad: e.cantidad }))}
          />
          <Altas d={d} agrupar={f.agrupar} />
        </div>
        <p className="folio mt-4 normal-case">{ti.avisosTotal(d.avisos.total)}</p>
      </Seccion>
      <p className="max-w-[68ch] text-[13px] text-tinta-suave">{ti.nota}</p>
    </div>
  );
}

function Cargando() {
  return (
    <div className="space-y-8" aria-busy>
      <div className="grid gap-8 @3xl:grid-cols-[1.7fr_1fr_1fr]">
        <Esqueleto className="h-24" />
        <Esqueleto className="h-24" />
        <Esqueleto className="h-24" />
      </div>
      <div className={GRILLA}>
        <Esqueleto className="h-56" />
        <Esqueleto className="h-56" />
      </div>
    </div>
  );
}

// Indicadores agregados: sin nombres ni mensajes. Los filtros viven en la URL.
export function Indicadores() {
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const navegar = useNavigate();
  const { organizacion } = useSesion();
  const claveSearch = JSON.stringify(search);
  // biome-ignore lint/correctness/useExhaustiveDependencies: la clave serializada representa a `search`
  const filtros = useMemo(() => leerFiltros(search), [claveSearch]);
  const dias = (Date.parse(filtros.hasta) - Date.parse(filtros.desde)) / 86_400_000 + 1;
  const invalido = !(dias >= 1 && dias <= 366);
  const q = useReporte(filtros, !invalido);
  const conf = useQuery({
    queryKey: ['configuracion'],
    queryFn: () =>
      api<{ temas: { id: string; nombre: string }[]; areas: { id: string; nombre: string }[] }>(
        '/configuracion',
      ),
    retry: false,
  });
  const [hoja, setHoja] = useState(false);
  const registro = useRef(new Map()).current;
  const temas = conf.data?.temas ?? [];
  const areas = conf.data?.areas ?? [];
  const textoFiltros = filtrosComoTexto(filtros, {
    tema: temas.find((x) => x.id === filtros.tema)?.nombre,
    area: areas.find((x) => x.id === filtros.area)?.nombre,
  });

  const ir = (f: Filtros) =>
    void navegar({ to: '/indicadores', search: aSearch(f) as never, replace: true });
  const cambiar = (c: Partial<Filtros>) => ir({ ...filtros, ...c });
  const limpiar = () => ir(leerFiltros({}));
  const panel = (
    <PanelFiltros
      filtros={filtros}
      cambiar={cambiar}
      limpiar={limpiar}
      temas={temas}
      areas={areas}
      invalido={invalido}
    />
  );

  const accionesReporte = (() => {
    const correr = (formato: 'csv' | 'xlsx' | 'pdf') => async () => {
      if (!q.data) return;
      const datos = await reunirReporte(
        organizacion.nombre,
        q.data,
        textoFiltros,
        registro,
        formato === 'pdf',
      );
      await exportarReporte(formato, datos);
    };
    return { nombre: ti.titulo, csv: correr('csv'), xlsx: correr('xlsx'), pdf: correr('pdf') };
  })();

  return (
    <ContextoDeReporte.Provider value={{ filtros: textoFiltros, registro }}>
      <div className="flex h-full w-full min-w-0 flex-col">
        <div className="shrink-0 px-4 pt-4 @3xl:px-6 @3xl:pt-5">
          <EncabezadoPanel
            titulo={ti.titulo}
            descripcion={ti.descripcion}
            acciones={
              <>
                <Boton
                  variante="secundario"
                  tamano="sm"
                  className="lg:hidden pointer-coarse:min-h-11"
                  onClick={() => setHoja(true)}
                >
                  <SlidersHorizontal className="size-4" strokeWidth={1.5} aria-hidden />
                  {ti.filtros}
                </Boton>
                {q.data ? (
                  <MenuExportar acciones={accionesReporte} etiqueta={ti.exportarReporte} />
                ) : null}
              </>
            }
          />
        </div>
        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-r border-linea p-4 lg:block xl:w-80 xl:p-6">
            {panel}
          </aside>
          <div className="min-h-0 min-w-0 flex-1 overflow-auto px-4 py-4 @3xl:px-6">
            {q.isPending ? (
              <Cargando />
            ) : q.isError || !q.data ? (
              <EstadoError alReintentar={() => void q.refetch()} />
            ) : (
              <div className={q.isPlaceholderData ? 'opacity-60 transition-opacity' : ''}>
                <Cuerpo d={q.data} f={filtros} />
              </div>
            )}
          </div>
        </div>
      </div>
      <Hoja
        abierto={hoja}
        alCambiar={setHoja}
        titulo={ti.filtrosTitulo}
        descripcion={ti.filtrosDescripcion}
      >
        {panel}
      </Hoja>
    </ContextoDeReporte.Provider>
  );
}
