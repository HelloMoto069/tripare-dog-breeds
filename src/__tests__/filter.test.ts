import {applyFilters, EMPTY_FILTERS, matchesFilters, activeFilterCount} from '../utils/filter';
import type {Breed} from '../types/domain';

const BASE: Breed = {
  id: '1',
  name: 'Border Collie',
  description: 'Workaholic herder.',
  groupId: 'g-herding',
  groupName: 'Herding',
  life: {min: 10, max: 17},
  weight: {male: {min: 14, max: 20}, female: {min: 12, max: 19}},
  hypoallergenic: false,
  other_names: ['Scottish Sheepdog'],
  coatLength: 'medium',
  coatColors: [],
  recognized_by: ['AKC'],
  temperament: ['smart', 'energetic'],
  traits: {
    energy: 5,
    trainability: 5,
    good_with_children: 4,
    good_with_dogs: 4,
    good_with_strangers: 3,
    apartment_friendly: 1,
    barking: 3,
  },
  sizeBand: 'medium',
  images: [],
  sources: [],
};

const POODLE: Breed = {
  ...BASE,
  id: '2',
  name: 'Standard Poodle',
  groupId: 'g-nonsport',
  groupName: 'Non-Sporting',
  hypoallergenic: true,
  coatLength: 'long',
  other_names: ['Caniche', 'Pudel'],
  traits: {
    energy: 4,
    trainability: 5,
    good_with_children: 5,
    good_with_dogs: 4,
    apartment_friendly: 3,
  },
  sizeBand: 'large',
};

describe('matchesFilters', () => {
  it('passes everything through when filters are empty', () => {
    expect(matchesFilters(BASE, EMPTY_FILTERS)).toBe(true);
  });

  it('search matches primary name', () => {
    expect(matchesFilters(BASE, {...EMPTY_FILTERS, query: 'border'})).toBe(true);
  });

  it('search matches other_names case-insensitively', () => {
    expect(matchesFilters(POODLE, {...EMPTY_FILTERS, query: 'caniche'})).toBe(true);
    expect(matchesFilters(POODLE, {...EMPTY_FILTERS, query: 'CANICHE'})).toBe(true);
  });

  it('group filter restricts to selected groups', () => {
    expect(matchesFilters(BASE, {...EMPTY_FILTERS, groupIds: ['g-herding']})).toBe(true);
    expect(matchesFilters(BASE, {...EMPTY_FILTERS, groupIds: ['g-nonsport']})).toBe(false);
  });

  it('size filter uses derived band', () => {
    expect(matchesFilters(POODLE, {...EMPTY_FILTERS, sizes: ['large']})).toBe(true);
    expect(matchesFilters(POODLE, {...EMPTY_FILTERS, sizes: ['small']})).toBe(false);
  });

  it('coat filter requires coatLength to be known', () => {
    const unknown = {...BASE, coatLength: undefined};
    expect(matchesFilters(unknown, {...EMPTY_FILTERS, coats: ['medium']})).toBe(false);
  });

  it('hypoallergenic yes/no works', () => {
    expect(matchesFilters(POODLE, {...EMPTY_FILTERS, hypoallergenic: 'yes'})).toBe(true);
    expect(matchesFilters(BASE, {...EMPTY_FILTERS, hypoallergenic: 'yes'})).toBe(false);
    expect(matchesFilters(BASE, {...EMPTY_FILTERS, hypoallergenic: 'no'})).toBe(true);
  });

  it('trait threshold filters by minimum score', () => {
    expect(
      matchesFilters(BASE, {
        ...EMPTY_FILTERS,
        traitFilters: [{trait: 'trainability', min: 5}],
      }),
    ).toBe(true);
    expect(
      matchesFilters(BASE, {
        ...EMPTY_FILTERS,
        traitFilters: [{trait: 'apartment_friendly', min: 4}],
      }),
    ).toBe(false);
  });

  it('missing trait values fail trait filters', () => {
    const noTraits = {...BASE, traits: {}};
    expect(
      matchesFilters(noTraits, {
        ...EMPTY_FILTERS,
        traitFilters: [{trait: 'trainability', min: 1}],
      }),
    ).toBe(false);
  });
});

describe('applyFilters', () => {
  const data = [BASE, POODLE];
  it('returns input when no filters active', () => {
    expect(applyFilters(data, EMPTY_FILTERS)).toHaveLength(2);
  });

  it('combines filters conjunctively', () => {
    const out = applyFilters(data, {
      ...EMPTY_FILTERS,
      hypoallergenic: 'yes',
      traitFilters: [{trait: 'good_with_children', min: 5}],
    });
    expect(out).toEqual([POODLE]);
  });
});

describe('activeFilterCount', () => {
  it('counts each dimension', () => {
    const count = activeFilterCount({
      ...EMPTY_FILTERS,
      query: 'retriever',
      groupIds: ['a', 'b'],
      sizes: ['large'],
      hypoallergenic: 'yes',
      traitFilters: [{trait: 'energy', min: 3}],
    });
    expect(count).toBe(1 + 2 + 1 + 1 + 1);
  });
});
