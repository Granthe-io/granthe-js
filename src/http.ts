/**
 * HTTP transport layer with retry logic.
 * Uses native fetch (Node 18+ and all browsers).
 */

import {
  AuthenticationError,
  DecaneError,
  NotFoundError,
  RateLimitError,
  ServerError,
  ValidationError,
} from "./errors";

const MAX_RETRIES = 3;
const RETRY_STATUSES = new Set([429, 500, 502, 503, 504]);

export class HttpClient {
  private baseUrl: string;
  private headers: Record<string, string>;
  private timeout: number;

  constructor(apiKey: string, baseUrl: string, timeout: number, apiSecret?: string) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
    this.headers = {
      "X-API-Key": apiKey,
      "Content-Type": "application/json",
      "User-Agent": "decane-js/0.8.0",
    };
    if (apiSecret) this.headers["X-API-Secret"] = apiSecret;
  }

  async request<T = unknown>(method: string, path: string, options?: {
    body?: unknown;
    params?: Record<string, string | number | undefined>;
    headers?: Record<string, string>;
  }): Promise<T> {
    let url = `${this.baseUrl}${path}`;

    if (options?.params) {
      const search = new URLSearchParams();
      for (const [key, val] of Object.entries(options.params)) {
        if (val !== undefined) search.set(key, String(val));
      }
      const qs = search.toString();
      if (qs) url += `?${qs}`;
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          method,
          headers: options?.headers ? { ...this.headers, ...options.headers } : this.headers,
          body: options?.body ? JSON.stringify(options.body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timer);

        if (RETRY_STATUSES.has(response.status) && attempt < MAX_RETRIES - 1) {
          const wait = Math.pow(2, attempt) * 500;
          if (response.status === 429) {
            const retryAfter = response.headers.get("Retry-After");
            if (retryAfter) {
              await sleep(parseFloat(retryAfter) * 1000);
              continue;
            }
          }
          await sleep(wait);
          continue;
        }

        if (!response.ok) {
          await throwForStatus(response);
        }

        if (response.status === 204) return null as T;
        return (await response.json()) as T;
      } catch (err) {
        if (err instanceof DecaneError) throw err;
        lastError = err as Error;
        if (attempt < MAX_RETRIES - 1) {
          await sleep(Math.pow(2, attempt) * 500);
          continue;
        }
      }
    }

    throw new DecaneError(
      `Connection error: ${lastError?.message ?? "Unknown"}`,
      "network_error",
    );
  }

  get<T = unknown>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
    return this.request<T>("GET", path, { params });
  }

  post<T = unknown>(path: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>("POST", path, { body, headers });
  }

  /**
   * POST with an Idempotency-Key header. If no key is given a random UUID v4
   * is generated once, so the automatic retries in `request` reuse it.
   */
  postIdempotent<T = unknown>(path: string, body?: unknown, idempotencyKey?: string): Promise<T> {
    return this.post<T>(path, body, { "Idempotency-Key": idempotencyKey ?? uuidv4() });
  }

  put<T = unknown>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", path, { body });
  }

  patch<T = unknown>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PATCH", path, { body });
  }

  delete<T = unknown>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }
}

async function throwForStatus(response: Response): Promise<never> {
  let body: Record<string, unknown>;
  try {
    body = await response.json();
  } catch {
    body = { detail: await response.text() };
  }

  const message = String(
    body.detail ?? body.message ?? body.error ?? JSON.stringify(body),
  );

  switch (response.status) {
    case 401:
      throw new AuthenticationError(message);
    case 404:
      throw new NotFoundError(message);
    case 422:
      throw new ValidationError(message, (body.errors as Record<string, string>[]) ?? []);
    case 429: {
      const retryAfter = response.headers.get("Retry-After");
      throw new RateLimitError(message, retryAfter ? parseFloat(retryAfter) : undefined);
    }
    default:
      if (response.status >= 500) throw new ServerError(message);
      throw new DecaneError(message, body.code as string | undefined, response.status);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function uuidv4(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string; getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
