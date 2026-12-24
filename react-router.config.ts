import type { Config } from "@react-router/dev/config";

export default {
  // SPA mode. Switch to `true` to enable server-side rendering (see README).
  ssr: false,
  // Opt in to v8 behaviour early so the next major upgrade is not a breaking one.
  future: {
    v8_middleware: true,
    v8_passThroughRequests: true,
    v8_splitRouteModules: true,
    v8_trailingSlashAwareDataRequests: true,
    v8_viteEnvironmentApi: true,
  },
} satisfies Config;
