import { QueryClientProvider } from "@tanstack/react-query";
import { lazy, type ReactNode, Suspense, useState } from "react";

import { createQueryClient } from "~/lib/query-client";
import { MotionProvider } from "~/motion/motion-provider";

// The condition is static, so the import is removed from production builds.
const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import("@tanstack/react-query-devtools").then((module) => ({
        default: module.ReactQueryDevtools,
      })),
    )
  : null;

export function Providers({ children }: { children: ReactNode }) {
  // Created per component instance: a module-level client would leak data between users under SSR.
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionProvider>{children}</MotionProvider>
      {QueryDevtools ? (
        <Suspense fallback={null}>
          <QueryDevtools />
        </Suspense>
      ) : null}
    </QueryClientProvider>
  );
}
