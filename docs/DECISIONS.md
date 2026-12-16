# Technical decisions

## State management: Zustand + React Query

**Pick:** Zustand for client state (filters, network, sync metadata). React Query for server state (breeds, groups).

**Why:** Breeds are server data with clear fetch/stale semantics. React Query owns that story (retries, dedup, persistence, reconnect, background refetch) so I don't reinvent it. The remaining state — the filter sheet, the current search text, which filters are active — is genuinely client state, so Zustand's 1 KB store beats shipping Redux Toolkit for five slices. Jotai would be fine too; Zustand just has a slimmer API for a code base this size.

**What I rejected:** Redux Toolkit (too much boilerplate for ~4 pieces of client state), raw Context (would re-render every child on any filter change — death for a ~300-row list).

## Data persistence: AsyncStorage via React Query's persister

**Pick:** `@react-native-async-storage/async-storage` + `@tanstack/query-async-storage-persister`.

**Why:** The whole dataset serialises to roughly 200–400 KB of JSON. That fits comfortably under AsyncStorage's ~6 MB per-key window and reads in well under 100 ms on the devices I care about. Pairing it with React Query's built-in persister means "offline-first" is three lines of config instead of a WatermelonDB schema, migrations, and a sync engine I don't actually need for read-only data. The throttle (`throttleTime: 1000`) keeps writes off the hot path.

**When I'd switch:** If the app grew to show transactional data (favourites, offline edits, multi-user state), I'd reach for WatermelonDB — its observer model and SQLite-backed query layer start paying off once you're mutating locally.

## Offline sync strategy

1. Serve cache first on every screen (`initialData` for detail, persister rehydration for list).
2. Mark data stale after 6 h for breeds, 7 days for groups — breed metadata barely changes.
3. On reconnect (`NetInfo.addEventListener`), explicitly invalidate the breeds + groups queries. React Query also refetches on reconnect by default, but explicit invalidation also wakes queries that aren't currently mounted.
4. Persist `lastSuccessAt` / `lastAttemptAt` in a tiny sibling AsyncStorage table (`syncMeta.ts`) so the UI can show accurate freshness even on a cold launch where the in-memory store is empty.

## Payload richness vs. row count

The brief calls it out explicitly: these ~300 rows are *not* flat. Each row carries nested traits (11 numbers inside `attributes.traits`), coat info, origin, and up to 9 inline image refs with thumb/medium/large/attribution. The whole normalised `Breed[]` is ~300–400 KB JSON / ~1.8 MB in-memory. That's totally fine for the list, but it matters for scroll perf because:

- `BreedCard` is `React.memo` on `breed.id` — a prop change elsewhere (e.g. theme) won't rerender every row.
- The list only reads `thumbUrl`, `name`, `groupName`, `sizeBand`, `hypoallergenic` — all shallow — so the memoised comparison stays cheap.
- Filter/group work runs once in `useFilteredSections` (`useMemo`), not per row.
- `FlatList` + flattened section headers + `getItemLayout` → O(1) scroll offsets; windowing is sized from `useWindowDimensions` so first-paint stays similar on a tall tablet vs. a compact phone.

The alternative — fetching only skeleton rows for the list and hydrating detail on tap — would save memory but double the time-to-interactive on cold boot, which is the harder metric to recover.

## Image caching strategy

- **List:** cache the **thumb** variant only. 60 × 60 slot, so medium/large is wasted bandwidth.
- **Detail hero:** medium → large progressive — `FastImage` serves whichever variant it already has and upgrades on screen entry.
- **Gallery:** prefer `large`, fall back to `medium`/`thumb`. We do not pre-fetch the full gallery on list scroll; it would blow through the cache size budget for breeds users never open.
- `react-native-fast-image` handles disk eviction (LRU) itself, so we don't manage it manually.

## API client: fetch + manual retry

**Pick:** a tiny `fetchJson` with `AbortController` timeouts, exponential backoff (300 ms · 3^n + jitter), and selective retry (network errors + 5xx, never 4xx).

**Why:** Dog API v2 is a flat read endpoint; shipping axios for one call isn't worth the 30 KB. React Query handles retry across queries; this HTTP layer handles retry *within* one query call. Two retry loops look redundant until you watch what they do: the HTTP retry catches a hiccup mid-fetch (say, a flaky Wi-Fi handshake), React Query retries if the whole thing still ends up throwing — different failure modes, different horizons.

## Single-call fetch vs. paginated fan-out

**Pick:** one `GET /breeds?page[size]=1000&filter[has_images]=true`, with a paged fallback preserved.

**Why:** The brief described a 6-page fan-out of 48-per-page merges, but the real swagger (dogapi.dog/api-docs/v2/swagger.json, read Dec 2026) caps `page[size]` at 1000 and falls back to that cap when the parameter is missing — a plain request returns the entire collection. Two-page or six-page merges are pure latency for no benefit, and a half-merged dataset (say 240/340) is strictly worse UX than cached-plus-banner. I kept the paged fallback (`fetchAllBreedsPaged`, 48/page fan-out via `Promise.all`) wired as a graceful degrade: if the server ever rejects the big page size — rate-limiting, policy change, old deploy — we walk `meta.pagination.last` with the small size without a user-visible failure.

The API also has **no `include=` support** (confirmed by a 500 on `?include=group,images`), so group names are enriched client-side by looking up `relationships.group.data.id` against the separately-fetched `/groups` payload inside the breeds query.

## Navigation: React Navigation (native stack + tab view)

**Pick:** `@react-navigation/native-stack` for the main flow; `react-native-tab-view` for the three detail tabs.

**Why:** Native stack maps to UIKit / Fragment so transitions feel right. The material-top-tabs variant also works but I went with `react-native-tab-view` because it gives me full control over the `TabBar` styling in one place, without pulling in Material styling.

## Why no `any` and why `noUncheckedIndexedAccess`

The API returns loose JSON:API; one malformed relationship can crash a naive parser. Strict TS + `noUncheckedIndexedAccess` forces the normaliser to confront "this might be undefined" at the point where it is — not at runtime in prod. All runtime boundaries use `unknown` → typed guard (see `BreedsListResponse`).
