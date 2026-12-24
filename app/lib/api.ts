/** The server answered with a non-2xx status. */
export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`API request failed with status ${status}`);
  }
}

/** The request never got a complete response: offline, DNS, CORS, dropped connection. */
export class NetworkError extends Error {
  override readonly name = "NetworkError";
}

export interface ApiRequestOptions<T> extends RequestInit {
  /**
   * Validates the response body and returns typed data; throw to reject it.
   * Receives parsed JSON, raw text when the body is not valid JSON,
   * or `undefined` when there is no body (for example, 204).
   */
  parse: (body: unknown) => T;
}

function buildUrl(path: string): string {
  const baseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
  return `${baseUrl}/${path.replace(/^\/+/, "")}`;
}

function decodeBody(text: string): unknown {
  if (text === "") {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function api<T>(path: string, options: ApiRequestOptions<T>): Promise<T> {
  const { parse, ...init } = options;
  const headers = new Headers(init.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  let response: Response;
  let text: string;

  try {
    response = await fetch(buildUrl(path), { ...init, headers });
    text = await response.text();
  } catch (error) {
    // Cancellation is not a failure: let the caller (TanStack Query) handle it.
    if (init.signal?.aborted) {
      throw error;
    }

    throw new NetworkError("Network request failed", { cause: error });
  }

  const body = decodeBody(text);

  if (!response.ok) {
    throw new ApiError(response.status, body);
  }

  return parse(body);
}
