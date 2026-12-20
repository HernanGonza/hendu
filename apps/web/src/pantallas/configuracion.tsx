import { TIPOS_PLAZO } from '@plataforma/shared';
import * as Pestanas from '@radix-ui/react-tabs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto, Campo, Entrada, Selector } from '../componentes/ui/campos';
import { Dialogo } from '../componentes/ui/dialogo';
import { EncabezadoPanel } from '../componentes/ui/encabezado-panel';
import { Esqueleto, EstadoError } from '../componentes/ui/estados';
import { avisar } from '../componentes/ui/notificaciones';
import { api } from '../lib/api';
import { claveSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { Fila, GrillaFormulario, MuestraDeMarca, PieGuardado } from './configuracion-piezas';

type Conf = {
  marca: {
    nombre: string;
    nombreProducto: string | null;
    logoUrl: string | null;
    faviconUrl: string | null;
    colorPrincipal: string;
    colorAcento: string;
    zonaHoraria: string;
    etiquetasUi: Record<string, string>;
  };
  atencion: {
    textoBienvenida: string;
    mensajeFueraDeHorario: string;
    telefonoUrgencias: string | null;
    cupoAvisosMensual: number;
    diasReapertura: number;
    diasCierreAutomatico: number;
  };
  areas: { id: string; nombre: string; emailAviso: string | null }[];
  temas: {
    id: string;
    nombre: string;
    areaId: string | null;
    plazoHoras: number | null;
    tipoPlazo: 'habiles' | 'corridas' | null;
  }[];
  horarios: { id: string; diaSemana: number; desde: string; hasta: string }[];
  rapidas: { id: string; atajo: string; texto: string }[];
  textos: { id: string; tipo: 'atencion' | 'avisos'; version: number; texto: string }[];
};

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const mensaje = (e: unknown) => (e instanceof Error ? e.message : 'Algo salió mal.');
const error = (e: unknown) => avisar.error(t.error.titulo, { description: mensaje(e) });
const difiere = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

function useGuardar(ruta: string, metodo: 'PUT' | 'POST' = 'PUT') {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo: unknown) => api(ruta, { metodo, cuerpo }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['configuracion'] });
      await cliente.invalidateQueries({ queryKey: claveSesion });
      avisar.success('Cambios guardados');
    },
    onError: error,
  });
}

