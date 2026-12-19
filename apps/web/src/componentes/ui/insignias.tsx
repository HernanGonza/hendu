import type { EstadoConsulta } from '@plataforma/shared';
import {
  AlertTriangle,
  ArrowRightCircle,
  CheckCircle2,
  CircleDot,
  CornerDownLeft,
  Hourglass,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { cn } from '../../lib/clases';
import { t } from '../../textos/es-ar';

// Estado = forma + color + texto: nunca se distingue solo por color.
const ESTADOS: Record<
  EstadoConsulta,
  { icono: ComponentType<{ className?: string }>; clases: string }
> = {
  nueva: { icono: Sparkles, clases: 'bg-info-suave text-info' },
  en_atencion: { icono: CircleDot, clases: 'bg-principal-suave text-principal-texto' },
  derivada: { icono: ArrowRightCircle, clases: 'bg-aviso-suave text-aviso' },
  respuesta_area: { icono: CornerDownLeft, clases: 'bg-info-suave text-info' },
  esperando_afiliado: { icono: Hourglass, clases: 'bg-gris-200 text-gris-700' },
  escalada: { icono: AlertTriangle, clases: 'bg-peligro-suave text-peligro' },
  resuelta: { icono: CheckCircle2, clases: 'bg-ok-suave text-ok' },
  cerrada: { icono: Lock, clases: 'bg-gris-200 text-gris-700' },
};

export function InsigniaEstado({
  estado,
  className,
}: {
  estado: EstadoConsulta;
  className?: string;
}) {
  const { icono: Icono, clases } = ESTADOS[estado];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        clases,
        className,
      )}
    >
      <Icono className="size-3.5" aria-hidden />
      {t.estados[estado]}
    </span>
  );
}

export function Etiqueta({
  children,
  tono = 'neutro',
}: {
  children: React.ReactNode;
  tono?: 'neutro' | 'peligro' | 'aviso' | 'info' | 'ok';
}) {
  const tonos = {
    neutro: 'bg-gris-200 text-gris-700',
    peligro: 'bg-peligro-suave text-peligro',
    aviso: 'bg-aviso-suave text-aviso',
    info: 'bg-info-suave text-info',
    ok: 'bg-ok-suave text-ok',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
        tonos[tono],
      )}
    >
      {children}
    </span>
  );
}
