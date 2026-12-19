import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto } from '../componentes/ui/campos';
import { Etiqueta } from '../componentes/ui/insignias';
import { avisoBreve, mostrarError } from '../lib/alertas';
import { api } from '../lib/api';
import { useSesion } from '../lib/sesion';
import { conectarSocket } from '../lib/socket';
import { fechaCorta } from '../lib/tiempo';
import type { DerivacionArea } from './tipos';

function Tarjeta({ d }: { d: DerivacionArea }) {
  const { organizacion } = useSesion();
  const cliente = useQueryClient();
  const [texto, setTexto] = useState('');
  const responder = useMutation({
    mutationFn: () => api(`/area/derivaciones/${d.id}/responder`, { cuerpo: { texto } }),
    onSuccess: async () => {
      await cliente.invalidateQueries({ queryKey: ['area'] });
      await avisoBreve('Respuesta enviada a la operadora');
    },
    onError: (e) => void mostrarError(e instanceof Error ? e.message : 'Algo salió mal.'),
  });
  return (
    <li className="rounded-xl border border-gris-200 bg-white p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="font-semibold">{d.tema ?? 'Sin tema'}</h2>
        <Etiqueta tono={d.respuesta ? 'ok' : 'aviso'}>
          {d.respuesta ? 'Respondida' : 'Pendiente'}
        </Etiqueta>
        {d.plazoVenceEn ? (
          <span className="text-xs text-gris-600">
            Plazo: {fechaCorta(d.plazoVenceEn, organizacion.zonaHoraria)}
          </span>
        ) : null}
      </div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gris-600">
        Nota de la operadora
      </p>
      <p className="mb-3 whitespace-pre-wrap text-sm">{d.nota}</p>
      {d.respuesta ? (
        <>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gris-600">
            Tu respuesta
          </p>
          <p className="whitespace-pre-wrap text-sm">{d.respuesta}</p>
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <AreaDeTexto
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            aria-label={`Respuesta sobre ${d.tema ?? 'la consulta'}`}
            placeholder="Escribí la respuesta para la operadora"
          />
          <Boton
            className="self-end"
            disabled={texto.trim() === '' || responder.isPending}
            onClick={() => responder.mutate()}
          >
            Enviar respuesta
          </Boton>
        </div>
      )}
    </li>
  );
}

// Vista del área: solo lo derivado a su área, sin el resto de la conversación.
export function PanelArea() {
  const cliente = useQueryClient();
  const lista = useQuery({
    queryKey: ['area'],
    queryFn: () => api<DerivacionArea[]>('/area/derivaciones'),
  });
  useEffect(() => {
    const socket = conectarSocket();
    const f = () => void cliente.invalidateQueries({ queryKey: ['area'] });
    socket.on('bandeja:cambio', f);
    return () => {
      socket.off('bandeja:cambio', f);
    };
  }, [cliente]);
  const items = lista.data ?? [];
  return (
    <div className="mx-auto h-full max-w-3xl overflow-auto p-6">
      <h1 className="mb-4 text-2xl font-semibold">Consultas de mi área</h1>
      {items.length === 0 && !lista.isPending ? (
        <p className="text-gris-600">No tenés consultas derivadas.</p>
      ) : null}
      <ul className="space-y-4">
        {items.map((d) => (
          <Tarjeta key={d.id} d={d} />
        ))}
      </ul>
    </div>
  );
}