function Marca({ conf }: { conf: Conf }) {
  const [m, setM] = useState(conf.marca);
  useEffect(() => setM(conf.marca), [conf.marca]);
  const guardar = useGuardar('/configuracion/marca');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(m);
      }}
    >
      <GrillaFormulario>
        <Fila>
          <Campo etiqueta="Nombre de la organización">
            <Entrada
              value={m.nombre}
              onChange={(e) => setM({ ...m, nombre: e.target.value })}
              required
            />
          </Campo>
        </Fila>
        <Fila>
          <Campo
            etiqueta="Nombre del producto"
            ayuda="Si lo dejás vacío se usa el nombre por defecto de la plataforma."
          >
            <Entrada
              value={m.nombreProducto ?? ''}
              onChange={(e) => setM({ ...m, nombreProducto: e.target.value })}
            />
          </Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Dirección del logo (URL o imagen incrustada)">
            <Entrada
              value={m.logoUrl ?? ''}
              onChange={(e) => setM({ ...m, logoUrl: e.target.value || null })}
            />
          </Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Zona horaria">
            <Entrada
              value={m.zonaHoraria}
              onChange={(e) => setM({ ...m, zonaHoraria: e.target.value })}
              required
            />
          </Campo>
        </Fila>
        <Fila ancha>
          <div className="grid gap-6 @3xl:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            <div className="grid content-start gap-4">
              <Campo etiqueta="Color principal">
                <Entrada
                  type="color"
                  className="h-11 p-1"
                  value={m.colorPrincipal}
                  onChange={(e) => setM({ ...m, colorPrincipal: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Color de acento">
                <Entrada
                  type="color"
                  className="h-11 p-1"
                  value={m.colorAcento}
                  onChange={(e) => setM({ ...m, colorAcento: e.target.value })}
                />
              </Campo>
              <p className="text-[12px] text-tinta-suave" aria-live="polite">
                El sistema elige texto claro u oscuro sobre el color principal para cumplir AA.
              </p>
            </div>
            <MuestraDeMarca principal={m.colorPrincipal} acento={m.colorAcento} />
          </div>
        </Fila>
        <Fila ancha>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-3 text-[13px] font-medium">
              Cómo llamar a las cosas en la interfaz
            </legend>
            <div className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3">
              {(['afiliado', 'afiliados', 'padron', 'delegacion', 'empleador'] as const).map(
                (k) => (
                  <Campo key={k} etiqueta={k.charAt(0).toUpperCase() + k.slice(1)}>
                    <Entrada
                      value={m.etiquetasUi[k] ?? ''}
                      onChange={(e) =>
                        setM({ ...m, etiquetasUi: { ...m.etiquetasUi, [k]: e.target.value } })
                      }
                    />
                  </Campo>
                ),
              )}
            </div>
          </fieldset>
        </Fila>
      </GrillaFormulario>
      <PieGuardado
        sucio={difiere(m, conf.marca)}
        pendiente={guardar.isPending}
        etiqueta="Guardar marca"
      />
    </form>
  );
}

function Atencion({ conf }: { conf: Conf }) {
  const [a, setA] = useState(conf.atencion);
  useEffect(() => setA(conf.atencion), [conf.atencion]);
  const guardar = useGuardar('/configuracion/atencion');
  const num = (k: 'cupoAvisosMensual' | 'diasReapertura' | 'diasCierreAutomatico') => (
    <Entrada
      type="number"
      min={k === 'cupoAvisosMensual' ? 0 : 1}
      value={a[k]}
      onChange={(e) => setA({ ...a, [k]: Number(e.target.value) })}
    />
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(a);
      }}
    >
      <GrillaFormulario>
        <Fila>
          <Campo etiqueta="Texto de bienvenida">
            <AreaDeTexto
              rows={4}
              value={a.textoBienvenida}
              onChange={(e) => setA({ ...a, textoBienvenida: e.target.value })}
            />
          </Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Respuesta fuera de horario">
            <AreaDeTexto
              rows={4}
              value={a.mensajeFueraDeHorario}
              onChange={(e) => setA({ ...a, mensajeFueraDeHorario: e.target.value })}
            />
          </Campo>
        </Fila>
        <Fila ancha>
          <Campo etiqueta="Teléfono de urgencias">
            <Entrada
              className="@3xl:max-w-sm"
              value={a.telefonoUrgencias ?? ''}
              onChange={(e) => setA({ ...a, telefonoUrgencias: e.target.value || null })}
            />
          </Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Cupo mensual de avisos">{num('cupoAvisosMensual')}</Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Días para reabrir">{num('diasReapertura')}</Campo>
        </Fila>
        <Fila>
          <Campo etiqueta="Días para cerrar sola">{num('diasCierreAutomatico')}</Campo>
        </Fila>
      </GrillaFormulario>
      <PieGuardado sucio={difiere(a, conf.atencion)} pendiente={guardar.isPending} />
    </form>
  );
}

