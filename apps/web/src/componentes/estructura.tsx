import { useQueryClient } from '@tanstack/react-query';
import { Link, Navigate, Outlet } from '@tanstack/react-router';
import { BarChart3, Inbox, LogOut, Megaphone, Settings, Users } from 'lucide-react';
import { useEtiquetas } from '../lib/etiquetas';
import { cerrarSesion, SesionProvider, useConsultaSesion, useSesion } from '../lib/sesion';
import { t } from '../textos/es-ar';
import { Boton } from './ui/boton';

function Barra() {
  const { usuario, organizacion } = useSesion();
  const cliente = useQueryClient();
  const et = useEtiquetas();
  const atencion = ['admin', 'operadora', 'suplente'].includes(usuario.rol);
  const enlaces = [
    usuario.rol === 'area' && { a: '/area', texto: 'Mi área', icono: Inbox },
    atencion && { a: '/bandeja', texto: t.menu.bandeja, icono: Inbox },
    atencion && { a: '/afiliados', texto: et.capitalizar(et.afiliados), icono: Users },
    ['admin', 'operadora'].includes(usuario.rol) && {
      a: '/avisos',
      texto: t.menu.avisos,
      icono: Megaphone,
    },
    ['admin', 'operadora', 'suplente', 'comision'].includes(usuario.rol) && {
      a: '/indicadores',
      texto: t.menu.indicadores,
      icono: BarChart3,
    },
    usuario.rol === 'admin' && {
      a: '/configuracion',
      texto: t.menu.configuracion,
      icono: Settings,
    },
  ].filter((x): x is { a: string; texto: string; icono: typeof Inbox } => x !== false);
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 bg-principal px-4 text-sobre-principal">
      {organizacion.logoUrl ? (
        <img src={organizacion.logoUrl} alt="" className="size-8 rounded bg-white p-0.5" />
      ) : null}
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-semibold">{organizacion.nombre}</p>
        <p className="truncate text-xs opacity-80">{organizacion.nombreProducto}</p>
      </div>
      <nav className="ml-6 flex items-center gap-1" aria-label="Principal">
        {enlaces.map((e) => (
          <Link
            key={e.a}
            to={e.a}
            className="flex items-center gap-2 rounded-control px-3 py-1.5 text-sm hover:bg-white/15 [&.active]:bg-white/20"
          >
            <e.icono className="size-4" aria-hidden />
            {e.texto}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-3 text-sm">
        <span className="hidden sm:inline">{usuario.nombre}</span>
        <Boton
          variante="fantasma"
          tamano="sm"
          className="text-sobre-principal hover:bg-white/15"
          onClick={() => void cerrarSesion(cliente)}
        >
          <LogOut className="size-4" aria-hidden />
          {t.menu.salir}
        </Boton>
      </div>
    </header>
  );
}

export function Estructura() {
  const sesion = useConsultaSesion();
  if (sesion.isPending) return <p className="p-8 text-gris-600">{t.comun.cargando}</p>;
  if (!sesion.data) return <Navigate to="/ingreso" />;
  return (
    <SesionProvider datos={sesion.data}>
      <div className="flex h-screen flex-col">
        <Barra />
        <main className="min-h-0 flex-1">
          <Outlet />
        </main>
      </div>
    </SesionProvider>
  );
}
