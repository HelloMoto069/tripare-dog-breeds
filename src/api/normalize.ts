import type {BreedResource, Range as ApiRange} from '@/types/api';
import type {Breed, BreedImage, Group, Range} from '@/types/domain';
import {sizeBandFromWeight} from '@/utils/sizeBuckets';

/** Fill a Range with sensible defaults when one side is missing. */
function normalizeRange(r?: ApiRange): Range {
  if (!r) return {min: 0, max: 0};
  const min = r.min ?? r.max ?? 0;
  const max = r.max ?? r.min ?? 0;
  return {min, max};
}

function normalizeOptionalRange(r?: ApiRange): Range | undefined {
  if (!r || (r.min === undefined && r.max === undefined)) return undefined;
  return normalizeRange(r);
}

function normalizeImage(img: BreedImage | undefined): BreedImage | undefined {
  if (!img || !img.id) return undefined;
  return {
    id: img.id,
    url: img.url,
    thumb: img.thumb,
    medium: img.medium,
    large: img.large,
    attribution: img.attribution
      ? {
          author: img.attribution.author,
          license: img.attribution.license,
          license_url: img.attribution.license_url,
          source: img.attribution.source,
          source_url: img.attribution.source_url,
        }
      : undefined,
  };
}

/**
 * Convert one breed resource into UI-ready domain shape.
 * `groups` is the result of /groups keyed by id so we can fill in the group
 * name — the API does not inline it under `include=`.
 */
export function toBreed(res: BreedResource, groups?: Map<string, Group>): Breed {
  const a = res.attributes;
  const groupId = res.relationships?.group?.data?.id;
  const groupName = groupId ? groups?.get(groupId)?.name : undefined;

  const images: BreedImage[] = (a.images ?? [])
    .map(normalizeImage)
    .filter((img): img is BreedImage => Boolean(img));

  const sizeBand = sizeBandFromWeight(a.male_weight, a.female_weight);
  const thumbUrl = images[0]?.thumb ?? images[0]?.medium ?? images[0]?.large ?? images[0]?.url;

  const temperament = a.traits?.temperament ?? [];
  // Strip temperament from the trait object so the trait meter grid stays numeric.
  const numericTraits = {...(a.traits ?? {})};
  delete (numericTraits as {temperament?: unknown}).temperament;

  const height = normalizeOptionalRange(a.male_height) || normalizeOptionalRange(a.female_height)
    ? {
        male: normalizeOptionalRange(a.male_height),
        female: normalizeOptionalRange(a.female_height),
      }
    : undefined;

  return {
    id: res.id,
    name: a.name,
    description: a.description ?? '',
    groupId,
    groupName,
    life: normalizeRange(a.life),
    weight: {
      male: normalizeRange(a.male_weight),
      female: normalizeRange(a.female_weight),
    },
    height,
    hypoallergenic: Boolean(a.hypoallergenic),
    other_names: a.other_names ?? [],
    coatLength: a.coat?.length,
    coatType: a.coat?.type,
    coatColors: a.coat?.colors ?? [],
    origin: a.origin
      ? {era: a.origin.era, region: a.origin.region, country: a.origin.country}
      : undefined,
    recognized_by: (a.recognized_by ?? []) as string[],
    temperament,
    traits: numericTraits as Breed['traits'],
    sizeBand,
    images,
    sources: (a.sources ?? []).map(s => ({url: s.url, title: s.title})),
    thumbUrl,
  };
}

export function toBreeds(list: BreedResource[], groups?: Map<string, Group>): Breed[] {
  return list.map(r => toBreed(r, groups));
}

export function toGroup(res: {
  id: string;
  type: 'group';
  attributes: {name: string};
  relationships?: {breeds?: {data: Array<{id: string; type: 'breed'}>}};
}): Group {
  return {
    id: res.id,
    name: res.attributes.name,
    breedIds: res.relationships?.breeds?.data.map(d => d.id),
  };
}
