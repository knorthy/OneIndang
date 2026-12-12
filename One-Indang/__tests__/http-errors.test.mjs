import test from 'node:test';
import assert from 'node:assert/strict';
import { withRetry, fetchJson, HttpError } from '../services/http.js';
import { friendlyError } from '../services/errors.js';

test('withRetry retries transient failures and then succeeds', async () => {
  let n = 0;
  const out = await withRetry(async () => { if (++n < 3) throw new HttpError(503, null); return 'ok'; }, { retries: 2, baseMs: 1 });
  assert.equal(out, 'ok');
  assert.equal(n, 3);
});

test('withRetry does not retry client errors or aborted requests', async () => {
  let n = 0;
  await assert.rejects(withRetry(async () => { n++; throw new HttpError(400, null); }, { retries: 3, baseMs: 1 }));
  assert.equal(n, 1);
  const ctrl = new AbortController(); ctrl.abort();
  n = 0;
  await assert.rejects(withRetry(async () => { n++; throw new Error('Network request failed'); }, { retries: 3, baseMs: 1, signal: ctrl.signal }));
  assert.equal(n, 1);
});

test('fetchJson throws HttpError for non-2xx and for HTML served with 200', async () => {
  globalThis.fetch = async () => new Response('{"error":"nope"}', { status: 404 });
  await assert.rejects(fetchJson('https://x.test/a', { retries: 0 }), (e) => e instanceof HttpError && e.status === 404);
  globalThis.fetch = async () => new Response('<html>captive portal</html>', { status: 200 });
  await assert.rejects(fetchJson('https://x.test/b', { retries: 0 }), HttpError);
  globalThis.fetch = async () => Response.json({ a: 1 });
  assert.deepEqual(await fetchJson('https://x.test/c'), { a: 1 });
});

test('fetchJson retries GET on 500 but never POST', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response('{}', { status: 500 }); };
  await assert.rejects(fetchJson('https://x.test/g', { retries: 1 }));
  assert.equal(calls, 2);
  calls = 0;
  await assert.rejects(fetchJson('https://x.test/p', { method: 'POST', body: { a: 1 } }));
  assert.equal(calls, 1);
});

test('friendlyError turns server codes and network failures into plain sentences', () => {
  assert.match(friendlyError(new Error('invalid_items')), /no longer available/);
  assert.match(friendlyError({ message: 'Network request failed' }), /Can't reach One Indang/);
  assert.match(friendlyError({ status: 429 }), /Too many requests/);
  assert.equal(friendlyError(new Error('???'), 'fallback text'), 'fallback text');
});
