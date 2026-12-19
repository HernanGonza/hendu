import type { EstadoConsulta } from '@plataforma/shared';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { Check, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Entrada } from '../componentes/ui/campos';
import { Etiqueta, InsigniaEstado } from '../componentes/ui/insignias';
import { api } from '../lib/api';
import { useEtiquetas } from '../lib/etiquetas';
import { useSesion } from '../lib/sesion';
import { fechaCorta } from '../lib/tiempo';
import { t } from '../textos/es-ar';

type Fila = {
  id: string;
  numero: string | null;
  nombre: string;
  empleador: string | null;
  zona: string | null;
  estado: string;
};
type Ficha = {
  afiliado: Fila & {
    dni: string;
    fechaAfiliacion: string | null;
    preferenciaContacto: string;
    email: string | null;
  };
  canales: { id: string; canal: keyof typeof t.canales; validado: boolean }[];
  permisos: { atencion: boolean; avisos: boolean };
  consentimientos: {
    id: string;
    tipo: string;
    accion: string;
    origen: string;
    versionTexto: number;
    creadoEn: string;
  }[];
  consultas: {
    id: string;
    conversacionId: string;
    estado: EstadoConsulta;
    prioridad: string;
    tema: string | null;
    creadoEn: string;
    reabiertaVeces: number;
  }[];
  avisos: { id: string; titulo: string; estado: string; creadoEn: string }[];
  historial: {
    id: string;
    campo: string;
    anterior: string | null;
    nuevo: string | null;
    creadoEn: string;
  }[];
};

