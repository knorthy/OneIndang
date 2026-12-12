// Maps proxy: the app calls this instead of Google, so the Google key never ships in the app.
// Every request must carry a signed-in user's Supabase token; each user is rate limited.
//
//   GET  /places/autocomplete?input=...&lat=..&lng=..   -> Google Places autocomplete (passed through)
//   GET  /places/details?place_id=...                    -> Google Places details (passed through)
//   POST /routes  { origin:{lat,lng}, destination:{lat,lng} } -> Google Routes (distance + duration)

const PH_BOUNDS = { latMin: 4, latMax: 22, lngMin: 116, lngMax: 128 }; // Philippines, with margin
const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

const reply = (status, body, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });

const validPoint = (p) =>
  p && Number.isFinite(p.lat) && Number.isFinite(p.lng) &&
  p.lat >= PH_BOUNDS.latMin && p.lat <= PH_BOUNDS.latMax &&
  p.lng >= PH_BOUNDS.lngMin && p.lng <= PH_BOUNDS.lngMax;

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Asks Supabase who the token belongs to. A good answer is remembered for a minute so a busy user
// costs one Supabase call a minute, not one per request.
async function getUser(token, env, cache) {
  const key = new Request(`https://auth-cache.invalid/${await sha256Hex(token)}`);
  const hit = await cache.match(key);
  if (hit) return hit.json();

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const user = await res.json();
  if (!user?.id || !user.email_confirmed_at) return null; // verified accounts only
  const slim = { id: user.id };
  await cache.put(key, new Response(JSON.stringify(slim), { headers: { 'Cache-Control': 'max-age=60' } }));
  return slim;
}

export async function handle(request, env, cache = globalThis.caches?.default) {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname}`;
  if (!['GET /places/autocomplete', 'GET /places/details', 'POST /routes'].includes(route)) {
    return reply(404, { error: 'not_found' });
  }

  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer /i, '');
  if (!token) return reply(401, { error: 'sign_in_required' });
  const user = await getUser(token, env, cache);
  if (!user) return reply(401, { error: 'sign_in_required' });

  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: user.id });
    if (!success) return reply(429, { error: 'slow_down' }, { 'Retry-After': '60' });
  }

  if (route === 'GET /places/autocomplete') {
    const input = (url.searchParams.get('input') ?? '').trim().slice(0, 100);
    const lat = Number(url.searchParams.get('lat'));
    const lng = Number(url.searchParams.get('lng'));
    if (input.length < 2 || !validPoint({ lat, lng })) return reply(400, { error: 'bad_request' });
    const g = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
    g.search = new URLSearchParams({
      input, location: `${lat},${lng}`, radius: '20000', components: 'country:ph', key: env.GOOGLE_MAPS_API_KEY,
    });
    return passthrough(await fetch(g));
  }

  if (route === 'GET /places/details') {
    const placeId = url.searchParams.get('place_id') ?? '';
    if (!/^[A-Za-z0-9_-]{10,200}$/.test(placeId)) return reply(400, { error: 'bad_request' });
    const g = new URL('https://maps.googleapis.com/maps/api/place/details/json');
    g.search = new URLSearchParams({
      place_id: placeId, fields: 'geometry,formatted_address,name', key: env.GOOGLE_MAPS_API_KEY,
    });
    return passthrough(await fetch(g));
  }

  // POST /routes
  let body;
  try { body = await request.json(); } catch { return reply(400, { error: 'bad_request' }); }
  const { origin, destination } = body ?? {};
  if (!validPoint(origin) || !validPoint(destination)) return reply(400, { error: 'bad_request' });

  // The same trip asked twice within ten minutes is answered from cache (coordinates rounded to ~11 m).
  const r = (n) => n.toFixed(4);
  const cacheKey = new Request(`https://routes-cache.invalid/${r(origin.lat)},${r(origin.lng)}/${r(destination.lat)},${r(destination.lng)}`);
  const cached = await cache.match(cacheKey);
  if (cached) return new Response(cached.body, { status: 200, headers: JSON_HEADERS });

  const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      ...JSON_HEADERS,
      'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY,
      'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration',
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
      destination: { location: { latLng: { latitude: destination.lat, longitude: destination.lng } } },
      travelMode: 'DRIVE', routingPreference: 'TRAFFIC_AWARE_OPTIMAL',
      computeAlternativeRoutes: false, languageCode: 'en-US', units: 'METRIC',
    }),
  });
  const text = await res.text();
  if (res.ok) await cache.put(cacheKey, new Response(text, { headers: { ...JSON_HEADERS, 'Cache-Control': 'max-age=600' } }));
  return new Response(text, { status: res.ok ? 200 : 502, headers: JSON_HEADERS });
}

// Google answers 200 even for errors; pass its body through but never leak the key or raw upstream errors.
async function passthrough(res) {
  if (!res.ok) return reply(502, { error: 'maps_unavailable' });
  return new Response(await res.text(), { status: 200, headers: JSON_HEADERS });
}

export default { fetch: (request, env) => handle(request, env) };
