import { z } from 'zod';

export const NOMBRE_PRODUCTO_POR_DEFECTO = 'Plataforma de atención';

export const entornoSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().trim().min(1).default(NOMBRE_PRODUCTO_POR_DEFECTO),
  BASE_DOMAIN: z.string().trim().min(1).default('localhost'),
  API_PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  DATABASE_URL: z.string().url().optional(),
  VALKEY_URL: z.string().url().optional(),
  SMTP_HOST: z.string().min(1).default('localhost'),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
});

export type Entorno = z.infer<typeof entornoSchema>;

export function cargarEntorno(fuente: Record<string, string | undefined> = process.env): Entorno {
  return entornoSchema.parse(fuente);
}
