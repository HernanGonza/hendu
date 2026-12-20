import { Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/clases';
import { cambiarPreferencia, leerPreferencia, type PreferenciaModo } from '../lib/tema';
import { t } from '../textos/es-ar';
import { Pista } from './ui/pista';

const OPCIONES = [
  { valor: 'sistema', icono: Monitor, texto: t.modo.sistema },
  { valor: 'claro', icono: Sun, texto: t.modo.claro },
  { valor: 'oscuro', icono: Moon, texto: t.modo.oscuro },
] as const satisfies ReadonlyArray<{ valor: PreferenciaModo; icono: typeof Sun; texto: string }>;

export function usePreferenciaModo() {
  const [pref, setPref] = useState<PreferenciaModo>(() => leerPreferencia());
  const elegir = (p: PreferenciaModo) => {
    cambiarPreferencia(p);
    setPref(p);
  };
  const siguiente = () => {
    const i = OPCIONES.findIndex((o) => o.valor === pref);
    elegir(OPCIONES[(i + 1) % OPCIONES.length]?.valor ?? 'sistema');
  };
  return { pref, elegir, siguiente };
}

/**
 * Selector de modo sistema / claro / oscuro: tres botones con `aria-pressed`.
 * `orientacion` define cómo se apilan; `sobreMarca` lo pinta para el riel de marca.
 */
export function SelectorModo({
  orientacion = 'horizontal',
  sobreMarca = false,
  lado = 'derecha',
  className,
}: {
  orientacion?: 'horizontal' | 'vertical';
  sobreMarca?: boolean;
  lado?: 'derecha' | 'arriba';
  className?: string;
}) {
  const { pref, elegir } = usePreferenciaModo();
  return (
    <fieldset
      aria-label={t.modo.etiqueta}
      className={cn(
        'm-0 flex border-0 p-0',
        orientacion === 'vertical' ? 'flex-col gap-0.5' : 'gap-0.5',
        className,
      )}
    >
      {OPCIONES.map((o) => (
        <Pista key={o.valor} texto={`${t.modo.etiqueta}: ${o.texto.toLowerCase()}`} lado={lado}>
          <button
            type="button"
            aria-pressed={pref === o.valor}
            aria-label={`${t.modo.etiqueta}: ${o.texto}`}
            onClick={() => elegir(o.valor)}
            className={cn(
              'grid size-8 place-items-center rounded-control transition-colors',
              sobreMarca
                ? 'text-sobre-principal/70 hover:text-sobre-principal aria-pressed:bg-sobre-principal aria-pressed:text-principal focus-visible:outline-sobre-principal'
                : 'text-tinta-suave hover:bg-papel-3 aria-pressed:bg-tinta aria-pressed:text-papel',
            )}
          >
            <o.icono className="size-4" strokeWidth={1.5} aria-hidden />
          </button>
        </Pista>
      ))}
    </fieldset>
  );
}
