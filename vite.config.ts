import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    // The "~/" alias has a single source of truth: tsconfig.json.
    tsconfigPaths: true,
  },
  optimizeDeps: {
    // Find dependencies before the first page load; otherwise a cold start
    // discovers them late, fails requests with 504 and reloads the page.
    entries: ["app/**/*.{ts,tsx}", "!app/**/*.test.{ts,tsx}"],
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
