import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@sketchapedia/protocol': new URL('../protocol/src/index.ts', import.meta.url).pathname,
      '@sketchapedia/client-core': new URL('../client-core/src/index.ts', import.meta.url).pathname,
      '@sketchapedia/cache-keys': new URL('../cache-keys/src/index.ts', import.meta.url).pathname,
    },
  },
  test: {
    environment: 'node',
    globals: false,
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'lcov'],
      // Prompt 01 scaffold coverage surface is limited to the canonical
      // entry points (and the bin stub for packages that declare one); each
      // downstream prompt expands this include list once it lands real code.
      // Anchored to this package's own directory: vitest checks "is the file
      // inside the root" with a bare string prefix, so packages/client-core
      // (reached through the alias above) would otherwise count as part of
      // packages/cli and drag its uncovered lines into this package's totals.
      include: [new URL('./src/index.ts', import.meta.url).pathname],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.d.ts',
        'src/main.{ts,tsx}',
        'src/app.{ts,tsx}',
        'src/cli.ts',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