function AreasYPlazos({ conf }: { conf: Conf }) {
  const cliente = useQueryClient();
  const [nombre, setNombre] = useState('');
  const crear = useGuardar('/configuracion/areas', 'POST');
  async function cambiarTema(id: string, cambios: Partial<Conf['temas'][number]>) {
    const tema = { ...(conf.temas.find((x) => x.id === id) as Conf['temas'][number]), ...cambios };
    try {
      await api(`/configuracion/temas/${id}`, {
        metodo: 'PUT',
        cuerpo: { plazoHoras: tema.plazoHoras, tipoPlazo: tema.tipoPlazo, areaId: tema.areaId },
      });
      await cliente.invalidateQueries({ queryKey: ['configuracion'] });
      avisar.success('Cambios guardados');
    } catch (e) {
      error(e);
    }
  }
  return (
    <div className="grid gap-x-10 gap-y-10 @4xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <section aria-labelledby="areas-h" className="min-w-0">
        <h3 id="areas-h" className="doble-regla mb-3 pb-2 font-display text-[18px]">
          Áreas
        </h3>
        <ul className="mb-4 border-t border-linea">
          {conf.areas.map((a) => (
            <li key={a.id} className="border-b border-linea py-2 text-[14px]">
              {a.nombre}
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            crear.mutate({ nombre, emailAviso: null }, { onSuccess: () => setNombre('') });
          }}
        >
          <Entrada
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre del área nueva"
            aria-label="Nombre del área nueva"
          />
          <Boton type="submit" disabled={!nombre.trim()}>
            Agregar
          </Boton>
        </form>
      </section>
      <section aria-labelledby="temas-h" className="min-w-0">
        <h3 id="temas-h" className="doble-regla mb-3 pb-2 font-display text-[18px]">
          Temas y plazos
        </h3>
        <ul>
          {conf.temas.map((tema) => (
            <li
              key={tema.id}
              className="grid gap-3 border-b border-linea py-3 @2xl:grid-cols-[minmax(8rem,1.2fr)_repeat(3,minmax(0,1fr))] @2xl:items-end"
            >
              <p className="font-medium">{tema.nombre}</p>
              <div>
                <span className="folio mb-1 block" aria-hidden>
                  Área
                </span>
                <Selector
                  aria-label={`Área de ${tema.nombre}`}
                  value={tema.areaId ?? ''}
                  onChange={(e) => void cambiarTema(tema.id, { areaId: e.target.value || null })}
                >
                  <option value="">Sin área</option>
                  {conf.areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre}
                    </option>
                  ))}
                </Selector>
              </div>
              <div>
                <span className="folio mb-1 block" aria-hidden>
                  Plazo (horas)
                </span>
                <Entrada
                  type="number"
                  min={1}
                  aria-label={`Plazo de ${tema.nombre}`}
                  defaultValue={tema.plazoHoras ?? ''}
                  onBlur={(e) => {
                    const v = e.target.value === '' ? null : Number(e.target.value);
                    if (v !== tema.plazoHoras) void cambiarTema(tema.id, { plazoHoras: v });
                  }}
                />
              </div>
              <div>
                <span className="folio mb-1 block" aria-hidden>
                  Tipo de plazo
                </span>
                <Selector
                  aria-label={`Tipo de plazo de ${tema.nombre}`}
                  value={tema.tipoPlazo ?? ''}
                  onChange={(e) =>
                    void cambiarTema(tema.id, {
                      tipoPlazo: (e.target.value || null) as 'habiles' | 'corridas' | null,
                    })
                  }
                >
                  <option value="">Por defecto</option>
                  {TIPOS_PLAZO.map((p) => (
                    <option key={p} value={p}>
                      {p === 'habiles' ? 'Horas hábiles' : 'Horas corridas'}
                    </option>
                  ))}
                </Selector>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Horarios({ conf }: { conf: Conf }) {
  const [tramos, setTramos] = useState(conf.horarios);
  useEffect(() => setTramos(conf.horarios), [conf.horarios]);
  const guardar = useGuardar('/configuracion/horarios');
  const hhmm = (s: string) => s.slice(0, 5);
  const normal = (xs: Conf['horarios']) =>
    xs.map((x) => [x.diaSemana, hhmm(x.desde), hhmm(x.hasta)]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(
          tramos.map((tr) => ({
            diaSemana: tr.diaSemana,
            desde: hhmm(tr.desde),
            hasta: hhmm(tr.hasta),
          })),
        );
      }}
    >
      <p className="mb-3 max-w-[68ch] text-[13px] text-tinta-suave">
        Los plazos en horas hábiles solo cuentan dentro de estos horarios.
      </p>
      <ul className="border-t border-tinta">
        {tramos.map((tr, i) => (
          <li
            key={tr.id}
            className="grid grid-cols-2 items-end gap-3 border-b border-linea py-3 @2xl:grid-cols-[minmax(8rem,12rem)_minmax(0,10rem)_minmax(0,10rem)_auto]"
          >
            <Campo etiqueta="Día" className="col-span-2 @2xl:col-span-1">
              <Selector
                value={tr.diaSemana}
                onChange={(e) =>
                  setTramos(
                    tramos.map((x, j) =>
                      j === i ? { ...x, diaSemana: Number(e.target.value) } : x,
                    ),
                  )
                }
              >
                {DIAS.map((d, n) => (
                  <option key={d} value={n}>
                    {d}
                  </option>
                ))}
              </Selector>
            </Campo>
            <Campo etiqueta="Desde">
              <Entrada
                type="time"
                value={hhmm(tr.desde)}
                onChange={(e) =>
                  setTramos(tramos.map((x, j) => (j === i ? { ...x, desde: e.target.value } : x)))
                }
              />
            </Campo>
            <Campo etiqueta="Hasta">
              <Entrada
                type="time"
                value={hhmm(tr.hasta)}
                onChange={(e) =>
                  setTramos(tramos.map((x, j) => (j === i ? { ...x, hasta: e.target.value } : x)))
                }
              />
            </Campo>
            <Boton
              type="button"
              variante="fantasma"
              onClick={() => setTramos(tramos.filter((_, j) => j !== i))}
            >
              Quitar
            </Boton>
          </li>
        ))}
      </ul>
      <Boton
        type="button"
        variante="secundario"
        className="mt-4"
        onClick={() =>
          setTramos([
            ...tramos,
            { id: crypto.randomUUID(), diaSemana: 1, desde: '08:00', hasta: '16:00' },
          ])
        }
      >
        Agregar tramo
      </Boton>
      <PieGuardado
        sucio={difiere(normal(tramos), normal(conf.horarios))}
        pendiente={guardar.isPending}
        etiqueta="Guardar horarios"
      />
    </form>
  );
}

function Rapidas({ conf }: { conf: Conf }) {
  const cliente = useQueryClient();
  const [atajo, setAtajo] = useState('');
  const [texto, setTexto] = useState('');
  const [aBorrar, setABorrar] = useState<{ id: string; atajo: string } | null>(null);
  const crear = useGuardar('/configuracion/rapidas', 'POST');
  async function borrar(id: string) {
    try {
      await api(`/configuracion/rapidas/${id}`, { metodo: 'DELETE' });
      await cliente.invalidateQueries({ queryKey: ['configuracion'] });
      await cliente.invalidateQueries({ queryKey: ['rapidas'] });
    } catch (e) {
      error(e);
    }
  }
  return (
    <div className="grid gap-x-10 gap-y-8 @4xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <ul className="min-w-0 border-t border-tinta">
        {conf.rapidas.map((r) => (
          <li
            key={r.id}
            className="flex items-start justify-between gap-3 border-b border-linea py-3 text-[14px]"
          >
            <div className="min-w-0">
              <p className="font-mono font-medium">/{r.atajo}</p>
              <p className="break-words text-tinta-suave">{r.texto}</p>
            </div>
            <Boton
              variante="fantasma"
              tamano="sm"
              onClick={() => setABorrar({ id: r.id, atajo: r.atajo })}
            >
              Borrar
            </Boton>
          </li>
        ))}
      </ul>
      <form
        className="grid content-start gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          crear.mutate(
            { atajo, texto },
            {
              onSuccess: () => {
                setAtajo('');
                setTexto('');
              },
            },
          );
        }}
      >
        <Campo etiqueta="Atajo" ayuda="Solo minúsculas, números y guiones.">
          <Entrada
            value={atajo}
            onChange={(e) => setAtajo(e.target.value)}
            pattern="[a-z0-9\-]{1,30}"
            required
          />
        </Campo>
        <Campo etiqueta="Texto">
          <AreaDeTexto rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} required />
        </Campo>
        <Boton type="submit" className="self-start">
          Agregar respuesta rápida
        </Boton>
      </form>
      <Dialogo
        abierto={aBorrar !== null}
        alCambiar={(a) => !a && setABorrar(null)}
        titulo={`¿Borrar /${aBorrar?.atajo ?? ''}?`}
      >
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={() => setABorrar(null)}>
            {t.comun.cancelar}
          </Boton>
          <Boton
            variante="peligro"
            onClick={() => {
              const id = aBorrar?.id;
              setABorrar(null);
              if (id) void borrar(id);
            }}
          >
            Borrar
          </Boton>
        </div>
      </Dialogo>
    </div>
  );
}

