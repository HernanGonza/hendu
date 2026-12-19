import { construirTema, razonDeContraste, TIPOS_PLAZO } from '@plataforma/shared';
import * as Pestanas from '@radix-ui/react-tabs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto, Campo, Entrada, Selector } from '../componentes/ui/campos';
import { avisoBreve, confirmar, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { claveSesion } from '../lib/sesion';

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

function useGuardar(ruta: string, metodo: 'PUT' | 'POST' = 'PUT') {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (cuerpo: unknown) => api(ruta, { metodo, cuerpo }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['configuracion'] });
      await cliente.invalidateQueries({ queryKey: claveSesion });
      await avisoBreve('Cambios guardados');
    },
    onError: (e) => void mostrarError(mensaje(e)),
  });
}

function Marca({ conf }: { conf: Conf }) {
  const [m, setM] = useState(conf.marca);
  useEffect(() => setM(conf.marca), [conf.marca]);
  const guardar = useGuardar('/configuracion/marca');
  const tema = (() => {
    try {
      return construirTema({ colorPrincipal: m.colorPrincipal, colorAcento: m.colorAcento });
    } catch {
      return null;
    }
  })();
  const contraste = tema
    ? razonDeContraste(tema['--color-sobre-principal'], tema['--color-principal'])
    : 0;
  return (
    <form
      className="grid max-w-2xl gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(m);
      }}
    >
      <Campo etiqueta="Nombre de la organización">
        <Entrada
          value={m.nombre}
          onChange={(e) => setM({ ...m, nombre: e.target.value })}
          required
        />
      </Campo>
      <Campo
        etiqueta="Nombre del producto"
        ayuda="Si lo dejás vacío se usa el nombre por defecto de la plataforma."
      >
        <Entrada
          value={m.nombreProducto ?? ''}
          onChange={(e) => setM({ ...m, nombreProducto: e.target.value })}
        />
      </Campo>
      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Color principal">
          <Entrada
            type="color"
            className="p-1"
            value={m.colorPrincipal}
            onChange={(e) => setM({ ...m, colorPrincipal: e.target.value })}
          />
        </Campo>
        <Campo etiqueta="Color de acento">
          <Entrada
            type="color"
            className="p-1"
            value={m.colorAcento}
            onChange={(e) => setM({ ...m, colorAcento: e.target.value })}
          />
        </Campo>
      </div>
      <p className="text-sm text-gris-600" aria-live="polite">
        Contraste del texto sobre el color principal: <strong>{contraste.toFixed(1)}:1</strong> (el
        sistema elige texto claro u oscuro para cumplir AA).
      </p>
      <Campo etiqueta="Dirección del logo (URL o imagen incrustada)">
        <Entrada
          value={m.logoUrl ?? ''}
          onChange={(e) => setM({ ...m, logoUrl: e.target.value || null })}
        />
      </Campo>
      <Campo etiqueta="Zona horaria">
        <Entrada
          value={m.zonaHoraria}
          onChange={(e) => setM({ ...m, zonaHoraria: e.target.value })}
          required
        />
      </Campo>
      <fieldset className="grid grid-cols-2 gap-4 rounded-control border border-gris-200 p-4">
        <legend className="px-1 text-sm font-medium">Cómo llamar a las cosas en la interfaz</legend>
        {(['afiliado', 'afiliados', 'padron', 'delegacion', 'empleador'] as const).map((k) => (
          <Campo key={k} etiqueta={k.charAt(0).toUpperCase() + k.slice(1)}>
            <Entrada
              value={m.etiquetasUi[k] ?? ''}
              onChange={(e) =>
                setM({ ...m, etiquetasUi: { ...m.etiquetasUi, [k]: e.target.value } })
              }
            />
          </Campo>
        ))}
      </fieldset>
      <Boton type="submit" className="self-start" disabled={guardar.isPending || !tema}>
        Guardar marca
      </Boton>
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
      className="grid max-w-2xl gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(a);
      }}
    >
      <Campo etiqueta="Texto de bienvenida">
        <AreaDeTexto
          rows={3}
          value={a.textoBienvenida}
          onChange={(e) => setA({ ...a, textoBienvenida: e.target.value })}
        />
      </Campo>
      <Campo etiqueta="Respuesta fuera de horario">
        <AreaDeTexto
          rows={3}
          value={a.mensajeFueraDeHorario}
          onChange={(e) => setA({ ...a, mensajeFueraDeHorario: e.target.value })}
        />
      </Campo>
      <Campo etiqueta="Teléfono de urgencias">
        <Entrada
          value={a.telefonoUrgencias ?? ''}
          onChange={(e) => setA({ ...a, telefonoUrgencias: e.target.value || null })}
        />
      </Campo>
      <div className="grid grid-cols-3 gap-4">
        <Campo etiqueta="Cupo mensual de avisos">{num('cupoAvisosMensual')}</Campo>
        <Campo etiqueta="Días para reabrir">{num('diasReapertura')}</Campo>
        <Campo etiqueta="Días para cerrar sola">{num('diasCierreAutomatico')}</Campo>
      </div>
      <Boton type="submit" className="self-start" disabled={guardar.isPending}>
        Guardar
      </Boton>
    </form>
  );
}

