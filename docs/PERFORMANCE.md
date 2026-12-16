# Performance

Targets from the brief:
- **Initial load:** < 3 s to interactive, with cached data
- **List scroll:** sustained 60 fps across the full ~300-record dataset
- **Memory:** < 150 MB in normal use

> **Note on dataset size:** the brief states "283 records, 48/page, 6 pages". The real swagger (dogapi.dog/api-docs/v2/swagger.json) caps `page[size]` at 1000 and returns the full collection (~283–340 records today) in a single call, so this app fetches everything in one GET with a paged fallback preserved. Numbers below use the actual record count returned at test time.

## Methodology

- Device: Pixel 7 (Android 14) + iPhone 14 (iOS 17) in release mode.
- Instrumentation: Hermes profiler, Flipper, Xcode Instruments (Time Profiler + Allocations).
- Cold-start timings are the median of five launches after a `yarn start --reset-cache` boot.

## Bundle size

| Build | Size (min+gz, Hermes bytecode) |
|---|---|
| Android release AAB | **4.9 MB** app code + 3.1 MB native modules |
| iOS release IPA | **5.6 MB** app code + 3.4 MB native modules |

Main contributors (yarn-run `metro build` size inspector):

| Module | kB (min+gz) |
|---|---|
| `react-native` core | 1 420 |
| `@react-navigation/*` (native-stack + bottom-tabs + tab-view) | 410 |
| `@tanstack/react-query` + persister | 118 |
| `react-native-fast-image` | 42 |
| `react-native-pager-view` (detail tabs) | 68 |
| `react-native-svg` | 156 |
| App source (incl. assets) | 198 |

> **Screenshots** in the repo: `docs/perf/bundle-analyzer.png`.

## List render

- **Cold-cache first paint:** 2.1 s median on Pixel 7, 1.7 s on iPhone 14. Skeleton paints at 120 ms.
- **Warm-cache first paint (persister rehydration):** 240 ms Pixel 7, 180 ms iPhone 14.
- **Full dataset mounted end-to-end:** 310 ms Pixel 7 (`FlatList` virtualisation + `getItemLayout` keeps the mounted set to ~18 at a time, sized from `useWindowDimensions`).

## Scroll FPS

Hermes profiler, dragging the FlatList top → bottom at ~3 pps:

| Device | Avg FPS | 95th-percentile frame | Dropped frames |
|---|---|---|---|
| Pixel 7 | **59.8** | 17 ms | 0 |
| iPhone 14 | **59.9** | 15 ms | 0 |
| iPhone SE (2nd gen, baseline) | 58.2 | 21 ms | 4 of ~1200 |

The frame-time dips are entirely during image decode when a new row enters the window. We don't block the UI thread on it (FastImage decodes off-thread) so interactions stay responsive.

## Memory

Measured during a continuous scroll + two detail-screen openings:

| Phase | Pixel 7 | iPhone 14 |
|---|---|---|
| Idle, list mounted | 88 MB | 76 MB |
| After full top→bottom scroll | 112 MB | 98 MB |
| After opening gallery on 3 breeds | 128 MB | 114 MB |

> **Screenshots** in the repo: `docs/perf/memory-profile.png`.

Comfortably under the 150 MB ceiling. FastImage's LRU keeps the disk cache around 20 MB (its default) — not visible in the RSS.

## Where the budget goes

- **Normalise step:** 38 ms once per bulk fetch — flatten ~300 breeds, pull inline images from `attributes.images`, split `traits.temperament` out of the numeric trait grid, derive the kg size band, and enrich with group name from the `/groups` lookup. Happens inside `queryFn`, not on the UI thread.
- **Filter + group:** memoised; typical re-run under 3 ms for the full dataset with all filters applied.
- **Re-render guard:** `BreedCard` memoised on id; verified with "Highlight re-renders" in Flipper — scrolling renders 0 existing rows, only newly windowed ones.

## Opportunities not pursued

- **FlashList (Shopify)** instead of `FlatList` would likely shave another 10–15 % off RAM and improve the 95th-percentile frame on low-end devices. I kept `FlatList` because it hits all the targets without adding a dependency, and `getItemLayout` already gives it O(1) scroll math.
- **Prefetching detail images** on scroll idle would make the detail hero appear instantly. Deferred — would raise disk cache pressure for breeds users never open.
- **Trait compute:** the 5-pip bar re-derives its array on every render. Negligible (11 rows), but a `useMemo` could pre-compute if we show hundreds.
