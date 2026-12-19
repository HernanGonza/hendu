import { cargarEntorno, crearLogger } from '@plataforma/shared';
import { verificarArranque } from './arranque';
import { crearContexto, crearServidor } from './crear-contexto';

const entorno = cargarEntorno();
verificarArranque(entorno);
const logger = crearLogger('api');

const ctx = crearContexto(entorno);
const { http } = crearServidor(ctx);
http.listen(entorno.API_PORT, () => {
  logger.info({ puerto: entorno.API_PORT }, 'api escuchando');
});