function Consentimientos({ conf }: { conf: Conf }) {
  const [tipo, setTipo] = useState<'atencion' | 'avisos'>('atencion');
  const [texto, setTexto] = useState('');
  const crear = useGuardar('/configuracion/textos', 'POST');
  const vigente = conf.textos.filter((x) => x.tipo === tipo)[0];
  useEffect(() => setTexto(vigente?.texto ?? ''), [vigente?.texto]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        crear.mutate({ tipo, texto });
      }}
    >
      <p className="mb-3 max-w-[68ch] text-[13px] text-tinta-suave">
        Cada cambio crea una versión nueva. Las versiones anteriores se conservan para saber qué
        texto aceptó cada persona.
      </p>
      <GrillaFormulario>
        <Fila ancha>
          <Campo etiqueta="Permiso">
            <Selector
              className="@3xl:max-w-xs"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as 'atencion' | 'avisos')}
            >
              <option value="atencion">Atención</option>
              <option value="avisos">Avisos</option>
            </Selector>
          </Campo>
        </Fila>
        <Fila ancha>
          <Campo etiqueta={`Texto (versión vigente: ${vigente?.version ?? '—'})`}>
            <AreaDeTexto rows={7} value={texto} onChange={(e) => setTexto(e.target.value)} />
          </Campo>
        </Fila>
      </GrillaFormulario>
      <PieGuardado
        sucio={texto !== (vigente?.texto ?? '')}
        deshabilitado={texto.trim().length < 10}
        pendiente={crear.isPending}
        etiqueta="Publicar nueva versión"
      />
    </form>
  );
}

