import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type ProxyOptions } from "vite";

/**
 * The browser talks to the model through this server, so it also works from a phone.
 * Only the chat is open: models cannot be listed, loaded or deleted from outside.
 */
const yukaProxy: Record<string, ProxyOptions> = {
  "^/yuka/chat$": {
    target: "http://127.0.0.1:11434",
    changeOrigin: true,
    rewrite: () => "/api/chat",
    configure: (proxy) => {
      // Ollama answers 403 to pages opened by a network address, for example from a phone.
      proxy.on("proxyReq", (request) => {
        request.removeHeader("origin");
        request.removeHeader("referer");
        request.removeHeader("cookie");
      });
    },
  },
};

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
    proxy: yukaProxy,
  },
  preview: {
    proxy: yukaProxy,
  },
});
