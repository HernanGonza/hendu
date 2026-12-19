import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto, Campo, Selector } from '../componentes/ui/campos';
import { Dialogo } from '../componentes/ui/dialogo';
import { avisoBreve, confirmar, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { t } from '../textos/es-ar';
import type { Area, DetalleConversacion } from './tipos';

type Consulta = DetalleConversacion['consultas'][number];

export function useRefrescar() {
  const cliente = useQueryClient();
  return async () => {
    await cliente.invalidateQueries({ queryKey: ['conversacion'] });
    await cliente.invalidateQueries({ queryKey: ['bandeja'] });
  };
}

const mensaje = (e: unknown) => (e instanceof Error ? e.message : t.comun.errorGeneral);

export function DialogoDerivar({
  consulta,
  abierto,
  alCambiar,
}: {
  consulta: Consulta;
  abierto: boolean;
  alCambiar: (a: boolean) => void;
}) {
  const refrescar = useRefrescar();
  const [areaId, setAreaId] = useState('');
  const [nota, setNota] = useState('');
  const areas = useQuery({
    queryKey: ['areas'],
    queryFn: () => api<Area[]>('/areas'),
    enabled: abierto,
  });
  useEffect(() => {
    if (abierto) {
      setAreaId(consulta.areaId ?? '');
      setNota('');
    }
  }, [abierto, consulta.areaId]);
  const derivar = useMutation({
    mutationFn: () => api(`/consultas/${consulta.id}/derivar`, { cuerpo: { areaId, nota } }),
    onSuccess: async () => {
      alCambiar(false);
      await refrescar();
      await avisoBreve('Consulta derivada');
    },
    onError: (e) => void mostrarError(mensaje(e)),
  });
  return (
    <Dialogo
      abierto={abierto}
      alCambiar={alCambiar}
      titulo="Derivar a un área"
      descripcion="El área ve tu nota y la consulta, no el resto de la conversación."
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          derivar.mutate();
        }}
      >
        <Campo etiqueta="Área">
          <Selector value={areaId} onChange={(e) => setAreaId(e.target.value)} required>
            <option value="" disabled>
              Elegí un área
            </option>
            {areas.data?.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo etiqueta="Nota para el área" ayuda="Obligatoria. Contá qué necesitás que respondan.">
          <AreaDeTexto rows={4} value={nota} onChange={(e) => setNota(e.target.value)} required />
        </Campo>
        <div className="flex justify-end gap-2">
          <Boton type="button" variante="secundario" onClick={() => alCambiar(false)}>
            {t.comun.cancelar}
          </Boton>
          <Boton type="submit" disabled={!areaId || nota.trim() === '' || derivar.isPending}>
            <Send className="size-4" aria-hidden />
            Derivar
          </Boton>
        </div>
      </form>
    </Dialogo>
  );
}

export function useResolver(consulta: Consulta) {
  const refrescar = useRefrescar();
  return async () => {
    const ok = await confirmar({
      titulo: '¿Resolver la consulta?',
      texto: 'Si la persona vuelve a escribir en los próximos 7 días, la consulta se reabre sola.',
      confirmar: 'Resolver',
    });
    if (!ok) return;
    try {
      await api(`/consultas/${consulta.id}/resolver`, { cuerpo: {} });
      await refrescar();
      await avisoBreve('Consulta resuelta');
    } catch (e) {
      await mostrarError(mensaje(e));
    }
  };
}

// Revisión de la respuesta del área: se ajusta el texto y se envía al afiliado.
export function PanelRevision({ consulta }: { consulta: Consulta }) {
  const refrescar = useRefrescar();
  const [texto, setTexto] = useState(consulta.derivacion?.respuesta ?? '');
  const revisar = useMutation({
    mutationFn: (resolver: boolean) =>
      api(`/consultas/${consulta.id}/revisar`, { cuerpo: { texto, resolver } }),
    onSuccess: async () => {
      await refrescar();
      await avisoBreve('Respuesta enviada');
    },
    onError: (e) => void mostrarError(mensaje(e)),
  });
  return (
    <section
      className="border-t border-info/30 bg-info-suave p-3"
      aria-label="Revisión de la respuesta del área"
    >
      <p className="mb-2 text-sm font-semibold text-info">
        El área respondió. Revisá el texto antes de enviarlo.
      </p>
      <AreaDeTexto
        rows={3}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        aria-label="Texto a enviar"
      />
      <div className="mt-2 flex justify-end gap-2">
        <Boton
          variante="secundario"
          disabled={texto.trim() === '' || revisar.isPending}
          onClick={() => revisar.mutate(false)}
        >
          <Send className="size-4" aria-hidden />
          Enviar y esperar respuesta
        </Boton>
        <Boton
          disabled={texto.trim() === '' || revisar.isPending}
          onClick={() => revisar.mutate(true)}
        >
          <CheckCircle2 className="size-4" aria-hidden />
          Enviar y resolver
        </Boton>
      </div>
    </section>
  );
}
