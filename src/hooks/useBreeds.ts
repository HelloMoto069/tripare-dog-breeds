import {useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchAllBreeds} from '@/api/breeds';
import {fetchGroups, groupsById} from '@/api/groups';
import {QUERY_KEYS} from '@/storage/queryClient';
import {markSyncAttempt, markSyncSuccess} from '@/storage/syncMeta';
import {useSyncStore} from '@/store/syncStore';
import type {Breed, Group} from '@/types/domain';

export function useGroups() {
  return useQuery<Group[]>({
    queryKey: QUERY_KEYS.groups,
    queryFn: ({signal}) => fetchGroups({signal}),
    // Groups almost never change — 7-day stale is fine.
    staleTime: 1000 * 60 * 60 * 24 * 7,
  });
}

/**
 * Fetches the full breed list. The group name on each breed is resolved from
 * the already-cached groups query: we grab whatever React Query has at
 * fire-time (usually the persisted value) and fall through to an inline
 * fetchGroups() if nothing's there yet.
 */
export function useBreeds() {
  const recordSuccess = useSyncStore(s => s.recordSuccess);
  const recordAttempt = useSyncStore(s => s.recordAttempt);
  const qc = useQueryClient();

  return useQuery<Breed[]>({
    queryKey: QUERY_KEYS.breedsAll,
    queryFn: async ({signal}) => {
      const attempt = Date.now();
      recordAttempt(attempt);
      await markSyncAttempt(attempt);

      // Resolve groups first so the normalised Breed carries groupName.
      let groups = qc.getQueryData<Group[]>(QUERY_KEYS.groups);
      if (!groups || groups.length === 0) {
        try {
          groups = await fetchGroups({signal});
          qc.setQueryData(QUERY_KEYS.groups, groups);
        } catch (e) {
          // Non-fatal: breeds still show, just without a group label.
          console.warn('[Breeds] groups unavailable, labels will be missing', e);
          groups = [];
        }
      }

      const breeds = await fetchAllBreeds({signal}, groupsById(groups));
      const now = Date.now();
      recordSuccess(now);
      await markSyncSuccess(now);
      return breeds;
    },
  });
}
