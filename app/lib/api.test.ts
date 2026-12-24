import { expect, test, vi } from "vitest";

import { ApiError, api, NetworkError } from "~/lib/api";

function parseShop(body: unknown): { name: string } {
  if (
    typeof body === "object" &&
    body !== null &&
    "name" in body &&
    typeof body.name === "string"
  ) {
    return { name: body.name };
  }

  throw new TypeError("Unexpected shop payload");
}

function stubFetch(implementation: typeof fetch) {
  const fetchMock = vi.fn(implementation);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test("returns parsed data and joins the base URL with the path", async () => {
  vi.stubEnv("VITE_API_URL", "https://api.example.com/v1/");
  const fetchMock = stubFetch(async () => Response.json({ name: "Shop" }));

  await expect(api("/shops/1", { parse: parseShop })).resolves.toEqual({ name: "Shop" });
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.example.com/v1/shops/1");
});

test("rejects a successful response that the parser does not accept", async () => {
  stubFetch(async () => new Response("<html></html>"));

  await expect(api("/shops/1", { parse: parseShop })).rejects.toThrow("Unexpected shop payload");
});

test("throws ApiError with status and JSON body on 4xx", async () => {
  stubFetch(async () => Response.json({ code: "not_found" }, { status: 404 }));

  const error = await api("/shops/1", { parse: parseShop }).catch((reason: unknown) => reason);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 404, body: { code: "not_found" } });
});

test("keeps the raw text of a non-JSON error response", async () => {
  stubFetch(async () => new Response("Bad gateway", { status: 502 }));

  await expect(api("/shops/1", { parse: parseShop })).rejects.toMatchObject({
    status: 502,
    body: "Bad gateway",
  });
});

test("passes undefined to the parser on 204", async () => {
  stubFetch(async () => new Response(null, { status: 204 }));
  const parse = vi.fn(() => "done");

  await expect(api("/shops/1", { method: "DELETE", parse })).resolves.toBe("done");
  expect(parse).toHaveBeenCalledWith(undefined);
});

test("wraps connection failures in NetworkError and keeps the cause", async () => {
  const cause = new TypeError("Failed to fetch");
  stubFetch(async () => {
    throw cause;
  });

  const error = await api("/shops/1", { parse: parseShop }).catch((reason: unknown) => reason);

  expect(error).toBeInstanceOf(NetworkError);
  expect(error).toMatchObject({ cause });
});

test("rethrows cancellation untouched", async () => {
  const controller = new AbortController();
  controller.abort();
  stubFetch(async (_input, init) => {
    init?.signal?.throwIfAborted();
    return new Response();
  });

  await expect(
    api("/shops/1", { parse: parseShop, signal: controller.signal }),
  ).rejects.toMatchObject({ name: "AbortError" });
});
