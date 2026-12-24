import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  resolve: {
    // The "~/" alias has a single source of truth: tsconfig.json.
    tsconfigPaths: true,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
