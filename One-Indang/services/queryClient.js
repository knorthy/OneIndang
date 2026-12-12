import { QueryClient } from '@tanstack/react-query';

// One cache for the whole app: screens that ask for the same thing share one request.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, gcTime: 10 * 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});
