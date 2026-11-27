import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['projects/ssr-app/e2e/**/*.e2e.ts'],
    globalSetup: ['projects/ssr-app/e2e/server.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
