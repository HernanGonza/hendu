import { useQueryClient } from '@tanstack/react-query';
import { Link, useRouterState } from '@tanstack/react-router';
import { LayoutPanelLeft, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Drawer } from 'vaul';
import { cn } from '../lib/clases';
import { cerrarSesion, useSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { useEnlaces } from './navegacion';
import { Avatar } from './ui/avatar';

/**
 * Variantes de barra lateral para elegir (inspiradas en shadcn/ui Sidebar, MUI mini variant,
 * Ant Design Sider y el cajón de Kokonut UI). Se cambian con el botón de la barra superior.
 */
export const VARIANTES = [
  { id: 'doble', nombre: 'Doble riel' },
  { id: 'iconos', nombre: 'Colapsable a íconos' },
  { id: 'mini', nombre: 'Mini con hover' },
  { id: 'compacta', nombre: 'Compacta fija' },
  { id: 'cajon', nombre: 'Cajón' },
] as const;
export type Variante = (typeof VARIANTES)[number]['id'];

const CLAVE = 'lateral-variante';
const oyentes = new Set<() => void>();
const leer = (): Variante => 'iconos';
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export function useVariante() {
  const variante = useSyncExternalStore(suscribir, leer);
  const siguiente = () => {
    const i = VARIANTES.findIndex((x) => x.id === variante);
    localStorage.setItem(
      CLAVE,
      (VARIANTES[(i + 1) % VARIANTES.length] as (typeof VARIANTES)[number]).id,
    );
    for (const o of oyentes) o();
  };
  return { variante, siguiente };
}

export const anchoLateral = (v: Variante, colapsado: boolean) =>
  v === 'doble'
    ? colapsado
      ? 56
      : 272
    : v === 'iconos'
      ? colapsado
        ? 96
        : 288
      : v === 'mini'
        ? 96
        : v === 'compacta'
          ? 256
          : 0;

export function BotonVariante() {
  const { variante, siguiente } = useVariante();
  const nombre = VARIANTES.find((x) => x.id === variante)?.nombre;
  return (
    <button
      type="button"
      onClick={siguiente}
      title={`Barra lateral: ${nombre}. Clic para cambiar`}
      className="tecla inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-[12px] font-medium focus-visible:outline-principal-texto"
    >
      <LayoutPanelLeft className="size-4" strokeWidth={1.5} aria-hidden />
      <span className="max-lg:sr-only">{nombre}</span>
    </button>
  );
}

// Los textos siempre están montados: al colapsar se recortan (ancho máximo + opacidad) sin reacomodarse.
// Al colapsar el texto se desvanece primero y el ancho cierra después; al expandir, al revés.
const revelar = (expandida: boolean) =>
  cn(
    'overflow-hidden whitespace-nowrap ease-[cubic-bezier(0.32,0.72,0,1)] [transition-property:max-width,margin,opacity]',
    expandida
      ? '[transition-duration:320ms,320ms,200ms] [transition-delay:0ms,0ms,120ms]'
      : '[transition-duration:320ms,320ms,110ms] [transition-delay:0ms,0ms,0ms]',
  );

function Lista({ expandida, alNavegar }: { expandida: boolean; alNavegar?: () => void }) {
  const enlaces = useEnlaces();
  const ruta = useRouterState({ select: (e) => e.location.pathname });
  return (
    <nav aria-label={t.shell.navegacionPrincipal} className="flex flex-col gap-1 px-3">
      {enlaces.map((e) => {
        const activo = ruta === e.a || ruta.startsWith(`${e.a}/`);
        return (
          <Link
            key={e.a}
            to={e.a}
            onClick={alNavegar}
            aria-label={expandida ? undefined : e.texto}
            className={cn(
              'group/nav relative flex h-11 items-center rounded-control pl-[14px] text-[14px] transition-colors focus-visible:outline-principal-texto',
              activo ? 'text-tinta' : 'text-tinta-suave hover:text-tinta',
            )}
          >
            {activo ? (
              <motion.span
                layoutId="nav-activo"
                layout="position"
                className="absolute inset-0 rounded-control bg-papel-2 shadow-[0_1px_2px_oklch(0.25_0.03_260/0.08),0_6px_16px_-8px_oklch(0.25_0.03_260/0.25)] ring-1 ring-linea"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            ) : null}
            <e.icono
              className={cn('relative size-5 shrink-0', activo && 'text-principal-texto')}
              strokeWidth={1.6}
              aria-hidden
            />
            <span
              className={cn(
                'relative font-medium',
                revelar(expandida),
                expandida ? 'ml-3 max-w-[9rem] opacity-100' : 'ml-0 max-w-0 opacity-0',
              )}
            >
              {e.texto}
            </span>
            {expandida ? null : (
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg bg-tinta px-2.5 py-1.5 text-xs font-medium text-papel opacity-0 shadow-lg transition-all duration-150 group-hover/nav:translate-x-0 group-hover/nav:opacity-100 group-focus-visible/nav:translate-x-0 group-focus-visible/nav:opacity-100"
              >
                {e.texto}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function Pie({ expandida }: { expandida: boolean }) {
  const { usuario } = useSesion();
  const cliente = useQueryClient();
  return (
    <div
      className={cn(
        'm-3 flex items-center rounded-control bg-papel-3 p-2',
        expandida ? 'flex-row' : 'flex-col gap-1',
      )}
    >
      <Avatar nombre={usuario.nombre} />
      <span
        className={cn(
          'text-[13px] leading-tight font-medium',
          revelar(expandida),
          expandida ? 'mx-3 max-w-[7rem] flex-1 opacity-100' : 'mx-0 h-0 max-w-0 opacity-0',
        )}
      >
        <span className="block w-[7rem] whitespace-normal break-words">{usuario.nombre}</span>
      </span>
      <button
        type="button"
        onClick={() => void cerrarSesion(cliente)}
        aria-label={t.menu.salir}
        title={t.menu.salir}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-tinta-suave transition-colors hover:bg-papel-2 hover:text-tinta"
      >
        <LogOut className="size-4" strokeWidth={1.6} aria-hidden />
      </button>
    </div>
  );
}

function Cabecera({ expandida, accion }: { expandida: boolean; accion?: React.ReactNode }) {
  const { organizacion } = useSesion();
  return (
    <div className="flex h-16 shrink-0 items-center pl-[18px]">
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-principal text-sm font-semibold text-sobre-principal shadow-[0_6px_16px_-6px_color-mix(in_oklab,var(--color-principal)_70%,transparent)]">
        {organizacion.nombre.trim().charAt(0).toUpperCase()}
      </span>
      <div
        className={cn(
          'flex items-center gap-2',
          revelar(expandida),
          expandida ? 'ml-3 max-w-[11.5rem] opacity-100' : 'ml-0 max-w-0 opacity-0',
        )}
      >
        <span className="w-[7.75rem] shrink-0 whitespace-normal break-words text-[15px] leading-tight font-semibold tracking-tight">
          {organizacion.nombreProducto}
        </span>
        {accion}
      </div>
    </div>
  );
}

/** Barra lateral flotante (tarjeta con sombra) para todas las variantes menos "doble". */
export function Lateral({
  variante,
  colapsado,
  alternar,
}: {
  variante: Exclude<Variante, 'doble'>;
  colapsado: boolean;
  alternar: () => void;
}) {
  const [hover, setHover] = useState(false);
  if (variante === 'cajon') return null;
  const expandida =
    variante === 'compacta' ||
    (variante === 'iconos' && !colapsado) ||
    (variante === 'mini' && hover);
  const ancho =
    variante === 'iconos'
      ? cn(
          'transition-[width] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)]',
          expandida ? 'w-[264px]' : 'w-[72px]',
        )
      : '';
  const tarjeta =
    'flex h-full min-h-0 flex-col rounded-[24px] border border-linea bg-papel-2 shadow-[0_1px_2px_oklch(0.25_0.03_260/0.04),0_16px_40px_-20px_oklch(0.25_0.03_260/0.22)]';
  const contenido = (
    <>
      <Cabecera
        expandida={expandida}
        accion={
          variante === 'iconos' ? (
            <button
              type="button"
              onClick={alternar}
              aria-label={t.shell.colapsar}
              tabIndex={expandida ? 0 : -1}
              aria-hidden={expandida ? undefined : true}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-tinta-suave transition-colors hover:bg-papel-3 hover:text-tinta"
            >
              <PanelLeftClose className="size-4" strokeWidth={1.6} aria-hidden />
            </button>
          ) : null
        }
      />
      {variante === 'iconos' && !expandida ? (
        <button
          type="button"
          onClick={alternar}
          aria-label={t.shell.expandir}
          className="mx-auto mt-1 grid size-9 place-items-center rounded-lg text-tinta-suave transition-colors hover:bg-papel-3 hover:text-tinta"
        >
          <PanelLeftOpen className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      ) : null}
      <div
        className={cn('min-h-0 flex-1 py-2', expandida ? 'overflow-y-auto' : 'overflow-visible')}
      >
        <Lista expandida={expandida} />
      </div>
      <Pie expandida={expandida} />
    </>
  );
  if (variante === 'mini')
    return (
      <aside
        id="riel"
        className="relative hidden w-24 p-3 md:block"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
      >
        <div
          className={cn(
            tarjeta,
            'absolute top-3 bottom-3 left-3 z-30 transition-[width] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)]',
            hover ? 'w-60' : 'w-[72px]',
          )}
        >
          {contenido}
        </div>
      </aside>
    );
  return (
    <aside id="riel" className="relative z-20 hidden p-3 md:block">
      <div className={cn(tarjeta, ancho)}>{contenido}</div>
    </aside>
  );
}

/** Botón de menú + cajón lateral (vaul, como el cajón de Kokonut UI) para la variante "cajón". */
export function CajonLateral() {
  const [abierto, setAbierto] = useState(false);
  const { organizacion } = useSesion();
  useEffect(() => {
    const f = () => setAbierto(false);
    window.addEventListener('popstate', f);
    return () => window.removeEventListener('popstate', f);
  }, []);
  return (
    <Drawer.Root open={abierto} onOpenChange={setAbierto} direction="left">
      <Drawer.Trigger
        aria-label="Abrir menú"
        className="pozo grid size-10 shrink-0 place-items-center text-tinta transition-colors hover:bg-papel-2 focus-visible:outline-principal-texto"
      >
        <Menu className="size-5" strokeWidth={1.6} aria-hidden />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Drawer.Content className="fixed inset-y-3 left-3 z-50 flex w-72 max-w-[85vw] flex-col rounded-[24px] border border-linea bg-papel-2 text-tinta outline-none">
          <Drawer.Title className="sr-only">{organizacion.nombre}</Drawer.Title>
          <Drawer.Description className="sr-only">{t.shell.navegacionPrincipal}</Drawer.Description>
          <Cabecera expandida />
          <div className="min-h-0 flex-1 overflow-y-auto py-3">
            <Lista expandida alNavegar={() => setAbierto(false)} />
          </div>
          <Pie expandida />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
