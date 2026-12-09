import { defineConfig } from 'vitest/config';

// Convention (spec #7, Testing Decisions): tests are co-located `*.test.ts`,
// import `describe`/`it`/`expect` explicitly from `vitest`, and run in the
// default `node` environment — a test that needs a DOM means the code under
// test has leaked across the ADR-0001 boundary (jsdom/happy-dom are never
// installed).
export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});