import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { Campo, Entrada, Selector } from '../componentes/ui/campos';
import { Etiqueta } from '../componentes/ui/insignias';
import { avisoBreve, confirmar, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { useEtiquetas } from '../lib/etiquetas';
import { useSesion } from '../lib/sesion';
import { fechaCorta } from '../lib/tiempo';

type Datos = {
  cupo: { mensual: number; usados: number; restante: number };
  plantillas: {
    id: string;
    nombreMeta: string;
    categoria: 'utilidad' | 'marketing';
    cuerpo: string;
  }[];
  zonas: string[];
  avisos: {
    id: string;
    titulo: string;
    estado: string;
    creadoEn: string;
    destinatarios: number;
    leidos: number;
    fallidos: number;
  }[];
};
type Previa = { total: number; conPermiso: number; sinPermiso: number; cupo: Datos['cupo'] };

const vista = (cuerpo: string, nombre: string, valor: string) =>
  cuerpo.replace('{{1}}', nombre).replace('{{2}}', valor || '…');

export function Avisos() {
  const { organizacion } = useSesion();
  const et = useEtiquetas();
  const cliente = useQueryClient();
  const datos = useQuery({ queryKey: ['avisos'], queryFn: () => api<Datos>('/avisos') });
  const [titulo, setTitulo] = useState('');
  const [plantillaId, setPlantillaId] = useState('');
  const [valor, setValor] = useState('');
  const [zona, setZona] = useState('');
  const previa = useQuery({
    queryKey: ['avisos-previa', zona],
    queryFn: () => api<Previa>(`/avisos/previa${zona ? `?zona=${encodeURIComponent(zona)}` : ''}`),
  });
  const plantilla = datos.data?.plantillas.find((p) => p.id === plantillaId);
  const enviar = useMutation({
    mutationFn: () =>
      api<{ enviados: number }>('/avisos', {
        cuerpo: { titulo, plantillaId, valor, zona: zona || undefined },
      }),
    onSuccess: async (r) => {
      await cliente.invalidateQueries({ queryKey: ['avisos'] });
      await cliente.invalidateQueries({ queryKey: ['avisos-previa'] });
      setTitulo('');
      setValor('');
      await avisoBreve(`Aviso enviado a ${r.enviados} personas`);
    },
    onError: (e) => void mostrarError(e instanceof Error ? e.message : 'Algo salió mal.'),
  });
  if (!datos.data) return <p className="p-6 text-gris-600">Cargando…</p>;
  const { cupo } = datos.data;
  const costoCupo = plantilla?.categoria === 'marketing' ? (previa.data?.conPermiso ?? 0) : 0;
  const excede = costoCupo > cupo.restante;

  async function pedirConfirmacion() {
    const ok = await confirmar({
      titulo: `¿Enviar el aviso a ${previa.data?.conPermiso ?? 0} personas?`,
      texto: 'Una vez enviado no se puede deshacer.',
      confirmar: 'Enviar aviso',
    });
    if (ok) enviar.mutate();
  }

  return (
    <div className="mx-auto h-full max-w-6xl overflow-auto p-6">
      <h1 className="mb-4 text-2xl font-semibold">Avisos</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="space-y-4 rounded-xl border border-gris-200 bg-white p-5">
          <h2 className="font-semibold">Nuevo aviso</h2>
          <Campo etiqueta="Título interno">
            <Entrada value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </Campo>
          <Campo etiqueta="Plantilla aprobada">
            <Selector value={plantillaId} onChange={(e) => setPlantillaId(e.target.value)}>
              <option value="" disabled>
                Elegí una plantilla
              </option>
              {datos.data.plantillas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombreMeta} ({p.categoria})
                </option>
              ))}
            </Selector>
          </Campo>
          <Campo etiqueta="Dato del aviso (fecha, enlace…)">
            <Entrada value={valor} onChange={(e) => setValor(e.target.value)} />
          </Campo>
          <Campo etiqueta={`Grupo (por ${et.delegacion})`}>
            <Selector value={zona} onChange={(e) => setZona(e.target.value)}>
              <option value="">Todo el {et.padron}</option>
              {datos.data.zonas.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </Selector>
          </Campo>
          <div className="rounded-control bg-gris-100 p-3 text-sm" aria-live="polite">
            {previa.data ? (
              <>
                <p>
                  Recibirán el aviso <strong>{previa.data.conPermiso}</strong> personas. Quedan
                  afuera <strong>{previa.data.sinPermiso}</strong> que no dieron permiso para
                  recibir avisos.
                </p>
                {costoCupo > 0 ? (
                  <p className="mt-1">Este aviso usa {costoCupo} del cupo mensual.</p>
                ) : null}
                {excede ? (
                  <p className="mt-1 font-semibold text-peligro">
                    No alcanza el cupo del mes para este grupo.
                  </p>
                ) : null}
              </>
            ) : (
              'Calculando destinatarios…'
            )}
          </div>
          <Boton
            disabled={
              !titulo.trim() ||
              !plantillaId ||
              !valor.trim() ||
              excede ||
              enviar.isPending ||
              !previa.data?.conPermiso
            }
            onClick={() => void pedirConfirmacion()}
          >
            Enviar aviso
          </Boton>
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border border-gris-200 bg-white p-5">
            <h2 className="mb-2 font-semibold">Cupo del mes</h2>
            <p className="text-3xl font-semibold">{cupo.restante}</p>
            <p className="text-sm text-gris-600">
              disponibles de {cupo.mensual} · usados {cupo.usados}
            </p>
            <progress
              className="mt-2 h-2 w-full"
              value={cupo.usados}
              max={Math.max(cupo.mensual, 1)}
              aria-label="Cupo usado"
            />
          </section>
          <section aria-label="Vista previa" className="rounded-xl bg-[#e7efe3] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gris-600">
              Así lo ve la persona
            </p>
            <div className="rounded-lg bg-white p-3 text-sm shadow-sm">
              {plantilla ? (
                <p className="whitespace-pre-wrap">{vista(plantilla.cuerpo, 'Ana', valor)}</p>
              ) : (
                <p className="text-gris-500">Elegí una plantilla.</p>
              )}
              <p className="mt-2 text-right text-[11px] text-gris-500">{organizacion.nombre}</p>
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-6 rounded-xl border border-gris-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Seguimiento</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-gris-600">
            <tr>
              <th className="py-1.5 font-medium">Aviso</th>
              <th className="font-medium">Estado</th>
              <th className="font-medium">Enviados</th>
              <th className="font-medium">Leídos</th>
              <th className="font-medium">Fallidos</th>
              <th className="font-medium">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gris-200">
            {datos.data.avisos.map((a) => (
              <tr key={a.id}>
                <td className="py-2">{a.titulo}</td>
                <td>
                  <Etiqueta tono={a.estado === 'enviado' ? 'ok' : 'neutro'}>{a.estado}</Etiqueta>
                </td>
                <td>{a.destinatarios}</td>
                <td>{a.leidos}</td>
                <td>{a.fallidos}</td>
                <td className="text-gris-600">
                  {fechaCorta(a.creadoEn, organizacion.zonaHoraria)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
