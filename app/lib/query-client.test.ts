import { expect, test } from "vitest";

import { ApiError, NetworkError } from "~/lib/api";
import { shouldRetry } from "~/lib/query-client";

test("never retries client errors", () => {
  expect(shouldRetry(0, new ApiError(404, undefined))).toBe(false);
});

test("retries server and network errors a limited number of times", () => {
  expect(shouldRetry(0, new ApiError(503, undefined))).toBe(true);
  expect(shouldRetry(1, new NetworkError("offline"))).toBe(true);
  expect(shouldRetry(2, new NetworkError("offline"))).toBe(false);
});
