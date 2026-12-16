# Architecture

## Layers

```
┌───────────────────────────────────────────────────────┐
│   UI  (screens, components)                           │
│      BreedListScreen · BreedDetailScreen              │
│      SearchBar · FilterSheet · BreedCard · TraitBar   │
└───────────▲────────────────────────────▲──────────────┘
            │ hooks (react-query, zustand)              
┌───────────┴────────────────────────────┴──────────────┐
│   State                                               │
│      queryClient (server state)                       │
│      filtersStore / networkStore / syncStore (client) │
└───────────▲────────────────────────────▲──────────────┘
            │ queryFn / mutationFn                       
┌───────────┴────────────────────────────┴──────────────┐
│   Data                                                │
│      api/breeds.ts   api/groups.ts   api/http.ts      │
│      normalize.ts (API → domain)                      │
└───────────▲────────────────────────────▲──────────────┘
            │ fetch                                      
┌───────────┴───────────────┐ ┌──────────┴──────────────┐
│  Dog API v2 (network)     │ │  AsyncStorage (disk)    │
│  dogapi.dog/api/v2        │ │  react-query persister  │
└───────────────────────────┘ └─────────────────────────┘
```

## Data flow

```mermaid
flowchart LR
    A[Dog API v2] -->|single call, page[size]=1000| B[api/breeds.ts]
    A2[GET /groups] --> B
    B -->|normalize + group enrich| C[(React Query cache)]
    C -->|async-storage persister| D[(AsyncStorage)]
    C --> E[useBreeds]
    E --> F[useFilteredSections<br/>filter + group by]
    F --> G[BreedListScreen]
    G -->|tap| H[BreedDetailScreen]
    H -->|seed from list cache| I[useBreed]
    I -->|background refresh| A
    J[NetInfo] -->|reconnect| C
```

### Read path (first launch, online)
1. `queryClient` hydrates from AsyncStorage (empty on first launch).
2. `useBreeds` first resolves `/groups` (cached or inline), then fires `fetchAllBreeds`, which makes **one** `GET /breeds?page[size]=1000&filter[has_images]=true` — the swagger spec caps `page[size]` at 1000 and the full collection (~283–340 records) fits in a single response. A paged fallback (`meta.pagination.last` walk, then a 48-per-page fan-out) kicks in only if the server rejects the large size.
3. `normalize.ts` flattens JSON:API `data`/`relationships` into plain `Breed` objects, reads `attributes.images[]` directly (the API has no `include` support), splits `traits.temperament` out of the numeric trait grid, and derives a `sizeBand` from the kg weight ranges.
4. React Query stores the result; the AsyncStorage persister serialises it throttled at 1 s.
5. UI renders a `FlatList` with flattened section headers (`getItemLayout` for O(1) scroll); `useFilteredSections` memoises the filter+group work.

### Read path (second launch, offline)
1. Persister rehydrates `['breeds','all']` → UI paints immediately.
2. `useBreeds` would normally refetch, but React Query honours `staleTime` (6 h) and skips the call.
3. `networkStore` hears from NetInfo that we're offline and `SyncBanner` renders *"Offline · showing data from 2 h ago"*.

### Read path (detail screen)
1. `useBreed(id)` seeds `initialData` from the bulk list cache — the detail screen paints with zero network.
2. In the background, it calls `GET /breeds/:id` for an authoritative refresh (traits/images can change independently of the list payload).

### Sync lifecycle
- Every successful bulk fetch writes `lastSuccessAt` to AsyncStorage (via `syncMeta.ts`) and to `syncStore`.
- Failed attempts update `lastAttemptAt` only; the banner can then say *"Sync failed · showing data from 2 h ago"* without touching the data.
- When `NetInfo` flips from offline → online, `networkStore` invalidates the breed and group queries, which triggers a soft refetch.

## Performance notes

- **List:** `FlatList` with section headers flattened into the item stream, `getItemLayout` giving O(1) scroll offsets, `removeClippedSubviews`, and window sizes derived from `useWindowDimensions` (a tablet renders more rows up front than a phone). Cards are `React.memo` on breed id.
- **Images:** `react-native-fast-image` for list thumbs and detail hero. Thumbs ask for `priority: low` so scrolling never contends with the hero image loading.
- **Compute:** `useFilteredSections` runs the filter pipeline once per `(breeds, filters)` change; the search string is debounced 220 ms so a fast typist does not trigger six re-renders.
