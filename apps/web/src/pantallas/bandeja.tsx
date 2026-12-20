import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ContadorVentana } from '../componentes/contador-ventana';
import { Entrada } from '../componentes/ui/campos';
import { Hoja } from '../componentes/ui/dialogo';
import { EncabezadoPanel } from '../componentes/ui/encabezado-panel';
import { Esqueleto, EstadoError, EstadoVacio } from '../componentes/ui/estados';
import { Folio } from '../componentes/ui/folio';
import { Sello } from '../componentes/ui/sello';
import { api } from '../lib/api';
import { cn } from '../lib/clases';
import { useSesion } from '../lib/sesion';
import { conectarSocket } from '../lib/socket';
import { horaCorta } from '../lib/tiempo';
import { t } from '../textos/es-ar';
import { folioDe, PlazoLinea, useAhora, useAnchoContenedor } from './atencion-piezas';
import { Conversacion } from './conversacion';
import { PanelContexto } from './panel-contexto';
import type { DetalleConversacion, ItemBandeja } from './tipos';

const FILTROS = [
  'todas',
  'sin_asignar',
  'urgentes',
  'esperando_area',
  'esperando_afiliado',
  'vencidas',
] as const;
type Filtro = (typeof FILTROS)[number];

const abierta = (estado: ItemBandeja['consulta']['estado']) =>
  estado !== 'resuelta' && estado !== 'cerrada';

// Mismas reglas que aplica la API, para contar sin pedir cada filtro por separado.
const CUMPLE: Record<Filtro, (i: ItemBandeja) => boolean> = {
  todas: () => true,
  sin_asignar: (i) => i.consulta.sinAsignar,
  urgentes: (i) => i.consulta.prioridad === 'urgente' && abierta(i.consulta.estado),
  esperando_area: (i) => i.consulta.estado === 'derivada' || i.consulta.estado === 'escalada',
  esperando_afiliado: (i) => i.consulta.estado === 'esperando_afiliado',
  vencidas: (i) => i.consulta.vencida,
};

function FilaEsqueleto() {
  return (
    <li className="flex min-h-14 flex-col justify-center gap-2 border-b border-linea px-4 py-2.5">
      <div className="flex items-center gap-3">
        <Esqueleto className="h-3 w-10" />
        <Esqueleto className="h-3.5 w-32" />
        <Esqueleto className="ml-auto h-3 w-8" />
      </div>
      <div className="flex items-center gap-3">
        <Esqueleto className="h-3 flex-1" />
        <Esqueleto className="h-4 w-16" />
      </div>
    </li>
  );
}

