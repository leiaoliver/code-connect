import { defineConfig } from 'vitest/config';
import { TEST_DATABASE_URL } from './test/database-url.js';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    env: {
      JWT_SECRET: 'e2e-only-secret-with-at-least-32-bytes',
      DATABASE_URL: TEST_DATABASE_URL,
      UPLOADS_DIR: 'node_modules/.cache/e2e-uploads',
    },
    globalSetup: './test/global-setup.ts',
    // The test files share one database.
    fileParallelism: false,
    include: ['**/*.e2e-spec.ts'],
  },
});
