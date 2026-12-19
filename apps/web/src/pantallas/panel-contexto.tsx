import { Link } from '@tanstack/react-router';
import { Check, X } from 'lucide-react';
import { Etiqueta, InsigniaEstado } from '../componentes/ui/insignias';
import { useSesion } from '../lib/sesion';
import { fechaCorta } from '../lib/tiempo';
import { t } from '../textos/es-ar';
import type { DetalleConversacion } from './tipos';

function Fila({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <dt className="text-gris-600">{etiqueta}</dt>
      <dd className="text-right font-medium">{valor || '—'}</dd>
    </div>
  );
}

const Permiso = ({ ok, texto }: { ok: boolean; texto: string }) => (
  <li className="flex items-center gap-2 text-sm">
    {ok ? (
      <Check className="size-4 text-ok" aria-hidden />
    ) : (
      <X className="size-4 text-gris-500" aria-hidden />
    )}
    {texto}: <span className="font-medium">{ok ? 'Sí' : 'No'}</span>
  </li>
);

export function PanelContexto({ detalle }: { detalle: DetalleConversacion }) {
  const { organizacion } = useSesion();
  const etiqueta = (clave: string, defecto: string) => {
    const texto = organizacion.etiquetasUi[clave] ?? defecto;
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  };
  const a = detalle.afiliado;
  return (
    <div className="space-y-6 p-4">
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gris-600">
          {etiqueta('afiliado', 'Afiliado')}
        </h2>
        {a ? (
          <>
            <dl className="divide-y divide-gris-200">
              <Fila etiqueta="Nombre" valor={a.nombre} />
              <Fila etiqueta="Número" valor={a.numero} />
              <Fila etiqueta="DNI" valor={a.dni} />
              <Fila etiqueta={etiqueta('empleador', 'Lugar de trabajo')} valor={a.empleador} />
              <Fila etiqueta={etiqueta('delegacion', 'Delegación')} valor={a.zona} />
              <Fila etiqueta="Estado" valor={a.estado} />
            </dl>
            <Link
              to="/afiliados/$id"
              params={{ id: a.id }}
              className="mt-2 inline-block text-sm font-medium text-principal-texto underline"
            >
              Ver ficha completa
            </Link>
          </>
        ) : (
          <p className="text-sm text-gris-600">
            Esta persona todavía no validó su identidad. La validación se hace en la página web,
            nunca por el chat.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gris-600">
          Permisos
        </h2>
        <ul className="space-y-1">
          <Permiso ok={detalle.consentimientos.atencion} texto="Atención" />
          <Permiso ok={detalle.consentimientos.avisos} texto="Avisos" />
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gris-600">
          Consultas
        </h2>
        <ul className="space-y-3">
          {[...detalle.consultas].reverse().map((c) => (
            <li key={c.id} className="rounded-control border border-gris-200 p-3">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <InsigniaEstado estado={c.estado} />
                {c.prioridad === 'urgente' ? (
                  <Etiqueta tono="peligro">{t.prioridades.urgente}</Etiqueta>
                ) : null}
                {c.reabiertaVeces > 0 && c.estado !== 'cerrada' && c.estado !== 'resuelta' ? (
                  <Etiqueta tono="aviso">{t.bandeja.reabierta}</Etiqueta>
                ) : null}
              </div>
              <p className="text-sm font-medium">{c.tema ?? t.bandeja.sinTema}</p>
              <p className="text-xs text-gris-600">
                {c.area ? `Área: ${c.area}` : 'Sin área'}
                {c.responsable ? ` · A cargo: ${c.responsable}` : ''}
              </p>
              {c.plazoVenceEn ? (
                <p
                  className={
                    c.vencida ? 'text-xs font-semibold text-peligro' : 'text-xs text-gris-600'
                  }
                >
                  Plazo: {fechaCorta(c.plazoVenceEn, organizacion.zonaHoraria)}
                  {c.vencida ? ` · ${t.bandeja.vencida}` : ''}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
