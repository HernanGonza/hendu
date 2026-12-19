import type { EstadoConsulta } from '@plataforma/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { t } from '../textos/es-ar';

type Datos = {
  resumen: {
    abiertas: number;
    vencidas: number;
    urgentes: number;
    resueltasMes: number;
    reabiertas: number;
    medianaHoras: number | null;
  };
  porEstado: { estado: EstadoConsulta; cantidad: number }[];
  porTema: { tema: string | null; cantidad: number }[];
  porCanal: { canal: keyof typeof t.canales; cantidad: number }[];
  personas: { total: number; validadas: number };
};

function Tarjeta({
  titulo,
  valor,
  tono,
}: {
  titulo: string;
  valor: string | number;
  tono?: 'peligro';
}) {
  return (
    <div className="rounded-xl border border-gris-200 bg-white p-4">
      <p className="text-sm text-gris-600">{titulo}</p>
      <p
        className={
          tono === 'peligro' && Number(valor) > 0
            ? 'text-3xl font-semibold text-peligro'
            : 'text-3xl font-semibold'
        }
      >
        {valor}
      </p>
    </div>
  );
}

function Barras({
  titulo,
  filas,
}: {
  titulo: string;
  filas: { clave: string; cantidad: number }[];
}) {
  const max = Math.max(1, ...filas.map((f) => f.cantidad));
  return (
    <section className="rounded-xl border border-gris-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">{titulo}</h2>
      <ul className="space-y-2">
        {filas.map((f) => (
          <li
            key={f.clave}
            className="grid grid-cols-[10rem_1fr_2.5rem] items-center gap-2 text-sm"
          >
            <span className="truncate">{f.clave}</span>
            <span className="h-3 rounded bg-gris-200" aria-hidden>
              <span
                className="block h-3 rounded bg-principal"
                style={{ width: `${(f.cantidad / max) * 100}%` }}
              />
            </span>
            <span className="text-right font-medium">{f.cantidad}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Indicadores agregados: sin nombres ni mensajes. Es lo único que ve la comisión.
export function Indicadores() {
  const q = useQuery({ queryKey: ['indicadores'], queryFn: () => api<Datos>('/indicadores') });
  if (!q.data) return <p className="p-6 text-gris-600">{t.comun.cargando}</p>;
  const d = q.data;
  return (
    <div className="mx-auto h-full max-w-5xl space-y-4 overflow-auto p-6">
      <h1 className="text-2xl font-semibold">Indicadores</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Tarjeta titulo="Consultas abiertas" valor={d.resumen.abiertas} />
        <Tarjeta titulo="Vencidas" valor={d.resumen.vencidas} tono="peligro" />
        <Tarjeta titulo="Urgentes" valor={d.resumen.urgentes} tono="peligro" />
        <Tarjeta titulo="Resueltas este mes" valor={d.resumen.resueltasMes} />
        <Tarjeta
          titulo="Tiempo típico de resolución"
          valor={d.resumen.medianaHoras === null ? '—' : `${Math.round(d.resumen.medianaHoras)} h`}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Barras
          titulo="Por estado"
          filas={d.porEstado.map((e) => ({ clave: t.estados[e.estado], cantidad: e.cantidad }))}
        />
        <Barras
          titulo="Por tema"
          filas={d.porTema.map((e) => ({
            clave: e.tema ?? t.bandeja.sinTema,
            cantidad: e.cantidad,
          }))}
        />
        <Barras
          titulo="Por canal"
          filas={d.porCanal.map((e) => ({ clave: t.canales[e.canal], cantidad: e.cantidad }))}
        />
        <section className="rounded-xl border border-gris-200 bg-white p-4">
          <h2 className="mb-3 font-semibold">Personas</h2>
          <p className="text-sm">
            {d.personas.validadas} de {d.personas.total} validaron su identidad.
          </p>
          <p className="mt-1 text-sm text-gris-600">
            {d.resumen.reabiertas} consultas se reabrieron alguna vez.
          </p>
        </section>
      </div>
    </div>
  );
}