export function Afiliados() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const et = useEtiquetas();
  const [q, setQ] = useState('');
  const lista = useQuery({
    queryKey: ['afiliados', q],
    queryFn: () => api<Fila[]>(`/afiliados?q=${encodeURIComponent(q)}`),
  });
  return (
    <div className="grid h-full grid-cols-[22rem_minmax(0,1fr)] bg-gris-100">
      <section
        aria-label={et.capitalizar(et.padron)}
        className="flex min-h-0 flex-col border-r border-gris-200 bg-white"
      >
        <div className="border-b border-gris-200 p-3">
          <h1 className="mb-2 text-lg font-semibold">{et.capitalizar(et.padron)}</h1>
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-gris-500" aria-hidden />
            <Entrada
              className="pl-9"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Buscar por nombre, número o DNI`}
              aria-label="Buscar"
            />
          </div>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-gris-200 overflow-auto">
          {lista.data?.map((a) => (
            <li key={a.id}>
              <Link
                to="/afiliados/$id"
                params={{ id: a.id }}
                className="block px-3 py-2.5 hover:bg-gris-50 [&.active]:bg-principal-suave"
              >
                <p className="text-sm font-medium">{a.nombre}</p>
                <p className="text-xs text-gris-600">
                  N.º {a.numero ?? '—'} · {a.empleador ?? 'Sin dato'}
                </p>
              </Link>
            </li>
          ))}
          {lista.data?.length === 0 ? (
            <li className="p-6 text-center text-sm text-gris-600">No hay coincidencias.</li>
          ) : null}
        </ul>
      </section>
      <section className="min-h-0 overflow-auto p-6">
        {id ? (
          <FichaAfiliado id={id} />
        ) : (
          <p className="text-gris-600">Elegí una persona de la lista.</p>
        )}
      </section>
    </div>
  );
}

const Permiso = ({ ok, texto }: { ok: boolean; texto: string }) => (
  <span className="flex items-center gap-1.5 text-sm">
    {ok ? (
      <Check className="size-4 text-ok" aria-hidden />
    ) : (
      <X className="size-4 text-gris-500" aria-hidden />
    )}
    {texto}: <strong>{ok ? 'Sí' : 'No'}</strong>
  </span>
);

function FichaAfiliado({ id }: { id: string }) {
  const { organizacion } = useSesion();
  const et = useEtiquetas();
  const ficha = useQuery({
    queryKey: ['ficha', id],
    queryFn: () => api<Ficha>(`/afiliados/${id}`),
  });
  if (!ficha.data) return <p className="text-gris-600">{t.comun.cargando}</p>;
  const f = ficha.data;
  const a = f.afiliado;
  const fecha = (iso: string) => fechaCorta(iso, organizacion.zonaHoraria);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold">{a.nombre}</h2>
        <Etiqueta tono={a.estado === 'activo' ? 'ok' : 'neutro'}>{a.estado}</Etiqueta>
        <p className="w-full text-sm text-gris-600">
          Abrir esta ficha queda registrado en la auditoría.
        </p>
      </header>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-3 rounded-xl border border-gris-200 bg-white p-5 text-sm">
        {[
          ['Número', a.numero],
          ['DNI', a.dni],
          [et.capitalizar(et.empleador), a.empleador],
          [et.capitalizar(et.delegacion), a.zona],
          ['Fecha de alta', a.fechaAfiliacion],
          ['Contacto preferido', a.preferenciaContacto],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-gris-600">{k}</dt>
            <dd className="font-medium">{v ?? '—'}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-xl border border-gris-200 bg-white p-5">
        <h3 className="mb-3 font-semibold">Canales y permisos</h3>
        <div className="mb-3 flex flex-wrap gap-2">
          {f.canales.map((c) => (
            <Etiqueta key={c.id} tono={c.validado ? 'ok' : 'neutro'}>
              {t.canales[c.canal]} · {c.validado ? 'validado' : 'sin validar'}
            </Etiqueta>
          ))}
          {f.canales.length === 0 ? (
            <span className="text-sm text-gris-600">Todavía no escribió por ningún canal.</span>
          ) : null}
        </div>
        <div className="mb-3 flex gap-6">
          <Permiso ok={f.permisos.atencion} texto="Atención" />
          <Permiso ok={f.permisos.avisos} texto="Avisos" />
        </div>
        <ul className="divide-y divide-gris-200 text-sm">
          {f.consentimientos.map((c) => (
            <li key={c.id} className="flex justify-between py-1.5">
              <span>
                {c.tipo === 'avisos' ? 'Avisos' : 'Atención'} ·{' '}
                {c.accion === 'alta' ? 'dio permiso' : 'retiró el permiso'} ({c.origen}, texto v
                {c.versionTexto})
              </span>
              <span className="text-gris-600">{fecha(c.creadoEn)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-gris-200 bg-white p-5">
        <h3 className="mb-3 font-semibold">Consultas</h3>
        <ul className="divide-y divide-gris-200">
          {f.consultas.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2">
              <div className="flex items-center gap-2">
                <InsigniaEstado estado={c.estado} />
                <span className="text-sm">{c.tema ?? t.bandeja.sinTema}</span>
                {c.reabiertaVeces > 0 ? (
                  <Etiqueta tono="aviso">{t.bandeja.reabierta}</Etiqueta>
                ) : null}
              </div>
              <div className="flex items-center gap-3 text-sm text-gris-600">
                {fecha(c.creadoEn)}
                <Link
                  to="/bandeja/$id"
                  params={{ id: c.conversacionId }}
                  className="font-medium text-principal-texto underline"
                >
                  Abrir
                </Link>
              </div>
            </li>
          ))}
          {f.consultas.length === 0 ? (
            <li className="py-2 text-sm text-gris-600">Sin consultas.</li>
          ) : null}
        </ul>
      </section>

      <section className="rounded-xl border border-gris-200 bg-white p-5">
        <h3 className="mb-3 font-semibold">Avisos recibidos</h3>
        <ul className="divide-y divide-gris-200 text-sm">
          {f.avisos.map((v) => (
            <li key={`${v.id}-${v.creadoEn}`} className="flex justify-between py-1.5">
              <span>{v.titulo}</span>
              <span className="text-gris-600">
                {v.estado} · {fecha(v.creadoEn)}
              </span>
            </li>
          ))}
          {f.avisos.length === 0 ? <li className="py-1.5 text-gris-600">Sin avisos.</li> : null}
        </ul>
      </section>

      {f.historial.length > 0 ? (
        <section className="rounded-xl border border-gris-200 bg-white p-5">
          <h3 className="mb-3 font-semibold">Cambios en el {et.padron}</h3>
          <ul className="divide-y divide-gris-200 text-sm">
            {f.historial.map((h) => (
              <li key={h.id} className="py-1.5">
                {h.campo}: {h.anterior ?? '—'} → {h.nuevo ?? '—'}{' '}
                <span className="text-gris-600">({fecha(h.creadoEn)})</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
