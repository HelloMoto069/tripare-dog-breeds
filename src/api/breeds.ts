import {
  BREEDS_CHUNK_PAGE_SIZE,
  BREEDS_MAX_PAGE_SIZE,
} from './config';
import {fetchJson} from './http';
import {toBreed, toBreeds} from './normalize';
import type {BreedResponse, BreedsListResponse} from '@/types/api';
import type {Breed, Group} from '@/types/domain';

/**
 * Fetch one page of breeds. The swagger spec has no `include` support, so we
 * just ask for the raw collection plus `filter[has_images]=true` to keep a
 * potential image-less row from showing up with a blank thumbnail.
 */
export async function fetchBreedsPage(
  page: number,
  pageSize: number = BREEDS_CHUNK_PAGE_SIZE,
  options: {signal?: AbortSignal} = {},
): Promise<BreedsListResponse> {
  const query = new URLSearchParams({
    'page[number]': String(page),
    'page[size]': String(pageSize),
    'filter[has_images]': 'true',
  }).toString();
  return fetchJson<BreedsListResponse>(`/breeds?${query}`, {signal: options.signal});
}

/**
 * Fetch every breed in a single call. The API caps `page[size]` at 1000, and
 * the collection is ~340 records today, so one GET is enough. If the server
 * refuses the large page size, falls back to a paged fan-out. Groups must be
 * resolved separately — this layer accepts the groups map so the normalised
 * `Breed` carries both `groupId` and `groupName`.
 */
export async function fetchAllBreeds(
  options: {signal?: AbortSignal; onProgress?: (done: number, total: number) => void} = {},
  groups?: Map<string, Group>,
): Promise<Breed[]> {
  const started = Date.now();
  console.log('[Breeds] fetching full collection in one call…');
  try {
    const first = await fetchBreedsPage(1, BREEDS_MAX_PAGE_SIZE, {signal: options.signal});
    const totalPages = first.meta?.pagination?.last ?? 1;

    if (totalPages <= 1) {
      // Single-call happy path.
      const breeds = toBreeds(first.data, groups);
      options.onProgress?.(1, 1);
      console.log(
        `[Breeds] single-call ok: ${breeds.length} breeds in ${Date.now() - started}ms`,
      );
      logSample(breeds);
      return breeds;
    }

    console.log(
      `[Breeds] server split into ${totalPages} pages, fanning out…`,
    );
    options.onProgress?.(1, totalPages);
    const restPages = Array.from({length: totalPages - 1}, (_, i) => i + 2);
    let done = 1;
    const rest = await Promise.all(
      restPages.map(async p => {
        const data = await fetchBreedsPage(p, BREEDS_MAX_PAGE_SIZE, {signal: options.signal});
        done += 1;
        options.onProgress?.(done, totalPages);
        console.log(`[Breeds] page ${p} ok (${done}/${totalPages})`);
        return data;
      }),
    );
    const merged = [first, ...rest].flatMap(r => r.data);
    const breeds = toBreeds(merged, groups);
    console.log(
      `[Breeds] paged ok: ${breeds.length} breeds in ${Date.now() - started}ms`,
    );
    logSample(breeds);
    return breeds;
  } catch (err) {
    // If the big-page request fails for any reason, fall back to a smaller
    // paged flow before giving up entirely.
    if (options.signal?.aborted) throw err;
    console.warn(
      '[Breeds] single-call failed, falling back to paged fetch:',
      err instanceof Error ? err.message : err,
    );
    return fetchAllBreedsPaged(options, groups);
  }
}

async function fetchAllBreedsPaged(
  options: {signal?: AbortSignal; onProgress?: (done: number, total: number) => void},
  groups?: Map<string, Group>,
): Promise<Breed[]> {
  const first = await fetchBreedsPage(1, BREEDS_CHUNK_PAGE_SIZE, {signal: options.signal});
  const totalPages = first.meta?.pagination?.last ?? 1;
  options.onProgress?.(1, totalPages);
  const restPages = Array.from({length: Math.max(0, totalPages - 1)}, (_, i) => i + 2);
  let done = 1;
  const rest = await Promise.all(
    restPages.map(async p => {
      const data = await fetchBreedsPage(p, BREEDS_CHUNK_PAGE_SIZE, {signal: options.signal});
      done += 1;
      options.onProgress?.(done, totalPages);
      console.log(`[Breeds] (paged) page ${p} ok (${done}/${totalPages})`);
      return data;
    }),
  );
  return toBreeds([first, ...rest].flatMap(r => r.data), groups);
}

function logSample(breeds: Breed[]): void {
  console.log(
    '[Breeds] sample:',
    breeds.slice(0, 3).map(b => ({
      id: b.id,
      name: b.name,
      group: b.groupName ?? b.groupId ?? 'unknown',
      size: b.sizeBand,
      images: b.images.length,
    })),
  );
}

/**
 * Fetch a single breed (for detail refresh/enrichment).
 * 404 on unknown/malformed ids is documented; HttpError bubbles up to React Query
 * where our retry policy correctly does NOT retry 4xx.
 */
export async function fetchBreedById(
  id: string,
  options: {signal?: AbortSignal} = {},
  groups?: Map<string, Group>,
): Promise<Breed> {
  const payload = await fetchJson<BreedResponse>(`/breeds/${id}`, {signal: options.signal});
  const breed = toBreed(payload.data, groups);
  console.log(`[Breed ✓] ${breed.name} · ${breed.images.length} images`, {
    id: breed.id,
    group: breed.groupName ?? breed.groupId ?? 'unknown',
    sizeBand: breed.sizeBand,
    traits: breed.traits,
  });
  return breed;
}
