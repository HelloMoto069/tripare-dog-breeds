import {useQuery, useQueryClient} from '@tanstack/react-query';
import {fetchBreedById} from '@/api/breeds';
import {groupsById} from '@/api/groups';
import {QUERY_KEYS} from '@/storage/queryClient';
import type {Breed, Group} from '@/types/domain';

/**
 * Serve from the bulk breeds cache first (instant paint on tap), then refresh
 * from the single-breed endpoint. The /breeds/:id endpoint returns 404 on
 * unknown ids — React Query will NOT retry that (see queryClient.ts).
 */
export function useBreed(id: string) {
  const qc = useQueryClient();

  return useQuery<Breed>({
    queryKey: QUERY_KEYS.breed(id),
    queryFn: ({signal}) => {
      const groups = qc.getQueryData<Group[]>(QUERY_KEYS.groups) ?? [];
      return fetchBreedById(id, {signal}, groupsById(groups));
    },
    initialData: () => {
      const all = qc.getQueryData<Breed[]>(QUERY_KEYS.breedsAll);
      return all?.find(b => b.id === id);
    },
    initialDataUpdatedAt: () =>
      qc.getQueryState(QUERY_KEYS.breedsAll)?.dataUpdatedAt,
    staleTime: 1000 * 60 * 10,
  });
}
