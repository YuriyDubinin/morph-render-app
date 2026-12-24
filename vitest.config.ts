import { defineConfig } from "vitest/config";

// Kept separate from vite.config.ts on purpose: the React Router plugin
// expects a full app build and conflicts with the Vitest runtime.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    include: ["app/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
