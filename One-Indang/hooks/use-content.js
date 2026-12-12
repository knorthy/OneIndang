import { useQuery } from '@tanstack/react-query';
import { fetchJson } from '../services/http';

// Content (hotlines, fares, offices, services) is published as static JSON on a CDN, so staff can
// fix a phone number without an app release. The copy bundled in the app is the offline fallback,
// and what you see if the CDN is unreachable or EXPO_PUBLIC_CONTENT_URL is not set.
const BASE = process.env.EXPO_PUBLIC_CONTENT_URL;

const sameShape = (a, b) => typeof a === typeof b && Array.isArray(a) === Array.isArray(b) && a !== null;

export function useContent(key, fallback) {
  const { data } = useQuery({
    queryKey: ['content', key],
    enabled: Boolean(BASE),
    staleTime: 10 * 60_000,
    gcTime: 24 * 60 * 60_000,
    queryFn: async ({ signal }) => {
      const json = await fetchJson(`${BASE}/${key}.json`, { signal });
      if (!sameShape(json, fallback)) throw new Error(`content/${key}.json has the wrong shape`);
      return json;
    },
  });
  return data ?? fallback;
}
