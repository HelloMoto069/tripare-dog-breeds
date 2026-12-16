import type {Breed} from '@/types/domain';

export type Section = {
  title: string;
  key: string;
  data: Breed[];
};

/**
 * Group an already-filtered list of breeds by their group name.
 * Breeds without a group land in a trailing "Other" section.
 * Groups are returned alphabetically; breeds are already alpha-sorted upstream.
 */
export function groupByBreedGroup(breeds: Breed[]): Section[] {
  const map = new Map<string, Section>();
  for (const b of breeds) {
    const key = b.groupId ?? 'ungrouped';
    const title = b.groupName ?? 'Other';
    let section = map.get(key);
    if (!section) {
      section = {title, key, data: []};
      map.set(key, section);
    }
    section.data.push(b);
  }
  const sections = Array.from(map.values()).sort((a, b) => {
    if (a.key === 'ungrouped') return 1;
    if (b.key === 'ungrouped') return -1;
    return a.title.localeCompare(b.title);
  });
  return sections;
}
