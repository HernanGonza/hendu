import express from 'express';

export function crearApp() {
  const app = express();
  app.disable('x-powered-by');
  app.get('/salud', (_pedido, respuesta) => {
    respuesta.json({ estado: 'ok' });
  });
  return app;
}
