/**
 * Flattened, UI-friendly shapes. All JSON:API envelopes are unwrapped here so
 * screens never have to dig through `.data.attributes.relationships`.
 *
 * Units carry over from the Dog API: weights are **kilograms**, heights are
 * **centimetres**, life expectancy is **years**. The API does not provide
 * imperial variants.
 */

export type SizeBand = 'small' | 'medium' | 'large' | 'giant';
export type CoatLength = 'short' | 'medium' | 'long' | 'hairless';
export type CoatType =
  | 'smooth'
  | 'short'
  | 'medium'
  | 'long'
  | 'wire'
  | 'curly'
  | 'double'
  | 'hairless'
  | 'corded';

export type BreedImage = {
  id: string;
  url?: string;
  thumb?: string;
  medium?: string;
  large?: string;
  attribution?: {
    author?: string;
    license?: string;
    license_url?: string;
    source?: string;
    source_url?: string;
  };
};

export type Range = {min: number; max: number};

export type BreedTraits = {
  energy: number;
  barking: number;
  drooling: number;
  grooming: number;
  shedding: number;
  trainability: number;
  good_with_dogs: number;
  exercise_minutes: number;
  apartment_friendly: number;
  good_with_children: number;
  good_with_strangers: number;
};

export type Breed = {
  id: string;
  name: string;
  description: string;
  groupId?: string;
  groupName?: string;
  life: Range;
  /** Weight ranges in kilograms. */
  weight: {male: Range; female: Range};
  /** Height ranges in centimetres (at the withers). */
  height?: {male?: Range; female?: Range};
  hypoallergenic: boolean;
  other_names: string[];
  coatLength?: CoatLength;
  coatType?: CoatType;
  coatColors: string[];
  origin?: {era?: string; region?: string; country?: string};
  recognized_by: string[];
  temperament: string[];
  traits: Partial<BreedTraits>;
  sizeBand: SizeBand;
  images: BreedImage[];
  sources: {url?: string; title?: string}[];
  /** Primary thumbnail URL, chosen by a size-aware heuristic. */
  thumbUrl?: string;
};

export type Group = {
  id: string;
  name: string;
  /** Breed ids that belong to this group, from `relationships.breeds.data`. */
  breedIds?: string[];
};

export type TraitKey = keyof BreedTraits;

export const ALL_TRAIT_KEYS: TraitKey[] = [
  'energy',
  'trainability',
  'good_with_children',
  'good_with_dogs',
  'good_with_strangers',
  'apartment_friendly',
  'exercise_minutes',
  'barking',
  'drooling',
  'grooming',
  'shedding',
];
