import { defineConfig } from "vitest/config";

// Smoke tests hit a running server (npm run dev) and change its local database.
export default defineConfig({
  test: {
    include: ["tests/smoke/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
