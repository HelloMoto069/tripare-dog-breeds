import type {Breed, CoatLength, SizeBand, TraitKey} from '@/types/domain';
import {normalizeText} from './format';

export type FilterState = {
  query: string;
  sortBy: 'asc' | 'desc';
  groupIds: string[];
  sizes: SizeBand[];
  coats: CoatLength[];
  hypoallergenic: 'any' | 'yes' | 'no';
  traitFilters: {trait: TraitKey; min: number}[];
};

export const EMPTY_FILTERS: FilterState = {
  query: '',
  sortBy: 'asc' as const,
  groupIds: [],
  sizes: [],
  coats: [],
  hypoallergenic: 'any',
  traitFilters: [],
};

export function isFilterActive(f: FilterState): boolean {
  return (
    f.query.trim().length > 0 ||
    f.groupIds.length > 0 ||
    f.sizes.length > 0 ||
    f.coats.length > 0 ||
    f.hypoallergenic !== 'any' ||
    f.traitFilters.length > 0
  );
}

export function activeFilterCount(f: FilterState): number {
  let n = 0;
  if (f.query.trim()) n += 1;
  n += f.groupIds.length;
  n += f.sizes.length;
  n += f.coats.length;
  if (f.hypoallergenic !== 'any') n += 1;
  n += f.traitFilters.length;
  return n;
}

export function matchesFilters(breed: Breed, f: FilterState): boolean {
  if (f.query.trim()) {
    const q = normalizeText(f.query.trim());
    const hay = [breed.name, ...breed.other_names].map(normalizeText);
    if (!hay.some(s => s.includes(q))) return false;
  }
  if (f.groupIds.length && !(breed.groupId && f.groupIds.includes(breed.groupId))) {
    return false;
  }
  if (f.sizes.length && !f.sizes.includes(breed.sizeBand)) return false;
  if (f.coats.length) {
    if (!breed.coatLength || !f.coats.includes(breed.coatLength)) return false;
  }
  if (f.hypoallergenic === 'yes' && !breed.hypoallergenic) return false;
  if (f.hypoallergenic === 'no' && breed.hypoallergenic) return false;
  for (const tf of f.traitFilters) {
    const value = breed.traits[tf.trait];
    if (value === undefined || value < tf.min) return false;
  }
  return true;
}

export function applyFilters(breeds: Breed[], f: FilterState): Breed[] {
  if (!isFilterActive(f)) return breeds;
  return breeds.filter(b => matchesFilters(b, f));
}
