import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['projects/docs/test/**/*.spec.ts', 'projects/docs/e2e/**/*.e2e.ts'],
    globalSetup: ['projects/docs/e2e/server.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
