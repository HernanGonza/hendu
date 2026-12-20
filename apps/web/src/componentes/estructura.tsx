import { useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, Outlet, useRouterState } from '@tanstack/react-router';
import { LogOut, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cerrarSesion, SesionProvider, useConsultaSesion, useSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { anchoLateral, CajonLateral, Lateral, useVariante } from './lateral';
import { type EnlaceNavegacion, useEnlaces } from './navegacion';
import { PaletaComandos } from './paleta-comandos';
import { SelectorModo, usePreferenciaModo } from './selector-modo';
import { Avatar } from './ui/avatar';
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

const ROLES: Record<string, string> = {
  admin: 'Administración',
  operadora: 'Operadora',
  suplente: 'Suplente',
  area: 'Área',
  comision: 'Comisión',
};

/** Ícono cuadrado de 36px del riel angosto (como los "espacios" de la referencia). */
const fichaRiel =
  'grid size-9 shrink-0 place-items-center rounded-control text-tinta-suave transition-colors hover:bg-papel-3 hover:text-tinta focus-visible:outline-principal-texto';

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
  const inicial = organizacion.nombre.trim().charAt(0).toUpperCase();

  return (
    <aside id="riel" aria-label={organizacion.nombre} className="hidden min-h-0 md:flex">
      {/* Riel angosto: espacio de la organización + utilidades */}
      <div className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-linea bg-papel py-3">
        <Link
          to="/"
          aria-label={organizacion.nombre}
          className="grid size-9 place-items-center overflow-hidden rounded-control bg-principal text-sm font-semibold text-sobre-principal shadow-[0_0_0_2px_var(--papel-2),0_0_0_3px_var(--color-principal)] focus-visible:outline-principal-texto"
        >
          {organizacion.logoUrl ? (
            <img
              src={organizacion.logoUrl}
              alt=""
              className="size-9 bg-papel object-contain p-0.5"
            />
          ) : (
            <span aria-hidden>{inicial}</span>
          )}
        </Link>
        <div className="mt-auto flex flex-col items-center gap-1">
          <Pista texto={t.shell.irA} atajo={t.shell.atajoPaleta} lado="derecha">
            <button
              type="button"
              onClick={abrirPaleta}
              aria-label={t.shell.irA}
              className={fichaRiel}
            >
              <Search className="size-[18px]" strokeWidth={1.5} aria-hidden />
            </button>
          </Pista>
          <Pista texto={`${t.modo.etiqueta}: ${t.modo[pref]}`} lado="derecha">
            <button
              type="button"
              onClick={siguiente}
              aria-label={`${t.modo.etiqueta}: ${t.modo[pref]}`}
              className={fichaRiel}
            >
              <IconoModo className="size-[18px]" strokeWidth={1.5} aria-hidden />
            </button>
          </Pista>
          {colapsado ? (
            <Pista texto={t.shell.expandir} atajo={t.shell.atajoColapsar} lado="derecha">
              <button
                type="button"
                onClick={alternar}
                aria-expanded={false}
                aria-controls="panel-nav"
                aria-label={t.shell.expandir}
                className={fichaRiel}
              >
                <PanelLeftOpen className="size-[18px]" strokeWidth={1.5} aria-hidden />
              </button>
            </Pista>
          ) : null}
        </div>
      </div>

      {/* Panel de navegación (colapsable) */}
      {colapsado ? null : (
        <div
          id="panel-nav"
          className="flex w-[240px] shrink-0 flex-col border-r border-linea bg-papel"
        >
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-linea px-4">
            <p
              className="min-w-0 flex-1 truncate text-sm font-semibold"
              title={organizacion.nombreProducto}
            >
              {organizacion.nombreProducto}
            </p>
            <button
              type="button"
              onClick={alternar}
              aria-expanded
              aria-controls="panel-nav"
              aria-label={t.shell.colapsar}
              title={`${t.shell.colapsar} (${t.shell.atajoColapsar})`}
              className="grid size-6 place-items-center rounded-control text-tinta-suave hover:bg-papel-3 hover:text-tinta focus-visible:outline-principal-texto"
            >
              <PanelLeftClose className="size-4" strokeWidth={1.5} aria-hidden />
            </button>
          </div>

          <nav
            aria-label={t.shell.navegacionPrincipal}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2"
          >
            {enlaces.map((e, i) => {
              const grupo = GRUPO_ATENCION.has(e.a) ? 'atencion' : 'gestion';
              const previo = enlaces[i - 1];
              const cambia =
                !previo || (GRUPO_ATENCION.has(previo.a) ? 'atencion' : 'gestion') !== grupo;
              return (
                <div key={e.a}>
                  {cambia ? (
                    <p className="px-5 pt-5 pb-2 text-[11px] font-medium tracking-[0.06em] text-tinta-suave uppercase">
                      {grupo === 'atencion' ? t.shell.grupoAtencion : t.shell.grupoGestion}
                    </p>
                  ) : null}
                  <Link
                    to={e.a}
                    className="riel-item relative mx-2 flex h-10 items-center gap-3 rounded-control px-3 text-tinta-suave transition-colors hover:bg-papel-3 hover:text-tinta focus-visible:-outline-offset-2 focus-visible:outline-principal-texto"
                  >
                    <e.icono className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                    <span className="truncate text-sm">{e.texto}</span>
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Tarjeta de usuario */}
          <div className="shrink-0 p-2">
            <div className="tarjeta flex items-center gap-2.5 p-2">
              <Avatar nombre={usuario.nombre} />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-medium" title={usuario.nombre}>
                  {usuario.nombre}
                </p>
                <p className="truncate text-[11px] text-tinta-suave">
                  {ROLES[usuario.rol] ?? usuario.rol}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void cerrarSesion(cliente)}
                aria-label={t.menu.salir}
                title={t.menu.salir}
                className="grid size-7 shrink-0 place-items-center rounded-control text-tinta-suave hover:bg-papel-3 hover:text-tinta focus-visible:outline-principal-texto"
              >
                <LogOut className="size-4" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

const GRUPO_ATENCION = new Set(['/bandeja', '/area', '/afiliados', '/avisos']);

function BarraSuperior({
  enlaces,
  abrirPaleta,
  cajon,
}: {
  enlaces: EnlaceNavegacion[];
  abrirPaleta: () => void;
  cajon: boolean;
}) {
  const { organizacion } = useSesion();
  const ruta = useRouterState({ select: (e) => e.location.pathname });
  const actual = enlaces.find((e) => ruta === e.a || ruta.startsWith(`${e.a}/`));
  return (
    <div className="flex h-16 shrink-0 items-center gap-3 px-4 pt-3 @container md:px-6">
      {cajon ? (
        <CajonLateral />
      ) : (
        <span className="md:hidden">
          <CajonLateral />
        </span>
      )}
      <nav aria-label={t.shell.migas} className="flex min-w-0 items-center gap-2 text-sm">
        <span className="hidden truncate text-tinta-suave lg:inline">{organizacion.nombre}</span>
        <span aria-hidden className="hidden text-tinta-suave lg:inline">
          /
        </span>
        <span className="truncate font-semibold tracking-tight text-tinta">
          {actual?.texto ?? organizacion.nombreProducto}
        </span>
      </nav>
      <SelectorModo className="order-last" />
      <button
        type="button"
        onClick={abrirPaleta}
        className="pozo ml-auto flex h-10 w-full max-w-72 items-center gap-2 px-3.5 text-sm text-tinta-suave transition-colors hover:bg-papel-2 hover:text-tinta max-md:max-w-10 max-md:justify-center max-md:px-0"
      >
        <Search className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
        <span className="max-md:sr-only">{t.shell.buscar}</span>
        <span className="kbd ml-auto max-md:hidden">{t.shell.atajoPaleta}</span>
      </button>
    </div>
  );
}

function Marco() {
  const [paleta, setPaleta] = useState(false);
  const { colapsado, alternar } = useRielColapsado();
  const { variante } = useVariante();
  // El contenido se reubica de una sola vez y se desliza con `transform` (barato), en lugar de
  // animar el ancho de la columna, que obligaría a recalcular toda la pantalla en cada fotograma.
  const contenidoRef = useRef<HTMLDivElement>(null);
  const anchoPrevio = useRef(anchoLateral(variante, colapsado));
  useLayoutEffect(() => {
    const nuevo = anchoLateral(variante, colapsado);
    const delta = anchoPrevio.current - nuevo;
    anchoPrevio.current = nuevo;
    if (delta === 0 || window.matchMedia('(max-width: 767px)').matches) return;
    contenidoRef.current?.animate(
      [{ transform: `translateX(${delta}px)` }, { transform: 'translateX(0)' }],
      { duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    );
  }, [variante, colapsado]);
  const ruta = useRouterState({ select: (e) => e.location.pathname });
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
      style={{ '--riel': `${anchoLateral(variante, colapsado)}px` } as CSSProperties}
      className="relative grid h-dvh w-full grid-cols-1 grid-rows-1 overflow-hidden bg-papel md:grid-cols-[var(--riel)_minmax(0,1fr)] md:grid-rows-1"
    >
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-papel focus:p-2 focus:text-tinta"
      >
        {t.shell.saltar}
      </a>
      {variante === 'doble' ? (
        <Riel colapsado={colapsado} alternar={alternar} abrirPaleta={() => setPaleta(true)} />
      ) : (
        <Lateral variante={variante} colapsado={colapsado} alternar={alternar} />
      )}
      <div
        ref={contenidoRef}
        className="flex min-h-0 min-w-0 flex-col md:col-start-2 md:row-start-1 max-md:row-start-1"
      >
        <BarraSuperior
          enlaces={enlaces}
          abrirPaleta={() => setPaleta(true)}
          cajon={variante === 'cajon'}
        />
        <main id="contenido" className="@container relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <motion.div
            key={ruta.split('/')[1] ?? ''}
            className="h-full w-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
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
