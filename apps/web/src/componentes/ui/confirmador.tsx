import { useEffect, useState } from 'react';
import { suscribirConfirmaciones } from '../../lib/alertas';
import { Boton } from './boton';
import { Dialogo } from './dialogo';

type Pendiente = Parameters<Parameters<typeof suscribirConfirmaciones>[0]>[0];

/** Diálogo de confirmación imperativo (`await confirmar({...})`). Montar una sola vez, en `main`. */
export function Confirmador() {
  const [pendiente, setPendiente] = useState<Pendiente>(null);
  useEffect(() => suscribirConfirmaciones(setPendiente), []);

  const cerrar = (acepto: boolean) => {
    pendiente?.resolver(acepto);
    setPendiente(null);
  };

  return (
    <Dialogo
      abierto={pendiente !== null}
      alCambiar={(abierto) => {
        if (!abierto) cerrar(false);
      }}
      titulo={pendiente?.titulo ?? ''}
      descripcion={pendiente?.texto}
    >
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Boton
          variante="secundario"
          autoFocus={pendiente?.peligrosa === true}
          onClick={() => cerrar(false)}
        >
          Cancelar
        </Boton>
        <Boton
          variante={pendiente?.peligrosa ? 'peligro' : 'principal'}
          autoFocus={pendiente?.peligrosa !== true}
          onClick={() => cerrar(true)}
        >
          {pendiente?.confirmar}
        </Boton>
      </div>
    </Dialogo>
  );
}