function AreasYPlazos({ conf }: { conf: Conf }) {
  const cliente = useQueryClient();
  const [nombre, setNombre] = useState('');
  const crear = useGuardar('/configuracion/areas', 'POST');
  async function cambiarTema(id: string, cambios: Partial<Conf['temas'][number]>) {
    const t = { ...(conf.temas.find((x) => x.id === id) as Conf['temas'][number]), ...cambios };
    try {
      await api(`/configuracion/temas/${id}`, {
        metodo: 'PUT',
        cuerpo: { plazoHoras: t.plazoHoras, tipoPlazo: t.tipoPlazo, areaId: t.areaId },
      });
      await cliente.invalidateQueries({ queryKey: ['configuracion'] });
      await avisoBreve('Cambios guardados');
    } catch (e) {
      await mostrarError(mensaje(e));
    }
  }
  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-2 font-semibold">Áreas</h3>
        <ul className="mb-3 flex flex-wrap gap-2">
          {conf.areas.map((a) => (
            <li key={a.id} className="rounded-full bg-gris-200 px-3 py-1 text-sm">
              {a.nombre}
            </li>
          ))}
        </ul>
        <form
          className="flex max-w-md gap-2"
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
      <section>
        <h3 className="mb-2 font-semibold">Temas y plazos</h3>
        <table className="w-full max-w-3xl text-left text-sm">
          <thead className="text-gris-600">
            <tr>
              <th className="py-1.5 font-medium">Tema</th>
              <th className="font-medium">Área</th>
              <th className="font-medium">Plazo (horas)</th>
              <th className="font-medium">Tipo de plazo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gris-200">
            {conf.temas.map((t) => (
              <tr key={t.id}>
                <td className="py-2 pr-2">{t.nombre}</td>
                <td className="pr-2">
                  <Selector
                    aria-label={`Área de ${t.nombre}`}
                    value={t.areaId ?? ''}
                    onChange={(e) => void cambiarTema(t.id, { areaId: e.target.value || null })}
                  >
                    <option value="">Sin área</option>
                    {conf.areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nombre}
                      </option>
                    ))}
                  </Selector>
                </td>
                <td className="pr-2">
                  <Entrada
                    type="number"
                    min={1}
                    aria-label={`Plazo de ${t.nombre}`}
                    defaultValue={t.plazoHoras ?? ''}
                    onBlur={(e) => {
                      const v = e.target.value === '' ? null : Number(e.target.value);
                      if (v !== t.plazoHoras) void cambiarTema(t.id, { plazoHoras: v });
                    }}
                  />
                </td>
                <td>
                  <Selector
                    aria-label={`Tipo de plazo de ${t.nombre}`}
                    value={t.tipoPlazo ?? ''}
                    onChange={(e) =>
                      void cambiarTema(t.id, {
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Horarios({ conf }: { conf: Conf }) {
  const [tramos, setTramos] = useState(conf.horarios);
  useEffect(() => setTramos(conf.horarios), [conf.horarios]);
  const guardar = useGuardar('/configuracion/horarios');
  const hhmm = (s: string) => s.slice(0, 5);
  return (
    <form
      className="max-w-xl space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        guardar.mutate(
          tramos.map((t) => ({
            diaSemana: t.diaSemana,
            desde: hhmm(t.desde),
            hasta: hhmm(t.hasta),
          })),
        );
      }}
    >
      <p className="text-sm text-gris-600">
        Los plazos en horas hábiles solo cuentan dentro de estos horarios.
      </p>
      {tramos.map((t, i) => (
        <div key={t.id} className="grid grid-cols-[8rem_1fr_1fr_auto] items-end gap-2">
          <Campo etiqueta="Día">
            <Selector
              value={t.diaSemana}
              onChange={(e) =>
                setTramos(
                  tramos.map((x, j) => (j === i ? { ...x, diaSemana: Number(e.target.value) } : x)),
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
              value={hhmm(t.desde)}
              onChange={(e) =>
                setTramos(tramos.map((x, j) => (j === i ? { ...x, desde: e.target.value } : x)))
              }
            />
          </Campo>
          <Campo etiqueta="Hasta">
            <Entrada
              type="time"
              value={hhmm(t.hasta)}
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
        </div>
      ))}
      <div className="flex gap-2">
        <Boton
          type="button"
          variante="secundario"
          onClick={() =>
            setTramos([
              ...tramos,
              { id: crypto.randomUUID(), diaSemana: 1, desde: '08:00', hasta: '16:00' },
            ])
          }
        >
          Agregar tramo
        </Boton>
        <Boton type="submit" disabled={guardar.isPending}>
          Guardar horarios
        </Boton>
      </div>
    </form>
  );
}

function Rapidas({ conf }: { conf: Conf }) {
  const cliente = useQueryClient();
  const [atajo, setAtajo] = useState('');
  const [texto, setTexto] = useState('');
  const crear = useGuardar('/configuracion/rapidas', 'POST');
  async function borrar(id: string, nombre: string) {
    if (!(await confirmar({ titulo: `¿Borrar /${nombre}?`, confirmar: 'Borrar', peligrosa: true })))
      return;
    await api(`/configuracion/rapidas/${id}`, { metodo: 'DELETE' });
    await cliente.invalidateQueries({ queryKey: ['configuracion'] });
    await cliente.invalidateQueries({ queryKey: ['rapidas'] });
  }
  return (
    <div className="max-w-2xl space-y-4">
      <ul className="divide-y divide-gris-200 rounded-control border border-gris-200 bg-white">
        {conf.rapidas.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 p-3 text-sm">
            <div>
              <p className="font-semibold">/{r.atajo}</p>
              <p className="text-gris-600">{r.texto}</p>
            </div>
            <Boton variante="fantasma" tamano="sm" onClick={() => void borrar(r.id, r.atajo)}>
              Borrar
            </Boton>
          </li>
        ))}
      </ul>
      <form
        className="grid gap-3"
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
          <AreaDeTexto rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} required />
        </Campo>
        <Boton type="submit" className="self-start">
          Agregar respuesta rápida
        </Boton>
      </form>
    </div>
  );
}

