import { defineConfig } from 'vitest/config'

// Rules tests talk to the emulators started by `firebase emulators:exec`.
export default defineConfig({
  test: { environment: 'node', include: ['tests/rules/**/*.test.js'], testTimeout: 20000, hookTimeout: 30000, fileParallelism: false },
})
