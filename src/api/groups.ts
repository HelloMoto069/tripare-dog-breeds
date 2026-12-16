import {fetchJson} from './http';
import {toGroup} from './normalize';
import type {GroupsListResponse} from '@/types/api';
import type {Group} from '@/types/domain';

/** Fetch every breed group. The API caps page[size] at 1000 and there are ~20
 * groups today, so a plain GET returns the whole collection. */
export async function fetchGroups(
  options: {signal?: AbortSignal} = {},
): Promise<Group[]> {
  const payload = await fetchJson<GroupsListResponse>('/groups', {
    signal: options.signal,
  });
  const groups = payload.data.map(toGroup);
  console.log(
    `[Groups ✓] ${groups.length} groups`,
    groups.map(g => g.name),
  );
  return groups;
}

/** Build the lookup map the breed normaliser uses to fill in `groupName`. */
export function groupsById(groups: Group[]): Map<string, Group> {
  return new Map(groups.map(g => [g.id, g]));
}
