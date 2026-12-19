import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ContadorVentana } from '../componentes/contador-ventana';
import { Entrada } from '../componentes/ui/campos';
import { Etiqueta, InsigniaEstado } from '../componentes/ui/insignias';
import { api } from '../lib/api';
import { cn } from '../lib/clases';
import { useSesion } from '../lib/sesion';
import { conectarSocket } from '../lib/socket';
import { horaCorta } from '../lib/tiempo';
import { t } from '../textos/es-ar';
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

export function Bandeja() {
  const { organizacion } = useSesion();
  const { id } = useParams({ strict: false }) as { id?: string };
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [q, setQ] = useState('');
  const buscador = useRef<HTMLInputElement>(null);

  const lista = useQuery({
    queryKey: ['bandeja', filtro, q],
    queryFn: () => api<ItemBandeja[]>(`/bandeja?filtro=${filtro}&q=${encodeURIComponent(q)}`),
  });
  const items = lista.data ?? [];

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

  return (
    <div className="grid h-full grid-cols-[22rem_minmax(0,1fr)_20rem] bg-gris-100 max-lg:grid-cols-[20rem_minmax(0,1fr)]">
      <section
        aria-label={t.bandeja.titulo}
        className="flex min-h-0 flex-col border-r border-gris-200 bg-white"
      >
        <div className="space-y-3 border-b border-gris-200 p-3">
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-gris-500" aria-hidden />
            <Entrada
              ref={buscador}
              className="pl-9"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.bandeja.buscar}
              aria-label={t.bandeja.buscar}
            />
          </div>
          <fieldset className="flex flex-wrap gap-1.5" aria-label="Filtros">
            {FILTROS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filtro === f}
                onClick={() => setFiltro(f)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs font-medium',
                  filtro === f
                    ? 'border-principal bg-principal text-sobre-principal'
                    : 'border-gris-300 bg-white text-gris-700 hover:bg-gris-100',
                )}
              >
                {t.bandeja.filtros[f]}
              </button>
            ))}
          </fieldset>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-gris-200 overflow-auto">
          {lista.isPending ? (
            <li className="p-4 text-sm text-gris-600">{t.comun.cargando}</li>
          ) : null}
          {!lista.isPending && items.length === 0 ? (
            <li className="p-6 text-center text-sm text-gris-600">{t.bandeja.vacia}</li>
          ) : null}
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => void navegar({ to: '/bandeja/$id', params: { id: item.id } })}
                aria-current={item.id === id}
                className={cn(
                  'flex w-full flex-col gap-1 border-l-4 px-3 py-3 text-left hover:bg-gris-50',
                  item.id === id ? 'border-principal bg-principal-suave' : 'border-transparent',
                  item.consulta.prioridad === 'urgente' && item.id !== id && 'border-peligro',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'truncate text-sm',
                      item.ultimoEsEntrante ? 'font-bold' : 'font-medium',
                    )}
                  >
                    {item.nombre}
                  </span>
                  <span className="shrink-0 text-xs text-gris-600">
                    {item.ultimoMensajeEn
                      ? horaCorta(item.ultimoMensajeEn, organizacion.zonaHoraria)
                      : ''}
                  </span>
                </div>
                <p className="truncate text-sm text-gris-600">{item.extracto || '—'}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <InsigniaEstado estado={item.consulta.estado} />
                  {item.consulta.prioridad === 'urgente' ? (
                    <Etiqueta tono="peligro">{t.prioridades.urgente}</Etiqueta>
                  ) : null}
                  {item.consulta.reabierta ? (
                    <Etiqueta tono="aviso">{t.bandeja.reabierta}</Etiqueta>
                  ) : null}
                  {item.consulta.vencida ? (
                    <Etiqueta tono="peligro">{t.bandeja.vencida}</Etiqueta>
                  ) : null}
                  <span className="text-xs text-gris-600">{t.canales[item.canal]}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-gris-600">
                    {item.consulta.tema ?? t.bandeja.sinTema}
                  </span>
                  {item.canal === 'whatsapp' || item.ventana.venceEn ? (
                    <ContadorVentana
                      restanteMs={item.ventana.restanteMs}
                      nivel={item.ventana.nivel}
                      compacto
                    />
                  ) : null}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="min-h-0 min-w-0">
        {id && detalle.data ? (
          <Conversacion key={id} detalle={detalle.data} item={seleccionada} />
        ) : (
          <div className="grid h-full place-items-center p-8 text-center text-gris-600">
            {id && detalle.isPending ? t.comun.cargando : t.bandeja.sinSeleccion}
          </div>
        )}
      </section>

      {detalle.data ? (
        <aside className="min-h-0 overflow-auto border-l border-gris-200 bg-white max-lg:hidden">
          <PanelContexto detalle={detalle.data} />
        </aside>
      ) : (
        <aside className="border-l border-gris-200 bg-white max-lg:hidden" />
      )}
    </div>
  );
}
