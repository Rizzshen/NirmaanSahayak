import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    env: { JWT_SECRET: 'test-only-secret-that-is-long-enough' },
    include: ['**/*.e2e-spec.ts'],
  },
});