const SECCIONES = [
  ['marca', 'Marca y etiquetas'],
  ['atencion', 'Atención y cupo'],
  ['areas', 'Áreas y plazos'],
  ['horarios', 'Horarios'],
  ['rapidas', 'Respuestas rápidas'],
  ['consentimientos', 'Consentimientos'],
] as const;

export function Configuracion() {
  const q = useQuery({ queryKey: ['configuracion'], queryFn: () => api<Conf>('/configuracion') });
  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="shrink-0 px-4 pt-4 @3xl:px-6 @3xl:pt-5">
        <EncabezadoPanel titulo={t.config.titulo} />
      </div>
      {q.data ? (
        <Pestanas.Root
          defaultValue="marca"
          orientation="vertical"
          className="flex min-h-0 flex-1 flex-col @3xl:flex-row"
        >
          <Pestanas.List
            aria-label={t.config.secciones}
            className="flex shrink-0 flex-wrap gap-x-1 border-b border-linea px-4 @3xl:w-56 @3xl:flex-col @3xl:flex-nowrap @3xl:border-b-0 @3xl:border-r @3xl:px-0 @3xl:py-2"
          >
            {SECCIONES.map(([id, nombre], i) => (
              <Pestanas.Trigger
                key={id}
                value={id}
                className="flex min-h-11 items-baseline gap-2 border-b-2 border-transparent px-2 py-2 text-left text-[14px] text-tinta-suave hover:text-tinta data-[state=active]:border-principal data-[state=active]:font-semibold data-[state=active]:text-principal-texto @3xl:border-b-0 @3xl:border-l-[3px] @3xl:px-4 @3xl:data-[state=active]:border-principal"
              >
                <span className="folio">{String(i + 1).padStart(2, '0')}</span>
                {nombre}
              </Pestanas.Trigger>
            ))}
          </Pestanas.List>
          <div className="min-h-0 min-w-0 flex-1 overflow-auto px-4 pt-4 @3xl:px-6">
            {SECCIONES.map(([id, nombre], i) => (
              <Pestanas.Content key={id} value={id} className="pb-6">
                <h2 className="mb-4 flex items-baseline gap-3 font-display text-[22px] text-tinta">
                  <span className="folio">{String(i + 1).padStart(2, '0')}</span>
                  {nombre}
                </h2>
                {id === 'marca' ? <Marca conf={q.data} /> : null}
                {id === 'atencion' ? <Atencion conf={q.data} /> : null}
                {id === 'areas' ? <AreasYPlazos conf={q.data} /> : null}
                {id === 'horarios' ? <Horarios conf={q.data} /> : null}
                {id === 'rapidas' ? <Rapidas conf={q.data} /> : null}
                {id === 'consentimientos' ? <Consentimientos conf={q.data} /> : null}
              </Pestanas.Content>
            ))}
          </div>
        </Pestanas.Root>
      ) : q.isError ? (
        <EstadoError alReintentar={() => void q.refetch()} />
      ) : (
        <div className="p-4 @3xl:px-6" aria-busy>
          <Esqueleto lineas={5} />
        </div>
      )}
    </div>
  );
}
