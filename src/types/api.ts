/**
 * Shapes from https://dogapi.dog/api-docs/v2/swagger.json.
 * The API uses JSON:API style envelopes (`data` / `attributes` / `relationships`)
 * but does NOT support `?include=…`, so there is no `included` section — every
 * related resource is fetched on its own endpoint.
 */

export type Range = {min?: number; max?: number};

export type ApiPagination = {
  current: number;
  next?: number;
  last?: number;
  records: number;
};

export type ApiLinks = {
  self?: string;
  current?: string;
  next?: string;
  last?: string;
};

export type ApiMeta = {
  pagination?: ApiPagination;
};

export type ApiEnvelope<T> = {
  data: T;
  meta?: ApiMeta;
  links?: ApiLinks;
};

export type ApiList<T> = ApiEnvelope<T[]>;

export type Relation<Type extends string> = {
  data?: {id: string; type: Type} | null;
};

export type HasManyRelation<Type extends string> = {
  data: Array<{id: string; type: Type}>;
};

// ---- Breed sub-schemas ----

export type BreedImageAttribution = {
  author?: string;
  license?: string;
  license_url?: string;
  source?: string;
  source_url?: string;
};

/** Inline image on a breed's `attributes.images` array. Not a JSON:API resource. */
export type BreedImage = {
  id: string;
  /** Original file */
  url?: string;
  /** Square 200×200 WebP crop */
  thumb?: string;
  /** WebP, longest side 600px */
  medium?: string;
  /** WebP, longest side 1200px */
  large?: string;
  attribution?: BreedImageAttribution;
};

export type BreedOrigin = {
  country?: string;
  region?: string;
  era?: string;
};

export type BreedCoat = {
  type?: 'smooth' | 'short' | 'medium' | 'long' | 'wire' | 'curly' | 'double' | 'hairless' | 'corded';
  length?: 'hairless' | 'short' | 'medium' | 'long';
  colors?: string[];
};

/** All scores are 1–5 except exercise_minutes which is a minute count. */
export type BreedTraits = {
  energy?: number;
  trainability?: number;
  barking?: number;
  grooming?: number;
  shedding?: number;
  drooling?: number;
  good_with_children?: number;
  good_with_dogs?: number;
  good_with_strangers?: number;
  apartment_friendly?: number;
  exercise_minutes?: number;
  temperament?: string[];
};

export type BreedSource = {
  url?: string;
  title?: string;
};

export type RecognizedBy = 'AKC' | 'FCI' | 'UKC' | 'KC' | 'CKC' | 'ANKC' | 'NZKC';

export type BreedAttributes = {
  name: string;
  description?: string;
  /** Life expectancy in years */
  life?: Range;
  /** Male weight in kilograms */
  male_weight?: Range;
  /** Female weight in kilograms */
  female_weight?: Range;
  /** Male height at the withers, in centimetres */
  male_height?: Range;
  /** Female height at the withers, in centimetres */
  female_height?: Range;
  hypoallergenic?: boolean;
  origin?: BreedOrigin;
  coat?: BreedCoat;
  traits?: BreedTraits;
  other_names?: string[];
  recognized_by?: RecognizedBy[];
  sources?: BreedSource[];
  images?: BreedImage[];
};

export type BreedResource = {
  id: string;
  type: 'breed';
  attributes: BreedAttributes;
  relationships?: {
    group?: Relation<'group'>;
  };
};

export type GroupAttributes = {
  name: string;
};

export type GroupResource = {
  id: string;
  type: 'group';
  attributes: GroupAttributes;
  relationships?: {
    breeds?: HasManyRelation<'breed'>;
  };
};

export type BreedsListResponse = ApiList<BreedResource>;
export type BreedResponse = ApiEnvelope<BreedResource>;
export type GroupsListResponse = ApiList<GroupResource>;
