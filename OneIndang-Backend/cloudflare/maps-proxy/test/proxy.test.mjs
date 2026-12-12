import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/index.js';

const store = new Map();
const cache = {
  match: async (req) => (store.has(req.url) ? new Response(store.get(req.url)) : undefined),
  put: async (req, res) => { store.set(req.url, await res.text()); },
};
const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon', GOOGLE_MAPS_API_KEY: 'g-key-secret' };
const INDANG = { lat: 14.195, lng: 120.88 };

let calls;
const mockFetch = (user = { id: 'u1', email_confirmed_at: '2026-01-01' }) => {
  calls = [];
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    calls.push({ u, init });
    if (u.includes('/auth/v1/user')) return init.headers.Authorization === 'Bearer good' ? Response.json(user) : new Response('no', { status: 401 });
    if (u.includes('routes.googleapis')) return Response.json({ routes: [{ distanceMeters: 5000, duration: '600s' }] });
    return Response.json({ status: 'OK', predictions: [] });
  };
};
const req = (path, { method = 'GET', token = 'good', body } = {}) =>
  new Request(`https://p.dev${path}`, { method, headers: token ? { Authorization: `Bearer ${token}` } : {}, body: body && JSON.stringify(body) });

test('rejects missing and bad tokens', async () => {
  store.clear(); mockFetch();
  assert.equal((await handle(req('/places/details?place_id=ChIJabcdefghij', { token: '' }), env, cache)).status, 401);
  assert.equal((await handle(req('/places/details?place_id=ChIJabcdefghij', { token: 'bad' }), env, cache)).status, 401);
});

test('rejects unverified accounts', async () => {
  store.clear(); mockFetch({ id: 'u1', email_confirmed_at: null });
  assert.equal((await handle(req('/places/details?place_id=ChIJabcdefghij'), env, cache)).status, 401);
});

test('unknown routes and methods are 404', async () => {
  mockFetch();
  assert.equal((await handle(req('/admin'), env, cache)).status, 404);
  assert.equal((await handle(req('/routes'), env, cache)).status, 404);
});

test('autocomplete validates input and adds the key server-side only', async () => {
  store.clear(); mockFetch();
  assert.equal((await handle(req('/places/autocomplete?input=a&lat=14.2&lng=120.9'), env, cache)).status, 400);
  assert.equal((await handle(req('/places/autocomplete?input=jolli&lat=0&lng=0'), env, cache)).status, 400);
  const res = await handle(req('/places/autocomplete?input=jolli&lat=14.2&lng=120.9'), env, cache);
  assert.equal(res.status, 200);
  assert.ok(calls.some((c) => c.u.includes('key=g-key-secret')), 'Google gets the key');
  assert.ok(!(await res.text()).includes('g-key-secret'), 'client never sees it');
});

test('place details rejects odd ids', async () => {
  mockFetch();
  assert.equal((await handle(req('/places/details?place_id=../../etc'), env, cache)).status, 400);
});

test('routes: validates points, calls Google once, then serves repeats from cache', async () => {
  store.clear(); mockFetch();
  assert.equal((await handle(req('/routes', { method: 'POST', body: { origin: { lat: 51, lng: 0 }, destination: INDANG } }), env, cache)).status, 400);
  const body = { origin: INDANG, destination: { lat: 14.3, lng: 120.9 } };
  const a = await handle(req('/routes', { method: 'POST', body }), env, cache);
  assert.equal(a.status, 200);
  assert.equal((await a.json()).routes[0].distanceMeters, 5000);
  const before = calls.filter((c) => c.u.includes('routes.googleapis')).length;
  await handle(req('/routes', { method: 'POST', body }), env, cache);
  assert.equal(calls.filter((c) => c.u.includes('routes.googleapis')).length, before, 'second call is cached');
});

test('rate limit returns 429', async () => {
  store.clear(); mockFetch();
  const limited = { ...env, LIMITER: { limit: async () => ({ success: false }) } };
  const res = await handle(req('/places/details?place_id=ChIJabcdefghij'), limited, cache);
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('Retry-After'), '60');
});

test('token check is cached for repeat requests', async () => {
  store.clear(); mockFetch();
  await handle(req('/places/details?place_id=ChIJabcdefghij'), env, cache);
  await handle(req('/places/details?place_id=ChIJabcdefghij'), env, cache);
  assert.equal(calls.filter((c) => c.u.includes('/auth/v1/user')).length, 1);
});
