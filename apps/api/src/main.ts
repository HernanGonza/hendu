import { cargarEntorno, crearLogger } from '@plataforma/shared';
import { crearApp } from './app';

const entorno = cargarEntorno();
const logger = crearLogger('api');

crearApp().listen(entorno.API_PORT, () => {
  logger.info({ puerto: entorno.API_PORT }, 'api escuchando');
});
