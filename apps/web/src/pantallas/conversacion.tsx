import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Send, StickyNote } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ContadorVentana } from '../componentes/contador-ventana';
import { Boton } from '../componentes/ui/boton';
import { Etiqueta, InsigniaEstado } from '../componentes/ui/insignias';
import { avisoBreve, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { cn } from '../lib/clases';
import { useSesion } from '../lib/sesion';
import { fechaCorta } from '../lib/tiempo';
import { t } from '../textos/es-ar';
import { DialogoDerivar, PanelRevision, useRefrescar, useResolver } from './acciones-consulta';
import type { DetalleConversacion, ItemBandeja, RespuestaRapida } from './tipos';

type Entrada =
  | { tipo: 'mensaje'; en: string; datos: DetalleConversacion['mensajes'][number] }
  | { tipo: 'nota'; en: string; datos: DetalleConversacion['notas'][number] };

export function Conversacion({
  detalle,
  item,
}: {
  detalle: DetalleConversacion;
  item?: ItemBandeja;
}) {
  const { organizacion, usuario } = useSesion();
  const cliente = useQueryClient();
  const [texto, setTexto] = useState('');
  const [modoNota, setModoNota] = useState(false);
  const [derivando, setDerivando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const fin = useRef<HTMLDivElement>(null);
  const rapidas = useQuery({
    queryKey: ['rapidas'],
    queryFn: () => api<RespuestaRapida[]>('/respuestas-rapidas'),
  });

  const entradas = useMemo<Entrada[]>(
    () =>
      [
        ...detalle.mensajes.map((m): Entrada => ({ tipo: 'mensaje', en: m.creadoEn, datos: m })),
        ...detalle.notas.map((n): Entrada => ({ tipo: 'nota', en: n.creadoEn, datos: n })),
      ].sort((a, b) => a.en.localeCompare(b.en)),
    [detalle.mensajes, detalle.notas],
  );

  const cantidad = entradas.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: baja al final cuando cambia la cantidad de entradas
  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [cantidad]);

  const opciones = detalle.ventana.ofrece;
  const puedeEscribir = opciones.includes('texto') || opciones.includes('etiqueta_human_agent');
  const activa = [...detalle.consultas]
    .reverse()
    .find((c) => c.estado !== 'cerrada' && c.estado !== 'resuelta');
  const consultaAbierta = activa !== undefined;
  const resolver = useResolver(
    activa ?? (detalle.consultas[0] as (typeof detalle.consultas)[number]),
  );
  const puedeDerivar = activa !== undefined;
  const refrescar = useRefrescar();
  async function enlace() {
    try {
      await api(`/conversaciones/${detalle.conversacion.id}/enlace-validacion`, { cuerpo: {} });
      await refrescar();
      await avisoBreve('Enlace de validación enviado por el chat');
    } catch (e) {
      await mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral);
    }
  }
  async function tomar() {
    if (!activa) return;
    try {
      await api(`/consultas/${activa.id}/tomar`, { cuerpo: {} });
      await refrescar();
      await avisoBreve('Ahora la consulta está a tu cargo');
    } catch (e) {
      await mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral);
    }
  }

  const enviar = useMutation({
    mutationFn: (datos: { texto: string; nota: boolean }) =>
      api(`/conversaciones/${detalle.conversacion.id}/mensajes`, {
        cuerpo: {
          texto: datos.texto,
          nota: datos.nota,
          etiquetaHumanAgent:
            !opciones.includes('texto') && opciones.includes('etiqueta_human_agent'),
        },
      }),
    onSuccess: async () => {
      setTexto('');
      await cliente.invalidateQueries({ queryKey: ['conversacion'] });
      await cliente.invalidateQueries({ queryKey: ['bandeja'] });
    },
    onError: (e) => void mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral),
  });

  // Atajos: R para responder y N para nota (fuera de los campos de texto).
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
      if (e.key === 'd' && puedeDerivar) {
        e.preventDefault();
        setDerivando(true);
      }
      if (e.key === 'e' && consultaAbierta) {
        e.preventDefault();
        void resolver();
      }
      if (e.key === 'r' || e.key === 'n') {
        e.preventDefault();
        setModoNota(e.key === 'n');
        campo.current?.focus();
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [puedeDerivar, consultaAbierta, resolver]);

  const sugerencias = useMemo(() => {
    if (!texto.startsWith('/')) return [];
    const termino = texto.slice(1).toLowerCase();
    return (rapidas.data ?? []).filter((r) => r.atajo.toLowerCase().includes(termino)).slice(0, 6);
  }, [texto, rapidas.data]);

  const bloqueado = !modoNota && (!puedeEscribir || !consultaAbierta);
  const puedeEnviar =
    texto.trim() !== '' && !bloqueado && !enviar.isPending && !texto.startsWith('/');

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-gris-200 bg-white px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold">
            {detalle.afiliado?.nombre ?? detalle.contacto.nombrePerfil ?? 'Contacto sin nombre'}
          </h1>
          <p className="text-xs text-gris-600">
            {t.canales[detalle.conversacion.canal]}
            {detalle.contacto.validado ? ' · identidad validada' : ' · sin validar'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {item ? <InsigniaEstado estado={item.consulta.estado} /> : null}
          <ContadorVentana restanteMs={detalle.ventana.restanteMs} nivel={detalle.ventana.nivel} />
          {!detalle.contacto.validado ? (
            <Boton variante="secundario" tamano="sm" onClick={() => void enlace()}>
              Enviar enlace de validación
            </Boton>
          ) : null}
          {activa ? (
            <>
              {activa.responsableId !== usuario.id ? (
                <Boton variante="secundario" tamano="sm" onClick={() => void tomar()}>
                  Tomar consulta
                </Boton>
              ) : null}
              <Boton
                variante="secundario"
                tamano="sm"
                disabled={!puedeDerivar}
                onClick={() => setDerivando(true)}
              >
                <Send className="size-4" aria-hidden />
                Derivar
              </Boton>
              <Boton variante="secundario" tamano="sm" onClick={() => void resolver()}>
                <CheckCircle2 className="size-4" aria-hidden />
                Resolver
              </Boton>
            </>
          ) : null}
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-4" role="log" aria-label="Mensajes">
        {entradas.map((e) =>
          e.tipo === 'nota' ? (
            <div
              key={e.datos.id}
              className="mx-auto max-w-[80%] rounded-lg border border-aviso/30 bg-aviso-suave p-3 text-sm"
            >
              <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-aviso">
                <StickyNote className="size-3.5" aria-hidden />
                {t.bandeja.modoNota} · {e.datos.autor ?? 'Equipo'} ·{' '}
                {fechaCorta(e.en, organizacion.zonaHoraria)}
              </p>
              <p className="whitespace-pre-wrap">{e.datos.texto}</p>
            </div>
          ) : (
            <div
              key={e.datos.id}
              className={cn(
                'flex',
                e.datos.direccion === 'saliente' ? 'justify-end' : 'justify-start',
              )}
            >
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-sm',
                  e.datos.direccion === 'saliente'
                    ? 'bg-principal text-sobre-principal'
                    : 'bg-white text-gris-900',
                )}
              >
                {e.datos.origen === 'sistema' ? (
                  <p className="mb-0.5 text-xs font-semibold opacity-80">Mensaje automático</p>
                ) : null}
                <p className="whitespace-pre-wrap">{e.datos.texto}</p>
                <p className="mt-1 text-right text-[11px] opacity-75">
                  {fechaCorta(e.en, organizacion.zonaHoraria)}
                </p>
              </div>
            </div>
          ),
        )}
        <div ref={fin} />
      </div>

      {activa?.estado === 'respuesta_area' && activa.derivacion?.respuesta ? (
        <PanelRevision key={activa.id} consulta={activa} />
      ) : null}
      {activa ? (
        <DialogoDerivar consulta={activa} abierto={derivando} alCambiar={setDerivando} />
      ) : null}
      <footer className="border-t border-gris-200 bg-white p-3">
        <fieldset className="mb-2 flex items-center gap-2" aria-label="Tipo de mensaje">
          {[false, true].map((nota) => (
            <button
              key={String(nota)}
              type="button"
              aria-pressed={modoNota === nota}
              onClick={() => setModoNota(nota)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold',
                modoNota === nota
                  ? 'bg-principal text-sobre-principal'
                  : 'bg-gris-200 text-gris-700 hover:bg-gris-300',
              )}
            >
              {nota ? t.bandeja.modoNota : t.bandeja.modoRespuesta}
            </button>
          ))}
          {modoNota ? <Etiqueta tono="aviso">No sale al canal</Etiqueta> : null}
        </fieldset>
        {bloqueado ? (
          <p className="mb-2 rounded-control bg-aviso-suave p-2 text-sm text-aviso">
            {!puedeEscribir ? t.bandeja.sinVentana : 'La consulta está resuelta o cerrada.'}
          </p>
        ) : null}
        <div className="relative">
          {sugerencias.length > 0 ? (
            <ul
              className="absolute bottom-full mb-2 w-full overflow-hidden rounded-control border border-gris-300 bg-white shadow-lg"
              aria-label="Respuestas rápidas"
            >
              {sugerencias.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    className="block w-full px-3 py-2 text-left text-sm hover:bg-principal-suave"
                    onClick={() => {
                      setTexto(r.texto);
                      campo.current?.focus();
                    }}
                  >
                    <span className="font-semibold">/{r.atajo}</span>{' '}
                    <span className="text-gris-600">{r.texto.slice(0, 80)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : texto.startsWith('/') ? (
            <p className="absolute bottom-full mb-2 w-full rounded-control border border-gris-300 bg-white p-2 text-sm text-gris-600 shadow-lg">
              {t.bandeja.sinRapidas}
            </p>
          ) : null}
          <textarea
            ref={campo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && puedeEnviar)
                enviar.mutate({ texto: texto.trim(), nota: modoNota });
              if (e.key === 'Escape') campo.current?.blur();
            }}
            rows={3}
            disabled={bloqueado}
            placeholder={modoNota ? t.bandeja.nota : t.bandeja.escribir}
            aria-label={modoNota ? t.bandeja.nota : t.bandeja.escribir}
            className="w-full resize-none rounded-control border border-gris-300 p-3 text-sm placeholder:text-gris-500 disabled:bg-gris-100"
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs text-gris-600">{t.bandeja.rapidas}</p>
          <Boton
            disabled={!puedeEnviar}
            onClick={() => enviar.mutate({ texto: texto.trim(), nota: modoNota })}
          >
            {modoNota ? t.bandeja.guardarNota : t.bandeja.enviar}
          </Boton>
        </div>
        <p className="mt-2 text-xs text-gris-500">{t.bandeja.atajos}</p>
      </footer>
    </div>
  );
}
