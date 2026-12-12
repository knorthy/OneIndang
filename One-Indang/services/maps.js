import { supabase } from './supabase';
import { fetchJson } from './http';

// Maps calls go through our Cloudflare Worker, which holds the Google key and limits each user.
const BASE = process.env.EXPO_PUBLIC_MAPS_PROXY_URL;

export const mapsAvailable = Boolean(BASE);

export async function mapsRequest(path, { method = 'GET', body, signal } = {}) {
  if (!BASE) throw new Error('Maps are not configured (EXPO_PUBLIC_MAPS_PROXY_URL).');
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('not_authenticated');
  return fetchJson(`${BASE}${path}`, {
    method,
    body,
    signal,
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
}
