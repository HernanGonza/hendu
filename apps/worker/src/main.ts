import { crearAcceso } from '@plataforma/db';
import { crearAccesoPlataforma } from '@plataforma/db/plataforma';
import { cargarEntorno, crearLogger } from '@plataforma/shared';
import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import nodemailer from 'nodemailer';
import {
  ejecutarTrabajo,
  type NombreTrabajo,
  organizacionesActivas,
  TRABAJOS,
} from './planificador';

const entorno = cargarEntorno();
const logger = crearLogger('worker');

if (entorno.NODE_ENV === 'production') {
  throw new Error('El worker no arranca en producción hasta integrar la autenticación con TOTP.');
}
const { VALKEY_URL, APP_DATABASE_URL, PLATAFORMA_DATABASE_URL } = {
  ...entorno,
  PLATAFORMA_DATABASE_URL: process.env.PLATAFORMA_DATABASE_URL,
};
if (!VALKEY_URL || !APP_DATABASE_URL || !PLATAFORMA_DATABASE_URL) {
  throw new Error('Faltan VALKEY_URL, APP_DATABASE_URL o PLATAFORMA_DATABASE_URL');
}

const transporte = nodemailer.createTransport({ host: entorno.SMTP_HOST, port: entorno.SMTP_PORT });
const dependencias = {
  acceso: crearAcceso(APP_DATABASE_URL, 4),
  ahora: () => new Date(),
  urlPanel: entorno.WEB_URL,
  correo: async (m: { para: string; asunto: string; texto: string }) => {
    await transporte.sendMail({
      from: `${entorno.APP_NAME} <no-responder@localhost>`,
      to: m.para,
      subject: m.asunto,
      text: m.texto,
    });
  },
};
const plataforma = crearAccesoPlataforma(PLATAFORMA_DATABASE_URL);

const conexion = new Redis(VALKEY_URL, { maxRetriesPerRequest: null });
const NOMBRE_COLA = 'mantenimiento';
const cola = new Queue(NOMBRE_COLA, { connection: conexion });

// Frecuencias de cada trabajo (idempotentes: repetirlos no duplica nada).
const CADA_MINUTO = 60_000;
await Promise.all(
  (Object.keys(TRABAJOS) as NombreTrabajo[]).map((nombre) =>
    cola.upsertJobScheduler(
      nombre,
      { every: nombre === 'cierres' ? 15 * CADA_MINUTO : 5 * CADA_MINUTO },
      { name: nombre },
    ),
  ),
);

const trabajador = new Worker(
  NOMBRE_COLA,
  async (job) => {
    const nombre = job.name as NombreTrabajo;
    if (!(nombre in TRABAJOS)) throw new Error(`Trabajo desconocido: ${nombre}`);
    const resultado = await ejecutarTrabajo(
      nombre,
      dependencias,
      await organizacionesActivas(plataforma),
      (org, error) =>
        logger.error(
          { trabajo: nombre, org, error: error instanceof Error ? error.message : 'desconocido' },
          'falló el trabajo',
        ),
    );
    logger.info(
      { trabajo: nombre, organizaciones: Object.keys(resultado).length },
      'trabajo terminado',
    );
    return resultado;
  },
  { connection: conexion, concurrency: 1 },
);

trabajador.on('failed', (job, error) =>
  logger.error({ trabajo: job?.name, error: error.message }, 'trabajo fallido'),
);
logger.info('worker iniciado');

async function cerrar() {
  await trabajador.close();
  await cola.close();
  conexion.disconnect();
  process.exit(0);
}
process.on('SIGINT', () => void cerrar());
process.on('SIGTERM', () => void cerrar());
