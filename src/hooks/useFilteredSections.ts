import {useMemo} from 'react';
import {useShallow} from 'zustand/react/shallow';
import {useFiltersStore} from '@/store/filtersStore';
import {useDebouncedValue} from './useDebouncedValue';
import {applyFilters, type FilterState} from '@/utils/filter';
import {groupByBreedGroup, type Section} from '@/utils/groupBy';
import type {Breed} from '@/types/domain';

/**
 * The expensive compute path: read filters, debounce the query string, apply
 * every predicate once, then group by breed group. Memoized on data+filters
 * so scroll/typing stay smooth even with 283 rows.
 */
export function useFilteredSections(breeds: Breed[] | undefined): {
  sections: Section[];
  flat: Breed[];
  total: number;
  filtered: number;
  state: FilterState;
} {
  const state = useFiltersStore(
    useShallow(s => ({
      query: s.query,
      groupIds: s.groupIds,
      sizes: s.sizes,
      coats: s.coats,
      hypoallergenic: s.hypoallergenic,
      traitFilters: s.traitFilters,
    })),
  );

  const debouncedQuery = useDebouncedValue(state.query, 220);
  const effective: FilterState = useMemo(
    () => ({...state, query: debouncedQuery}),
    [state, debouncedQuery],
  );

  return useMemo(() => {
    const base = breeds ?? [];
    const sorted = [...base].sort((a, b) => a.name.localeCompare(b.name));
    const filtered = applyFilters(sorted, effective);
    return {
      sections: groupByBreedGroup(filtered),
      flat: filtered,
      total: base.length,
      filtered: filtered.length,
      state: effective,
    };
  }, [breeds, effective]);
}
