import {QueryClient} from '@tanstack/react-query';
import {persistQueryClient} from '@tanstack/react-query-persist-client';
import {createAsyncStoragePersister} from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {BREEDS_STALE_MS, PERSIST_CACHE_KEY} from '@/api/config';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Serve cache first; refetch in the background. This is the backbone of
      // the "works offline, syncs when online" promise.
      staleTime: BREEDS_STALE_MS,
      gcTime: 1000 * 60 * 60 * 24 * 7, // keep 7 days
      retry: (failureCount, error) => {
        // HttpError 4xx → don't retry, it's a client-side bug.
        // Network errors are retried up to 3× (http.ts also retries within one call).
        const status =
          typeof error === 'object' && error && 'status' in error
            ? (error as {status?: number}).status
            : undefined;
        if (status && status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: PERSIST_CACHE_KEY,
  throttleTime: 1000,
});

persistQueryClient({
  queryClient,
  persister,
  maxAge: 1000 * 60 * 60 * 24 * 30, // keep up to 30 days on disk
  buster: 'v1', // bump to drop cache after a schema change
});

export const QUERY_KEYS = {
  breedsAll: ['breeds', 'all'] as const,
  breed: (id: string) => ['breeds', 'byId', id] as const,
  groups: ['groups'] as const,
} as const;
