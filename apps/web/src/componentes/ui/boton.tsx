import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/clases';

const variantes = cva(
  'inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variante: {
        principal: 'bg-principal text-sobre-principal hover:bg-principal-hover',
        acento: 'bg-acento text-sobre-acento hover:opacity-90',
        secundario: 'border border-gris-300 bg-white text-gris-800 hover:bg-gris-100',
        fantasma: 'text-gris-700 hover:bg-gris-200',
        peligro: 'bg-peligro text-white hover:opacity-90',
      },
      tamano: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' },
    },
    defaultVariants: { variante: 'principal', tamano: 'md' },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof variantes> & { comoHijo?: boolean };

export function Boton({ className, variante, tamano, comoHijo, ...props }: Props) {
  const Componente = comoHijo ? Slot : 'button';
  return <Componente className={cn(variantes({ variante, tamano }), className)} {...props} />;
}
