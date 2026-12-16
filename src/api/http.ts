import {API_BASE_URL, API_TIMEOUT_MS} from './config';

export class HttpError extends Error {
  status: number;
  url: string;
  constructor(message: string, status: number, url: string) {
    super(message);
    this.status = status;
    this.url = url;
    this.name = 'HttpError';
  }
}

export class NetworkError extends Error {
  url: string;
  cause?: unknown;
  constructor(message: string, url: string, cause?: unknown) {
    super(message);
    this.url = url;
    this.cause = cause;
    this.name = 'NetworkError';
  }
}

type FetchOptions = {
  signal?: AbortSignal;
  retries?: number;
  timeoutMs?: number;
};

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(() => resolve(), ms));

/**
 * Fetch JSON with:
 *  - absolute timeout (AbortController)
 *  - exponential backoff on 5xx + network errors (not on 4xx)
 *  - caller-provided AbortSignal honoured
 */
export async function fetchJson<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const retries = options.retries ?? 3;
  const timeoutMs = options.timeoutMs ?? API_TIMEOUT_MS;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const onParentAbort = () => controller.abort();
    options.signal?.addEventListener('abort', onParentAbort);

    const startedAt = Date.now();
    try {
      console.log(`[API →] ${attempt > 0 ? `retry#${attempt} ` : ''}GET ${url}`);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {Accept: 'application/vnd.api+json'},
      });

      if (!res.ok) {
        console.warn(
          `[API ✖] ${res.status} ${url} · ${Date.now() - startedAt}ms`,
        );
        // Only retry transient server errors; 4xx is a bug/bad input.
        if (res.status >= 500 && attempt < retries) {
          lastError = new HttpError(`HTTP ${res.status}`, res.status, url);
          await sleep(backoff(attempt));
          continue;
        }
        throw new HttpError(`HTTP ${res.status}`, res.status, url);
      }

      const json = (await res.json()) as T;
      logResponse(url, json, Date.now() - startedAt);
      return json;
    } catch (err: unknown) {
      // If our parent signal fired, propagate it immediately.
      if (options.signal?.aborted) {
        throw err;
      }
      lastError = err;
      // Retry on network/abort-by-timeout errors (not HttpError 4xx, handled above).
      if (attempt < retries && !(err instanceof HttpError)) {
        await sleep(backoff(attempt));
        continue;
      }
      if (err instanceof HttpError) throw err;
      throw new NetworkError('Network request failed', url, err);
    } finally {
      clearTimeout(timeout);
      options.signal?.removeEventListener('abort', onParentAbort);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new NetworkError('Unknown fetch failure', url);
}

function backoff(attempt: number): number {
  // 300ms, 900ms, 2.7s, with jitter
  const base = 300 * Math.pow(3, attempt);
  const jitter = Math.random() * 200;
  return base + jitter;
}

/**
 * Log every successful response:
 *  - a one-line summary (status, timing, count)
 *  - the full JSON payload (collapsed by Metro / Flipper by default)
 * Lets you watch the 6-page fan-out, retries, and merge flow in real time.
 */
function logResponse(url: string, body: unknown, ms: number): void {
  const summary = summarize(body);
  console.log(`[API ✓] 200 ${url} · ${ms}ms ${summary}`);
  // Full body for inspection; Metro's console pretty-prints objects.
  console.log('[API body]', body);
}

function summarize(body: unknown): string {
  if (body && typeof body === 'object') {
    const anyBody = body as Record<string, unknown>;
    const data = anyBody.data;
    if (Array.isArray(data)) {
      const included = Array.isArray(anyBody.included) ? anyBody.included.length : 0;
      return `· ${data.length} records${included ? ` + ${included} included` : ''}`;
    }
    if (data && typeof data === 'object') {
      return '· 1 record';
    }
  }
  return '';
}
