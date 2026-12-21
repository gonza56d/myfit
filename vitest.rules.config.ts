import { defineConfig } from 'vitest/config'

// Firestore security-rules tests: run against the emulator via `pnpm test:rules`.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/rules/**/*.test.ts'],
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
})
