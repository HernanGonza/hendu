import {
  construirTema,
  ESTADOS_CONSULTA,
  razonDeContraste,
  TEMA_NEUTRO,
  type Tema,
} from '@plataforma/shared';
import { useQuery } from '@tanstack/react-query';
import { Check, Plus } from 'lucide-react';
import { Boton } from '../componentes/ui/boton';
import { AreaDeTexto, Campo, Entrada, Selector } from '../componentes/ui/campos';
import { Etiqueta, InsigniaEstado } from '../componentes/ui/insignias';
import { avisoBreve, confirmar } from '../lib/alertas';
import { api } from '../lib/api';
import { t } from '../textos/es-ar';

type OrgTema = { slug: string; nombre: string; colorPrincipal: string; colorAcento: string };

function Muestra({ titulo, tema }: { titulo: string; tema: Tema }) {
  const contraste = razonDeContraste(tema['--color-sobre-principal'], tema['--color-principal']);
  return (
    <section
      style={tema as React.CSSProperties}
      className="space-y-4 rounded-xl border border-gris-200 bg-white p-5"
    >
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <Etiqueta tono={contraste >= 4.5 ? 'ok' : 'peligro'}>
          <Check className="mr-1 size-3" aria-hidden />
          Contraste {contraste.toFixed(1)}:1
        </Etiqueta>
      </header>
      <div className="flex flex-wrap gap-2">
        <Boton>Principal</Boton>
        <Boton variante="acento">Acento</Boton>
        <Boton variante="secundario">Secundario</Boton>
        <Boton variante="fantasma">Fantasma</Boton>
        <Boton variante="peligro">Peligro</Boton>
        <Boton disabled>Deshabilitado</Boton>
        <Boton tamano="sm">
          <Plus className="size-4" aria-hidden />
          Chico
        </Boton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Campo de texto">
          <Entrada placeholder="Escribí algo" />
        </Campo>
        <Campo etiqueta="Selector">
          <Selector defaultValue="a">
            <option value="a">Opción A</option>
          </Selector>
        </Campo>
        <div className="sm:col-span-2">
          <Campo etiqueta="Área de texto" ayuda="Texto de ayuda">
            <AreaDeTexto rows={2} />
          </Campo>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {ESTADOS_CONSULTA.map((e) => (
          <InsigniaEstado key={e} estado={e} />
        ))}
        <Etiqueta tono="peligro">Urgente</Etiqueta>
        <Etiqueta tono="aviso">Reabierta</Etiqueta>
      </div>
      <div className="flex flex-wrap gap-2">
        <Boton variante="secundario" onClick={() => void avisoBreve('Aviso de ejemplo')}>
          Probar aviso
        </Boton>
        <Boton
          variante="secundario"
          onClick={() =>
            void confirmar({
              titulo: '¿Resolver la consulta?',
              texto: 'Podés reabrirla si el afiliado vuelve a escribir.',
              confirmar: 'Resolver',
            })
          }
        >
          Probar confirmación
        </Boton>
      </div>
      <div className="rounded-control bg-principal-suave p-3 text-sm">
        <span className="font-semibold text-principal-texto">Enlace y texto de marca</span> sobre
        fondo suave.
      </div>
    </section>
  );
}

export function Temas() {
  const orgs = useQuery({
    queryKey: ['dev-orgs'],
    queryFn: () => api<OrgTema[]>('/dev/organizaciones'),
  });
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{t.temas.titulo}</h1>
        <p className="mt-1 text-sm text-gris-600">{t.temas.descripcion}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-3">
        <Muestra titulo="Tema neutro (por defecto)" tema={TEMA_NEUTRO} />
        {orgs.data?.map((o) => (
          <Muestra
            key={o.slug}
            titulo={`Ejemplo: ${o.nombre}`}
            tema={construirTema({ colorPrincipal: o.colorPrincipal, colorAcento: o.colorAcento })}
          />
        ))}
      </div>
    </div>
  );
}
