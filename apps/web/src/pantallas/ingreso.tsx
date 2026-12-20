import { construirTema } from '@plataforma/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { type CSSProperties, useMemo, useState } from 'react';
import { SelectorModo } from '../componentes/selector-modo';
import { Boton } from '../componentes/ui/boton';
import { Campo, Selector } from '../componentes/ui/campos';
import { Ilustracion } from '../componentes/ui/ilustracion';
import { Sello } from '../componentes/ui/sello';
import { mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { claveSesion } from '../lib/sesion';
import { modoEfectivo } from '../lib/tema';
import { t } from '../textos/es-ar';

type Org = {
  slug: string;
  nombre: string;
  colorPrincipal: string;
  colorAcento?: string;
  logoUrl: string | null;
};
type Usuario = { email: string; nombre: string; rol: string };

export function Ingreso() {
  const navegar = useNavigate();
  const cliente = useQueryClient();
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const orgs = useQuery({
    queryKey: ['dev-orgs'],
    queryFn: () => api<Org[]>('/dev/organizaciones'),
  });
  const usuarios = useQuery({
    queryKey: ['dev-usuarios', slug],
    queryFn: () => api<Usuario[]>(`/dev/usuarios?slug=${encodeURIComponent(slug)}`),
    enabled: slug !== '',
  });
  const org = orgs.data?.find((o) => o.slug === slug);

  // El riel se tiñe con la marca de la organización elegida, sin tocar el resto de la página.
  const tinta = useMemo(
    () =>
      org
        ? (construirTema(
            {
              colorPrincipal: org.colorPrincipal,
              colorAcento: org.colorAcento ?? org.colorPrincipal,
            },
            modoEfectivo(),
          ) as CSSProperties)
        : undefined,
    [org],
  );

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    try {
      await api('/dev/sesion', { cuerpo: { slug, email } });
      await cliente.invalidateQueries({ queryKey: claveSesion });
      await navegar({ to: '/' });
    } catch (e) {
      await mostrarError(e instanceof Error ? e.message : t.comun.errorGeneral);
    }
  }

  return (
    <div className="grid min-h-dvh bg-papel text-tinta lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      {/* Riel de marca */}
      <div
        style={tinta}
        className="grano relative flex min-h-56 flex-col justify-between overflow-hidden bg-principal p-8 text-sobre-principal transition-colors duration-300 lg:min-h-dvh lg:p-14"
      >
        <p className="folio text-sobre-principal/80">{t.ingreso.registro}</p>
        <Ilustracion
          nombre="ficha"
          tamano={360}
          className="pointer-events-none absolute -right-12 top-16 hidden text-sobre-principal opacity-[0.18] lg:block"
        />
        <div className="relative">
          <p
            key={org?.slug ?? 'producto'}
            className="animar-asentar font-display text-[clamp(2.5rem,6vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-balance"
          >
            {org?.nombre ?? t.ingreso.productoPorDefecto}
          </p>
          <p className="mt-4 hidden max-w-sm text-[15px] text-sobre-principal/85 lg:block">
            {t.ingreso.leyenda}
          </p>
        </div>
      </div>

      {/* Formulario sobre papel, sin tarjeta */}
      <main className="relative flex flex-col justify-center px-6 py-10 sm:px-14 lg:px-16">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-8">
          <SelectorModo />
        </div>
        <form onSubmit={entrar} className="flex w-full max-w-sm flex-col gap-6">
          <header className="doble-regla pb-4">
            <Sello tono="neutro" chico className="mb-3">
              {t.ingreso.etiquetaDesarrollo}
            </Sello>
            <h1 className="font-display text-[28px] leading-tight">{t.ingreso.titulo}</h1>
          </header>
          <Campo etiqueta={t.ingreso.organizacion}>
            <Selector
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setEmail('');
              }}
              required
            >
              <option value="" disabled>
                {t.ingreso.elegirOrganizacion}
              </option>
              {orgs.data?.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.nombre}
                </option>
              ))}
            </Selector>
          </Campo>
          <Campo etiqueta={t.ingreso.usuario}>
            <Selector
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!slug}
            >
              <option value="" disabled>
                {t.ingreso.elegirUsuario}
              </option>
              {usuarios.data?.map((u) => (
                <option key={u.email} value={u.email}>
                  {u.nombre} · {u.rol}
                </option>
              ))}
            </Selector>
          </Campo>
          <Boton type="submit" tamano="lg" disabled={!slug || !email} className="w-full">
            {t.ingreso.entrar}
          </Boton>
          <p className="text-xs text-tinta-suave">{t.ingreso.aviso}</p>
        </form>
      </main>
    </div>
  );
}
