import { crearLogger } from '@plataforma/shared';

// Marcador del Paso 1: las colas de BullMQ se conectan cuando haya jobs reales (Pasos 3 y 4).
const logger = crearLogger('worker');
logger.info('worker iniciado');
setInterval(() => logger.debug('worker vivo'), 60_000);