function Consentimientos({ conf }: { conf: Conf }) {
  const [tipo, setTipo] = useState<'atencion' | 'avisos'>('atencion');
  const [texto, setTexto] = useState('');
  const crear = useGuardar('/configuracion/textos', 'POST');
  const vigente = conf.textos.filter((t) => t.tipo === tipo)[0];
  useEffect(() => setTexto(vigente?.texto ?? ''), [vigente?.texto]);
  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-sm text-gris-600">
        Cada cambio crea una versión nueva. Las versiones anteriores se conservan para saber qué
        texto aceptó cada persona.
      </p>
      <Campo etiqueta="Permiso">
        <Selector value={tipo} onChange={(e) => setTipo(e.target.value as 'atencion' | 'avisos')}>
          <option value="atencion">Atención</option>
          <option value="avisos">Avisos</option>
        </Selector>
      </Campo>
      <Campo etiqueta={`Texto (versión vigente: ${vigente?.version ?? '—'})`}>
        <AreaDeTexto rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </Campo>
      <Boton
        disabled={texto.trim().length < 10 || texto === vigente?.texto || crear.isPending}
        onClick={() => crear.mutate({ tipo, texto })}
      >
        Publicar nueva versión
      </Boton>
    </div>
  );
}

const PESTANAS = [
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
    <div className="mx-auto h-full max-w-5xl overflow-auto p-6">
      <h1 className="mb-4 text-2xl font-semibold">Configuración</h1>
      {q.data ? (
        <Pestanas.Root defaultValue="marca">
          <Pestanas.List
            className="mb-6 flex flex-wrap gap-1 border-b border-gris-200"
            aria-label="Secciones"
          >
            {PESTANAS.map(([id, nombre]) => (
              <Pestanas.Trigger
                key={id}
                value={id}
                className="-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium text-gris-600 hover:text-gris-900 data-[state=active]:border-principal data-[state=active]:text-principal-texto"
              >
                {nombre}
              </Pestanas.Trigger>
            ))}
          </Pestanas.List>
          <Pestanas.Content value="marca">
            <Marca conf={q.data} />
          </Pestanas.Content>
          <Pestanas.Content value="atencion">
            <Atencion conf={q.data} />
          </Pestanas.Content>
          <Pestanas.Content value="areas">
            <AreasYPlazos conf={q.data} />
          </Pestanas.Content>
          <Pestanas.Content value="horarios">
            <Horarios conf={q.data} />
          </Pestanas.Content>
          <Pestanas.Content value="rapidas">
            <Rapidas conf={q.data} />
          </Pestanas.Content>
          <Pestanas.Content value="consentimientos">
            <Consentimientos conf={q.data} />
          </Pestanas.Content>
        </Pestanas.Root>
      ) : (
        <p className="text-gris-600">Cargando…</p>
      )}
    </div>
  );
}
