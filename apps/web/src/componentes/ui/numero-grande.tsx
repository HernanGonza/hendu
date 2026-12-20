import { animate } from 'motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/clases';

// Claves que ya contaron en esta sesión: el conteo ocurre solo en la primera carga.
const yaContaron = new Set<string>();
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Número grande en Fraunces con tinta de marca. Cuenta de 0 al valor en 350ms solo la primera
 * vez que aparece (por `clave`) y nunca con `prefers-reduced-motion`.
 *
 * @param valor Cifra a mostrar. Si es texto (p. ej. "92 %") se muestra tal cual, sin conteo.
 * @param formato Formateador del número (por defecto es-AR).
 * @param clave Identifica el indicador para no volver a contar al navegar.
 * @param tamano 36 o 56 px.
 */
export function NumeroGrande({
  valor,
  formato = (n) => new Intl.NumberFormat('es-AR').format(n),
  clave,
  tamano = 56,
  className,
}: {
  valor: number | string;
  formato?: (n: number) => string;
  clave?: string;
  tamano?: 36 | 56;
  className?: string;
}) {
  const numero = typeof valor === 'number' ? valor : null;
  const [mostrado, setMostrado] = useState(numero ?? 0);
  const formatoRef = useRef(formato);
  formatoRef.current = formato;

  useEffect(() => {
    if (numero === null) return;
    if (clave !== undefined && yaContaron.has(clave)) {
      setMostrado(numero);
      return;
    }
    if (clave !== undefined) yaContaron.add(clave);
    if (sinMovimiento()) {
      setMostrado(numero);
      return;
    }
    const control = animate(0, numero, {
      duration: 0.35,
      ease: 'easeOut',
      onUpdate: (v) => setMostrado(Math.round(v)),
    });
    return () => control.stop();
  }, [numero, clave]);

  return (
    <span
      className={cn(
        'font-display leading-none tracking-[-0.02em] text-principal-texto tabular-nums',
        tamano === 56 ? 'text-[56px]' : 'text-4xl',
        className,
      )}
    >
      {numero === null ? (
        valor
      ) : (
        <>
          {/* Los lectores de pantalla leen el valor final, no el conteo. */}
          <span className="sr-only">{formato(numero)}</span>
          <span aria-hidden>{formato(mostrado)}</span>
        </>
      )}
    </span>
  );
}
