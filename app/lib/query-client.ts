import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "~/lib/api";

const MINUTE = 60_000;
const MAX_RETRIES = 2;

/** 4xx means the request itself is wrong, so repeating it cannot help. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < MAX_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: MINUTE,
        gcTime: 10 * MINUTE,
        retry: shouldRetry,
      },
    },
  });
}
