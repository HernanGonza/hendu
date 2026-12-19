import { construirTema } from '@plataforma/shared';
import { useEffect, useState } from 'react';
import { t } from './textos';

type Datos = {
  marca: {
    nombre: string;
    nombreProducto: string;
    logoUrl: string | null;
    colorPrincipal: string;
    colorAcento: string;
  };
  etiquetaCampo: string;
  textos: {
    atencion: { version: number; texto: string } | null;
    avisos: { version: number; texto: string } | null;
  };
};

const token = () => window.location.pathname.split('/v/')[1]?.split('/')[0] ?? '';
const boton =
  'h-12 w-full rounded-control bg-principal px-4 text-base font-semibold text-sobre-principal hover:bg-principal-hover disabled:opacity-50';
const secundario =
  'h-12 w-full rounded-control border border-gris-300 bg-white px-4 text-base font-medium text-gris-800';

// Una tarea por pantalla, pensada para el celular.
export function Alta() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [invalido, setInvalido] = useState(false);
  const [paso, setPaso] = useState(0);
  const [permisoAtencion, setPermisoAtencion] = useState(false);
  const [permisoAvisos, setPermisoAvisos] = useState(false);
  const [dni, setDni] = useState('');
  const [dato, setDato] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    void fetch(`/api/publico/validacion/${encodeURIComponent(token())}`).then(async (r) => {
      if (!r.ok) {
        setInvalido(true);
        return;
      }
      const d = (await r.json()) as Datos;
      const tema = construirTema({
        colorPrincipal: d.marca.colorPrincipal,
        colorAcento: d.marca.colorAcento,
      });
      for (const [k, v] of Object.entries(tema)) document.documentElement.style.setProperty(k, v);
      document.title = d.marca.nombreProducto;
      setDatos(d);
    });
  }, []);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      const r = await fetch(`/api/publico/validacion/${encodeURIComponent(token())}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ dni, dato, permisoAtencion, permisoAvisos }),
      });
      if (!r.ok) throw new Error('fallo');
      setPaso(3);
    } catch {
      setError(t.errorGeneral);
    } finally {
      setEnviando(false);
    }
  }

  if (invalido)
    return (
      <Marco>
        <p role="alert" className="text-lg">
          {t.enlaceInvalido}
        </p>
      </Marco>
    );
  if (!datos) return <Marco>{t.cargando}</Marco>;

  return (
    <Marco encabezado={datos.marca}>
      {paso === 0 ? (
        <section className="flex flex-col gap-6">
          <h1 className="text-2xl font-semibold">{t.bienvenidaTitulo(datos.marca.nombre)}</h1>
          <p className="text-lg text-gris-700">{t.bienvenidaTexto}</p>
          <button type="button" className={boton} onClick={() => setPaso(1)}>
            {t.empezar}
          </button>
        </section>
      ) : null}

      {paso === 1 ? (
        <section className="flex flex-col gap-5">
          <p className="text-sm text-gris-600">{t.paso(1, 2)}</p>
          <h1 className="text-2xl font-semibold">{t.permisosTitulo}</h1>
          {datos.textos.atencion ? (
            <p className="text-sm text-gris-700">{datos.textos.atencion.texto}</p>
          ) : null}
          <label className="flex items-start gap-3 text-base">
            <input
              type="checkbox"
              className="mt-1 size-5"
              checked={permisoAtencion}
              onChange={(e) => setPermisoAtencion(e.target.checked)}
            />
            {t.permisoAtencion}
          </label>
          {datos.textos.avisos ? (
            <p className="text-sm text-gris-700">{datos.textos.avisos.texto}</p>
          ) : null}
          <label className="flex items-start gap-3 text-base">
            <input
              type="checkbox"
              className="mt-1 size-5"
              checked={permisoAvisos}
              onChange={(e) => setPermisoAvisos(e.target.checked)}
            />
            {t.permisoAvisos}
          </label>
          <button
            type="button"
            className={boton}
            disabled={!permisoAtencion}
            onClick={() => setPaso(2)}
          >
            {t.continuar}
          </button>
        </section>
      ) : null}

      {paso === 2 ? (
        <form onSubmit={enviar} className="flex flex-col gap-5">
          <p className="text-sm text-gris-600">{t.paso(2, 2)}</p>
          <h1 className="text-2xl font-semibold">{t.datosTitulo}</h1>
          <label className="flex flex-col gap-1.5 text-base font-medium">
            {t.dni}
            <input
              className="h-12 rounded-control border border-gris-300 px-3 text-lg font-normal"
              inputMode="numeric"
              autoComplete="off"
              value={dni}
              onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
              required
              maxLength={9}
            />
            <span className="text-sm font-normal text-gris-600">{t.dniAyuda}</span>
          </label>
          <label className="flex flex-col gap-1.5 text-base font-medium">
            {datos.etiquetaCampo.charAt(0).toUpperCase() + datos.etiquetaCampo.slice(1)}
            <input
              className="h-12 rounded-control border border-gris-300 px-3 text-lg font-normal"
              autoComplete="off"
              value={dato}
              onChange={(e) => setDato(e.target.value)}
              required
            />
          </label>
          {error ? (
            <p role="alert" className="rounded-control bg-peligro-suave p-3 text-peligro">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            className={boton}
            disabled={enviando || dni.length < 7 || dato.trim() === ''}
          >
            {enviando ? t.enviando : t.enviar}
          </button>
          <button type="button" className={secundario} onClick={() => setPaso(1)}>
            {t.volver}
          </button>
        </form>
      ) : null}

      {paso === 3 ? (
        <section className="flex flex-col gap-4" aria-live="polite">
          <h1 className="text-2xl font-semibold">{t.listoTitulo}</h1>
          <p className="text-lg text-gris-700">{t.listoTexto}</p>
        </section>
      ) : null}
    </Marco>
  );
}

function Marco({
  children,
  encabezado,
}: {
  children: React.ReactNode;
  encabezado?: Datos['marca'];
}) {
  return (
    <div className="min-h-screen bg-gris-50">
      <header className="flex items-center gap-3 bg-principal px-4 py-3 text-sobre-principal">
        {encabezado?.logoUrl ? (
          <img src={encabezado.logoUrl} alt="" className="size-9 rounded bg-white p-0.5" />
        ) : null}
        <p className="text-base font-semibold">{encabezado?.nombre ?? ''}</p>
      </header>
      <main className="mx-auto max-w-md p-5">{children}</main>
    </div>
  );
}
