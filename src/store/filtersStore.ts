import {create} from 'zustand';
import type {CoatLength, SizeBand, TraitKey} from '@/types/domain';
import {EMPTY_FILTERS, type FilterState} from '@/utils/filter';

type FiltersStore = FilterState & {
  setQuery: (q: string) => void;
  toggleGroup: (id: string) => void;
  setSortBy: (v: 'asc' | 'desc') => void;
  toggleSize: (s: SizeBand) => void;
  toggleCoat: (c: CoatLength) => void;
  setHypoallergenic: (v: 'any' | 'yes' | 'no') => void;
  setTraitFilter: (trait: TraitKey, min: number) => void;
  removeTraitFilter: (trait: TraitKey) => void;
  clearAll: () => void;
};

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter(x => x !== value) : [...list, value];
}

export const useFiltersStore = create<FiltersStore>(set => ({
  ...EMPTY_FILTERS,
  
  setQuery: q => set({query: q}),
  setSortBy:  (v: 'asc' | 'desc') => set({sortBy: v}),
  toggleGroup: id => set(s => ({groupIds: toggle(s.groupIds, id)})),
  toggleSize: v => set(s => ({sizes: toggle(s.sizes, v)})),
  toggleCoat: v => set(s => ({coats: toggle(s.coats, v)})),
  setHypoallergenic: v => set({hypoallergenic: v}),
  setTraitFilter: (trait, min) =>
    set(s => {
      const others = s.traitFilters.filter(t => t.trait !== trait);
      if (min <= 0) return {traitFilters: others};
      return {traitFilters: [...others, {trait, min}]};
    }),
  removeTraitFilter: trait =>
    set(s => ({traitFilters: s.traitFilters.filter(t => t.trait !== trait)})),
  clearAll: () => set({...EMPTY_FILTERS}),
}));
