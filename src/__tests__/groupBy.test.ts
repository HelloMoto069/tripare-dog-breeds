import {groupByBreedGroup} from '../utils/groupBy';
import type {Breed} from '../types/domain';

const b = (over: Partial<Breed>): Breed => ({
  id: 'x',
  name: 'X',
  description: '',
  life: {min: 10, max: 12},
  weight: {male: {min: 10, max: 15}, female: {min: 8, max: 13}},
  hypoallergenic: false,
  other_names: [],
  coatColors: [],
  recognized_by: [],
  temperament: [],
  traits: {},
  sizeBand: 'medium',
  images: [],
  sources: [],
  ...over,
});

describe('groupByBreedGroup', () => {
  it('groups by groupName alphabetically', () => {
    const sections = groupByBreedGroup([
      b({id: '1', groupId: 'g-herding', groupName: 'Herding'}),
      b({id: '2', groupId: 'g-toy', groupName: 'Toy'}),
      b({id: '3', groupId: 'g-herding', groupName: 'Herding'}),
    ]);
    expect(sections.map(s => s.title)).toEqual(['Herding', 'Toy']);
    expect(sections[0]?.data).toHaveLength(2);
  });

  it('puts ungrouped at the tail', () => {
    const sections = groupByBreedGroup([
      b({id: '1', groupId: undefined, groupName: undefined}),
      b({id: '2', groupId: 'g-toy', groupName: 'Toy'}),
    ]);
    expect(sections.map(s => s.title)).toEqual(['Toy', 'Other']);
  });
});
