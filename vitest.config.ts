import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unitarias',
          include: ['{apps,packages,tests}/**/*.test.ts'],
          exclude: ['**/node_modules/**', '**/*.integ.test.ts', '**/*.e2e.test.ts'],
        },
      },
      {
        // PostgreSQL 16 real en un contenedor (Testcontainers). Necesita Docker.
        test: {
          name: 'integracion',
          include: ['{packages/db,apps/api,apps/worker}/test/**/*.integ.test.ts'],
          globalSetup: ['packages/db/test/global-setup.ts'],
          testTimeout: 60_000,
          hookTimeout: 180_000,
          fileParallelism: false,
        },
      },
    ],
  },
});
