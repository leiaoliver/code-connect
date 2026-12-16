import { defineConfig, devices } from '@playwright/test'

/** Accessibility tests (WCAG 2.2, level AA) in a real browser: `pnpm web test:a11y`. */
export default defineConfig({
  testDir: './a11y',
  // Not *.spec.ts or *.test.ts, so Vitest does not pick these files up.
  testMatch: '*.a11y.ts',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5174' },
  webServer: {
    command: 'pnpm exec vite --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: false,
  },
})
