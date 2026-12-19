import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router';
import { Estructura } from './componentes/estructura';
import { Afiliados } from './pantallas/afiliados';
import { PanelArea } from './pantallas/area';
import { Avisos } from './pantallas/avisos';
import { Bandeja } from './pantallas/bandeja';
import { Configuracion } from './pantallas/configuracion';
import { Indicadores } from './pantallas/indicadores';
import { Ingreso } from './pantallas/ingreso';
import { Inicio } from './pantallas/inicio';
import { Simulador } from './pantallas/simulador';
import { Temas } from './pantallas/temas';

const raiz = createRootRoute({ component: Outlet });

const ingreso = createRoute({ getParentRoute: () => raiz, path: '/ingreso', component: Ingreso });
const simulador = createRoute({
  getParentRoute: () => raiz,
  path: '/dev/simulador',
  component: Simulador,
});
const temas = createRoute({ getParentRoute: () => raiz, path: '/dev/temas', component: Temas });

const panel = createRoute({ getParentRoute: () => raiz, id: 'panel', component: Estructura });
const inicio = createRoute({ getParentRoute: () => panel, path: '/', component: Inicio });
const area = createRoute({ getParentRoute: () => panel, path: '/area', component: PanelArea });
const bandeja = createRoute({ getParentRoute: () => panel, path: '/bandeja', component: Bandeja });
const afiliados = createRoute({
  getParentRoute: () => panel,
  path: '/afiliados',
  component: Afiliados,
});
const afiliado = createRoute({
  getParentRoute: () => panel,
  path: '/afiliados/$id',
  component: Afiliados,
});
const avisos = createRoute({ getParentRoute: () => panel, path: '/avisos', component: Avisos });
const indicadores = createRoute({
  getParentRoute: () => panel,
  path: '/indicadores',
  component: Indicadores,
});
const configuracion = createRoute({
  getParentRoute: () => panel,
  path: '/configuracion',
  component: Configuracion,
});
const conversacion = createRoute({
  getParentRoute: () => panel,
  path: '/bandeja/$id',
  component: Bandeja,
});

const arbol = raiz.addChildren([
  ingreso,
  simulador,
  temas,
  panel.addChildren([
    inicio,
    area,
    bandeja,
    conversacion,
    afiliados,
    afiliado,
    avisos,
    indicadores,
    configuracion,
  ]),
]);

export const router = createRouter({ routeTree: arbol });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
