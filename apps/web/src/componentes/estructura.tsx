import { useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, Outlet } from '@tanstack/react-router';
import {
  Ellipsis,
  LogOut,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { cn } from '../lib/clases';
import { cerrarSesion, SesionProvider, useConsultaSesion, useSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { type EnlaceNavegacion, useEnlaces } from './navegacion';
import { PaletaComandos } from './paleta-comandos';
import { SelectorModo, usePreferenciaModo } from './selector-modo';
import { Avatar } from './ui/avatar';
import { Hoja } from './ui/dialogo';
import { Esqueleto, EstadoError } from './ui/estados';
import { Pista } from './ui/pista';

/*
 * ── Cómo usan el shell las pantallas ─────────────────────────────────────────────────────────
 * El shell ocupa el 100% del viewport (h-dvh, sin scroll de página). `<main id="contenido">` es un
 * contenedor de consultas (`@container`) que mide el espacio REAL junto al riel, abierto o cerrado.
 * Cada pantalla debe:
 *   1. Llenar la región: raíz con `h-full w-full` (sin max-w ni mx-auto) y manejar su propio
 *      scroll interno (`overflow-auto` en la columna que lo necesite; nunca en la página).
 *   2. Redistribuirse por el ancho del contenedor, no del viewport: variantes `@md:`, `@2xl:`,
 *      `@4xl:`, `@6xl:` de Tailwind (p. ej. `grid @2xl:grid-cols-2 @6xl:grid-cols-[22rem_1fr_20rem]`)
 *      o grillas fluidas `grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))]`.
 *      Los breakpoints del viewport (`md:`) solo para decidir cosas del shell.
 *   3. En móvil (<768px) no hay riel: hay una barra inferior de 56px + safe-area. Evitar scroll
 *      horizontal desde 320px y usar objetivos táctiles ≥44px.
 * El ancho del riel (56px colapsado / 240px expandido) se publica en `--riel` por si hace falta.
 */

const CLAVE_RIEL = 'riel-colapsado';
const ICONO_MODO = { sistema: Monitor, claro: Sun, oscuro: Moon } as const;

function useRielColapsado() {
  const [colapsado, setColapsado] = useState(() => {
    const guardado = localStorage.getItem(CLAVE_RIEL);
    // Sin preferencia guardada: pantallas medianas arrancan colapsadas.
    return guardado === null ? window.innerWidth < 1280 : guardado === '1';
  });
  const alternar = () =>
    setColapsado((c) => {
      localStorage.setItem(CLAVE_RIEL, c ? '0' : '1');
      return !c;
    });
  return { colapsado, alternar };
}

// Botón cuadrado del riel: sobre la tinta de marca, con foco claro.
const botonRiel =
  'flex h-10 items-center gap-3 rounded-control text-sobre-principal/80 transition-colors hover:bg-sobre-principal/15 hover:text-sobre-principal focus-visible:outline-sobre-principal';

// Con el riel colapsado, cada control lleva su pista (tooltip); expandido, la etiqueta es visible.
function ConPista({
  activo,
  texto,
  atajo,
  children,
}: {
  activo: boolean;
  texto: string;
  atajo?: string;
  children: ReactNode;
}) {
  if (!activo) return <>{children}</>;
  return (
    <Pista texto={texto} atajo={atajo} className="w-full">
      {children}
    </Pista>
  );
}

function Riel({
  colapsado,
  alternar,
  abrirPaleta,
}: {
  colapsado: boolean;
  alternar: () => void;
  abrirPaleta: () => void;
}) {
  const { usuario, organizacion } = useSesion();
  const cliente = useQueryClient();
  const enlaces = useEnlaces();
  const { pref, siguiente } = usePreferenciaModo();
  const IconoModo = ICONO_MODO[pref];
  const etiqueta = (txt: string) =>
    colapsado ? <span className="sr-only">{txt}</span> : <span className="truncate">{txt}</span>;

  return (
    <aside
      id="riel"
      aria-label={organizacion.nombre}
      className="grano hidden min-h-0 flex-col overflow-hidden bg-principal text-sobre-principal md:flex"
    >
      <div
        className={cn(
          'flex h-14 shrink-0 items-center',
          colapsado ? 'justify-center' : 'gap-3 px-3.5',
        )}
      >
        <Link
          to="/"
          aria-label={organizacion.nombre}
          className="grid size-8 shrink-0 place-items-center focus-visible:outline-sobre-principal"
        >
          {organizacion.logoUrl ? (
            <img
              src={organizacion.logoUrl}
              alt=""
              className="size-8 bg-papel object-contain p-0.5"
            />
          ) : (
            <span
              aria-hidden
              className="grid size-8 place-items-center border-[1.5px] border-sobre-principal font-display text-lg leading-none"
            >
              {organizacion.nombre.trim().charAt(0).toUpperCase()}
            </span>
          )}
        </Link>
        {colapsado ? null : (
          <p
            className="line-clamp-2 min-w-0 flex-1 font-display text-lg leading-[1.1] tracking-tight"
            title={organizacion.nombreProducto}
          >
            {organizacion.nombreProducto}
          </p>
        )}
      </div>

      <nav
        aria-label={t.shell.navegacionPrincipal}
        className="flex flex-col border-t border-sobre-principal/25 py-2"
      >
        {enlaces.map((e) => (
          <ConPista key={e.a} activo={colapsado} texto={e.texto}>
            <Link
              to={e.a}
              aria-label={e.texto}
              className={cn(
                'relative flex h-11 w-full items-center text-sobre-principal/75 transition-colors hover:bg-sobre-principal/10 hover:text-sobre-principal',
                colapsado ? 'justify-center' : 'gap-3 px-[18px]',
                'focus-visible:-outline-offset-4 focus-visible:outline-sobre-principal',
                // ruta activa: barra de 3px a la izquierda, sin fondo
                "[&.active]:font-medium [&.active]:text-sobre-principal [&.active]:after:absolute [&.active]:after:inset-y-1.5 [&.active]:after:left-0 [&.active]:after:w-[3px] [&.active]:after:bg-sobre-principal [&.active]:after:content-['']",
              )}
            >
              <e.icono className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
              {colapsado ? null : <span className="truncate text-sm">{e.texto}</span>}
            </Link>
          </ConPista>
        ))}
      </nav>

      {/* nombre del producto vertical, como el lomo de un libro (solo colapsado) */}
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden py-3">
        {colapsado ? (
          <p
            className="max-h-full rotate-180 truncate font-display text-lg tracking-tight text-sobre-principal/90 [writing-mode:vertical-rl]"
            title={organizacion.nombreProducto}
          >
            {organizacion.nombreProducto}
          </p>
        ) : null}
      </div>

      <div
        className={cn(
          'flex shrink-0 flex-col gap-1 border-t border-sobre-principal/25 py-2',
          colapsado ? 'items-center px-0' : 'px-2',
        )}
      >
        <ConPista activo={colapsado} texto={t.shell.irA} atajo={t.shell.atajoPaleta}>
          <button
            type="button"
            onClick={abrirPaleta}
            aria-label={t.shell.irA}
            className={cn(botonRiel, colapsado ? 'w-full justify-center' : 'w-full px-2.5')}
          >
            <Search className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
            {colapsado ? null : (
              <>
                <span className="truncate text-sm">{t.shell.irA}</span>
                <span className="ml-auto font-mono text-[11px] opacity-70">
                  {t.shell.atajoPaleta}
                </span>
              </>
            )}
          </button>
        </ConPista>
        {colapsado ? (
          <button
            type="button"
            onClick={siguiente}
            aria-label={`${t.modo.etiqueta}: ${t.modo[pref]}`}
            className={cn(botonRiel, 'w-full justify-center')}
          >
            <IconoModo className="size-5" strokeWidth={1.5} aria-hidden />
          </button>
        ) : (
          <SelectorModo sobreMarca lado="arriba" className="px-1" />
        )}
        <ConPista activo={colapsado} texto={usuario.nombre}>
          <div
            className={cn(
              'flex w-full items-center gap-2.5 py-1',
              colapsado ? 'justify-center' : 'px-2',
            )}
          >
            <Avatar nombre={usuario.nombre} />
            {colapsado ? null : (
              <span className="min-w-0 truncate text-sm" title={usuario.nombre}>
                {usuario.nombre}
              </span>
            )}
          </div>
        </ConPista>
        <ConPista activo={colapsado} texto={t.menu.salir}>
          <button
            type="button"
            onClick={() => void cerrarSesion(cliente)}
            aria-label={t.menu.salir}
            className={cn(botonRiel, colapsado ? 'w-full justify-center' : 'w-full px-2.5')}
          >
            <LogOut className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
            {colapsado ? null : <span className="text-sm">{t.menu.salir}</span>}
          </button>
        </ConPista>
        <ConPista
          activo={colapsado}
          texto={colapsado ? t.shell.expandir : t.shell.colapsar}
          atajo={t.shell.atajoColapsar}
        >
          <button
            type="button"
            onClick={alternar}
            aria-expanded={!colapsado}
            aria-controls="riel"
            aria-label={colapsado ? t.shell.expandir : t.shell.colapsar}
            className={cn(
              botonRiel,
              'border-t border-sobre-principal/25 rounded-none',
              colapsado ? 'w-full justify-center' : 'w-full px-2.5',
            )}
          >
            {colapsado ? (
              <PanelLeftOpen className="size-5" strokeWidth={1.5} aria-hidden />
            ) : (
              <>
                <PanelLeftClose className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
                <span className="truncate text-sm">{t.shell.colapsar}</span>
              </>
            )}
          </button>
        </ConPista>
      </div>
    </aside>
  );
}

const itemMovil =
  'relative flex h-14 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] text-sobre-principal/80 hover:text-sobre-principal focus-visible:-outline-offset-4 focus-visible:outline-sobre-principal';

// Barra inferior móvil: las 4 secciones principales y "Más" (hoja con el resto).
function BarraMovil({ enlaces }: { enlaces: EnlaceNavegacion[] }) {
  const { usuario } = useSesion();
  const cliente = useQueryClient();
  const [mas, setMas] = useState(false);
  const exceso = enlaces.length > 5;
  const visibles = exceso ? enlaces.slice(0, 4) : enlaces;
  const resto = exceso ? enlaces.slice(4) : [];
  return (
    <>
      <nav
        aria-label={t.shell.navegacionPrincipal}
        className="grano flex shrink-0 items-stretch bg-principal pb-[env(safe-area-inset-bottom)] text-sobre-principal md:hidden"
      >
        {visibles.map((e) => (
          <Link
            key={e.a}
            to={e.a}
            className={cn(
              itemMovil,
              "[&.active]:text-sobre-principal [&.active]:after:absolute [&.active]:after:inset-x-3 [&.active]:after:top-0 [&.active]:after:h-[3px] [&.active]:after:bg-sobre-principal [&.active]:after:content-['']",
            )}
          >
            <e.icono className="size-5" strokeWidth={1.5} aria-hidden />
            <span className="max-w-full truncate px-1">{e.texto}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setMas(true)} className={itemMovil}>
          <Ellipsis className="size-5" strokeWidth={1.5} aria-hidden />
          <span>{t.shell.mas}</span>
        </button>
      </nav>
      <Hoja
        abierto={mas}
        alCambiar={setMas}
        titulo={t.shell.masTitulo}
        descripcion={t.shell.masDescripcion}
      >
        <div className="flex flex-col gap-6 pb-[env(safe-area-inset-bottom)]">
          {resto.length > 0 ? (
            <ul className="flex flex-col border-y border-linea">
              {resto.map((e) => (
                <li key={e.a} className="border-b border-linea last:border-b-0">
                  <Link
                    to={e.a}
                    onClick={() => setMas(false)}
                    className="flex h-12 items-center gap-3 text-[15px] [&.active]:font-semibold [&.active]:text-principal-texto"
                  >
                    <e.icono className="size-5" strokeWidth={1.5} aria-hidden />
                    {e.texto}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex items-center justify-between gap-4">
            <span className="folio">{t.modo.etiqueta}</span>
            <SelectorModo className="[&_button]:size-11" />
          </div>
          <div className="flex items-center gap-3">
            <Avatar nombre={usuario.nombre} />
            <span className="min-w-0 flex-1 truncate text-sm">{usuario.nombre}</span>
            <button
              type="button"
              onClick={() => void cerrarSesion(cliente)}
              className="flex h-11 items-center gap-2 border border-tinta px-3 text-sm font-medium"
            >
              <LogOut className="size-4" strokeWidth={1.5} aria-hidden />
              {t.menu.salir}
            </button>
          </div>
        </div>
      </Hoja>
    </>
  );
}

function Marco() {
  const [paleta, setPaleta] = useState(false);
  const { colapsado, alternar } = useRielColapsado();
  const cliente = useQueryClient();
  const enlaces = useEnlaces();
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'k') {
        e.preventDefault();
        setPaleta((a) => !a);
      } else if (k === 'b') {
        e.preventDefault();
        alternar();
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  });
  return (
    <div
      style={{ '--riel': colapsado ? '56px' : '240px' } as CSSProperties}
      className="relative grid h-dvh w-full grid-cols-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-papel transition-[grid-template-columns] duration-150 ease-out md:grid-cols-[var(--riel)_minmax(0,1fr)] md:grid-rows-1"
    >
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-papel focus:p-2 focus:text-tinta"
      >
        {t.shell.saltar}
      </a>
      <Riel colapsado={colapsado} alternar={alternar} abrirPaleta={() => setPaleta(true)} />
      <main
        id="contenido"
        className="@container relative h-full min-h-0 min-w-0 overflow-hidden md:col-start-2 md:row-start-1 max-md:row-start-1"
      >
        <Outlet />
      </main>
      <BarraMovil enlaces={enlaces} />
      <PaletaComandos
        abierta={paleta}
        alCambiar={setPaleta}
        enlaces={enlaces}
        alCerrarSesion={() => void cerrarSesion(cliente)}
        alAlternarRiel={alternar}
      />
    </div>
  );
}

function Cargando() {
  return (
    <div className="flex h-dvh bg-papel" aria-busy>
      <div className="hidden w-14 shrink-0 bg-principal md:block" />
      <div className="min-w-0 flex-1 space-y-6 p-6">
        <Esqueleto className="h-7 w-64" />
        <Esqueleto lineas={4} />
      </div>
    </div>
  );
}

export function Estructura() {
  const sesion = useConsultaSesion();
  if (sesion.isPending) return <Cargando />;
  if (sesion.isError)
    return (
      <div className="h-dvh bg-papel">
        <EstadoError alReintentar={() => void sesion.refetch()} />
      </div>
    );
  if (!sesion.data) return <Navigate to="/ingreso" />;
  return (
    <SesionProvider datos={sesion.data}>
      <Marco />
    </SesionProvider>
  );
}
