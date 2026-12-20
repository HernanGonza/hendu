import { motion } from 'motion/react';
import { t } from './textos';

// Regla de avance: línea con marcas por capítulo y un cursor; no es una barra de progreso.
export function ReglaAvance({ paso }: { paso: number }) {
  const total = t.capitulos.length;
  const fraccion = paso >= total ? 1 : Math.max(0, paso - 1) / total;
  const actual = Math.min(Math.max(paso, 1), total);
  return (
    <div className="pt-5">
      <p className="sr-only" aria-live="polite">
        {t.avance(actual, total)}
      </p>
      <div aria-hidden="true">
        <div className="relative h-4">
          <div className="absolute inset-x-0 top-2 h-px bg-linea" />
          <motion.div
            className="absolute inset-x-0 top-[7px] h-0.5 origin-left bg-tinta"
            initial={false}
            animate={{ scaleX: fraccion }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          />
          {Array.from({ length: total + 1 }, (_, i) => i).map((i) => (
            <span
              key={i}
              className="absolute top-[3px] h-[11px] w-px bg-tinta"
              style={{ left: `calc(${(i / total) * 100}% - ${i === total ? 1 : 0}px)` }}
            />
          ))}
          <motion.span
            className="absolute top-0 -ml-[3px] size-[7px] -translate-y-[1px] rotate-45 bg-principal"
            initial={false}
            animate={{ left: `${fraccion * 100}%` }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          />
        </div>
        <ol className="mt-1.5 grid grid-cols-3 font-mono text-[11px] uppercase tracking-[0.04em]">
          {t.capitulos.map((nombre, i) => (
            <li
              key={nombre}
              className={i + 1 === actual ? 'font-medium text-tinta' : 'text-tinta-suave'}
            >
              {String(i + 1).padStart(2, '0')} {nombre}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
