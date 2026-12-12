// One place for network calls: timeout, cancel, and a few retries with backoff for transient failures.

export class HttpError extends Error {
  constructor(status, body) {
    super(`HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const transient = (e) => !(e instanceof HttpError) || e.status === 429 || e.status >= 500;

/** Runs `fn` again on transient failures (network, 429, 5xx). Never retries when `signal` is aborted. */
export async function withRetry(fn, { retries = 2, baseMs = 300, signal } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (signal?.aborted || attempt >= retries || !transient(e)) throw e;
      await sleep(baseMs * 2 ** attempt + Math.random() * 100);
    }
  }
}

/** fetch + JSON with timeout. Throws HttpError for non-2xx. Retries GET by default. */
export async function fetchJson(url, { method = 'GET', headers, body, signal, timeoutMs = 10000, retries } = {}) {
  const attemptOnce = async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const onAbort = () => ctrl.abort();
    signal?.addEventListener('abort', onAbort);
    try {
      const res = await fetch(url, {
        method,
        headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
      });
      const text = await res.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { /* non-JSON body */ }
      if (!res.ok) throw new HttpError(res.status, json);
      if (json === null && text) throw new HttpError(res.status, text.slice(0, 200)); // 200 with HTML, etc.
      return json;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    }
  };
  return withRetry(attemptOnce, { retries: retries ?? (method === 'GET' ? 2 : 0), signal });
}
