/**
 * API config. The Dog API v2 (swagger.json, Dec 2026) caps `page[size]` at
 * 1000 and falls back to that cap when the parameter is missing — so one GET
 * returns the whole 283–340-record collection, no pagination required.
 *
 * Kept constants for the paged-fetch path too, in case we need to walk the
 * collection in chunks on a constrained network.
 */

export const API_BASE_URL = 'https://dogapi.dog/api/v2';
export const API_TIMEOUT_MS = 15_000;

/** Max page size the API will honour. */
export const BREEDS_MAX_PAGE_SIZE = 1000;
/** Chunk size when we deliberately paginate (small, bandwidth-conscious). */
export const BREEDS_CHUNK_PAGE_SIZE = 48;

export const BREEDS_STALE_MS = 6 * 60 * 60 * 1000;
export const GROUPS_STALE_MS = 7 * 24 * 60 * 60 * 1000;
export const PERSIST_CACHE_KEY = 'tripare.rq.cache.v2';
export const IMAGE_PREFETCH_CONCURRENCY = 4;