export function Bandeja() {
  const { organizacion } = useSesion();
  const { id } = useParams({ strict: false }) as { id?: string };
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [q, setQ] = useState('');
  const [fichaAbierta, setFichaAbierta] = useState(false);
  const buscador = useRef<HTMLInputElement>(null);
  const ahora = useAhora();
  const [raiz, anchoPx] = useAnchoContenedor();
  const ancho = anchoPx >= 1080;
  const medio = anchoPx >= 720;

  const lista = useQuery({
    queryKey: ['bandeja', filtro, q],
    queryFn: () => api<ItemBandeja[]>(`/bandeja?filtro=${filtro}&q=${encodeURIComponent(q)}`),
  });
  const items = lista.data ?? [];

  // Para los conteos de los filtros: la bandeja completa, sin búsqueda.
  const todas = useQuery({
    queryKey: ['bandeja', 'todas', ''],
    queryFn: () => api<ItemBandeja[]>('/bandeja?filtro=todas&q='),
  });
  const conteos = useMemo(() => {
    const base = todas.data;
    if (!base) return null;
    return Object.fromEntries(FILTROS.map((f) => [f, base.filter(CUMPLE[f]).length])) as Record<
      Filtro,
      number
    >;
  }, [todas.data]);

  const detalle = useQuery({
    queryKey: ['conversacion', id],
    queryFn: () => api<DetalleConversacion>(`/conversaciones/${id}`),
    enabled: Boolean(id),
  });

  // Tiempo real: cualquier cambio de la organización refresca la bandeja y la conversación abierta.
  useEffect(() => {
    const socket = conectarSocket();
    const alCambiar = () => {
      void cliente.invalidateQueries({ queryKey: ['bandeja'] });
      void cliente.invalidateQueries({ queryKey: ['conversacion'] });
    };
    socket.on('bandeja:cambio', alCambiar);
    return () => {
      socket.off('bandeja:cambio', alCambiar);
    };
  }, [cliente]);

  // Atajos de teclado: J y K para moverse. Las demás teclas las atiende la conversación.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      const destino = e.target as HTMLElement;
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(destino.tagName) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      if (e.key !== 'j' && e.key !== 'k') return;
      const actual = items.findIndex((i) => i.id === id);
      const siguiente =
        items[e.key === 'j' ? Math.min(actual + 1, items.length - 1) : Math.max(actual - 1, 0)];
      if (siguiente) void navegar({ to: '/bandeja/$id', params: { id: siguiente.id } });
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [items, id, navegar]);

  const seleccionada = useMemo(() => items.find((i) => i.id === id), [items, id]);

  // En pantallas angostas la lista y la conversación son vistas apiladas.
  const verLista = medio || !id;
  const verConversacion = medio || Boolean(id);

  const vacio = (() => {
    if (q.trim() !== '') return <EstadoVacio ilustracion="buscar" titulo={t.vacio.sinResultados} />;
    if (filtro === 'todas') return <EstadoVacio ilustracion="sobre" titulo={t.vacio.bandeja} />;
    return <EstadoVacio ilustracion="regla" titulo={t.bandeja.vacia} />;
  })();

  return (
    <div
      ref={raiz}
      className={cn(
        'grid h-full min-h-0 w-full overflow-hidden bg-papel',
        ancho
          ? 'grid-cols-[clamp(21rem,26vw,26rem)_minmax(0,1fr)_clamp(20rem,22vw,25rem)]'
          : medio
            ? 'grid-cols-[clamp(18rem,40%,24rem)_minmax(0,1fr)]'
            : 'grid-cols-1',
      )}
    >
      {verLista ? (
        <section
          aria-label={t.bandeja.titulo}
          className="flex min-h-0 min-w-0 flex-col border-r border-linea"
        >
          <div className="px-4 pt-4">
            <EncabezadoPanel
              nivel={2}
              titulo={t.bandeja.titulo}
              meta={
                <span aria-live="polite">
                  {lista.isPending ? '…' : t.atencion.conteo(items.length)}
                </span>
              }
              className="mb-3"
            />
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-3 left-3 size-4 text-tinta-suave"
                strokeWidth={1.5}
                aria-hidden
              />
              <Entrada
                ref={buscador}
                type="search"
                className="pl-9 max-md:h-11"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.bandeja.buscar}
                aria-label={t.bandeja.buscar}
              />
            </div>
            <fieldset
              className="mt-3 mb-3 grid grid-cols-3 border-t border-l border-linea"
              aria-label={t.atencion.filtros}
            >
              {FILTROS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filtro === f}
                  onClick={() => setFiltro(f)}
                  className={cn(
                    'flex min-h-9 max-md:min-h-11 items-center justify-between gap-1 border-r border-b border-linea px-2 text-left text-[12px] leading-tight hover:bg-papel-2',
                    filtro === f
                      ? 'bg-papel-3 font-semibold text-principal-texto shadow-[inset_0_-2px_0_var(--color-principal-texto)]'
                      : 'text-tinta-suave',
                  )}
                >
                  <span>{t.bandeja.filtros[f]}</span>
                  {conteos ? (
                    <span className="font-mono text-[11px] tabular-nums">{conteos[f]}</span>
                  ) : null}
                </button>
              ))}
            </fieldset>
          </div>

          <ul className="min-h-0 flex-1 divide-y divide-linea overflow-auto border-t border-linea">
            {lista.isPending
              ? Array.from({ length: 7 }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: filas de carga decorativas
                  <FilaEsqueleto key={i} />
                ))
              : null}
            {lista.isError ? (
              <li>
                <EstadoError
                  titulo={t.atencion.cargaErrorLista}
                  alReintentar={() => void lista.refetch()}
                />
              </li>
            ) : null}
            {!lista.isPending && !lista.isError && items.length === 0 ? <li>{vacio}</li> : null}
            {items.map((item) => {
              const elegida = item.id === id;
              const sinResponder = item.ultimoEsEntrante && abierta(item.consulta.estado);
              const urgente = item.consulta.prioridad === 'urgente';
              const hayMeta =
                urgente ||
                item.consulta.reabierta ||
                item.consulta.plazoVenceEn !== null ||
                item.canal === 'whatsapp' ||
                item.ventana.venceEn !== null;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => void navegar({ to: '/bandeja/$id', params: { id: item.id } })}
                    aria-current={elegida || undefined}
                    className={cn(
                      'relative block min-h-14 w-full px-4 py-2 text-left hover:bg-papel-2',
                      elegida && 'bg-papel-2',
                    )}
                  >
                    {elegida ? (
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-[3px] bg-principal"
                      />
                    ) : null}
                    <span className="flex items-baseline gap-2">
                      {sinResponder ? (
                        <>
                          <span aria-hidden className="size-1.5 shrink-0 self-center bg-acento" />
                          <span className="sr-only">{t.atencion.sinResponder}.</span>
                        </>
                      ) : null}
                      <Folio numero={folioDe(item.consulta.id)} className="shrink-0" />
                      <span
                        className={cn(
                          'truncate text-sm font-semibold',
                          elegida ? 'text-principal-texto' : 'text-tinta',
                        )}
                      >
                        {item.nombre}
                      </span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-tinta-suave">
                        {item.ultimoMensajeEn
                          ? horaCorta(item.ultimoMensajeEn, organizacion.zonaHoraria)
                          : ''}
                      </span>
                    </span>
                    <span className="mt-1 flex items-center gap-2">
                      <span
                        className={cn(
                          'min-w-0 flex-1 truncate text-[13px]',
                          sinResponder ? 'font-medium text-tinta' : 'text-tinta-suave',
                        )}
                      >
                        {item.extracto || '—'}
                      </span>
                      <Sello estado={item.consulta.estado} chico className="shrink-0" />
                    </span>
                    {hayMeta ? (
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {urgente ? (
                          <Sello chico tono="peligro">
                            {t.prioridades.urgente}
                          </Sello>
                        ) : null}
                        {item.consulta.reabierta ? (
                          <Sello chico tono="aviso">
                            {t.bandeja.reabierta}
                          </Sello>
                        ) : null}
                        {item.consulta.plazoVenceEn ? (
                          <PlazoLinea
                            vence={item.consulta.plazoVenceEn}
                            urgente={urgente}
                            ahora={ahora}
                          />
                        ) : null}
                        <span className="font-mono text-[11px] text-tinta-suave uppercase">
                          {t.canales[item.canal]}
                        </span>
                        {item.canal === 'whatsapp' || item.ventana.venceEn ? (
                          <ContadorVentana
                            restanteMs={item.ventana.restanteMs}
                            nivel={item.ventana.nivel}
                            compacto
                          />
                        ) : null}
                      </span>
                    ) : null}
                    {item.consulta.tema === null ? null : (
                      <span className="mt-0.5 block truncate text-[11px] text-tinta-suave">
                        {item.consulta.tema}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {verConversacion ? (
        <section className="min-h-0 min-w-0">
          {id && detalle.data ? (
            <Conversacion
              key={id}
              detalle={detalle.data}
              item={seleccionada}
              alVolver={medio ? undefined : () => void navegar({ to: '/bandeja' })}
              alVerFicha={ancho ? undefined : () => setFichaAbierta(true)}
            />
          ) : id && detalle.isError ? (
            <EstadoError
              className="h-full justify-center"
              titulo={t.atencion.cargaErrorConversacion}
              alReintentar={() => void detalle.refetch()}
            />
          ) : id && detalle.isPending ? (
            <div className="space-y-4 p-6" role="status" aria-label={t.comun.cargando}>
              <Esqueleto className="h-6 w-56" />
              <Esqueleto className="h-14 w-2/3" />
              <Esqueleto className="ml-auto h-14 w-1/2" />
              <Esqueleto className="h-14 w-3/5" />
            </div>
          ) : (
            <EstadoVacio
              className="h-full justify-center"
              ilustracion="ficha"
              titulo={t.atencion.sinSeleccionTitulo}
              descripcion={t.atencion.sinSeleccionDescripcion}
            />
          )}
        </section>
      ) : null}

      {ancho ? (
        <aside
          aria-label={t.atencion.fichaTitulo}
          className="min-h-0 overflow-auto border-l border-linea"
        >
          {detalle.data ? <PanelContexto detalle={detalle.data} /> : null}
        </aside>
      ) : null}

      {!ancho && detalle.data ? (
        <Hoja
          abierto={fichaAbierta}
          alCambiar={setFichaAbierta}
          titulo={t.atencion.fichaTitulo}
          ancho="24rem"
        >
          <PanelContexto detalle={detalle.data} sinEncabezado />
        </Hoja>
      ) : null}
    </div>
  );
}
