import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { MotionConfig } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './estilos.css';
import { Confirmador } from './componentes/ui/confirmador';
import { Toaster } from './componentes/ui/notificaciones';
import { aplicarNeutro } from './lib/tema';
import { router } from './rutas';

aplicarNeutro();

const cliente = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Falta #raiz');
createRoot(raiz).render(
  <StrictMode>
    <QueryClientProvider client={cliente}>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
        <Toaster />
        <Confirmador />
      </MotionConfig>
    </QueryClientProvider>
  </StrictMode>,
);
