# Tripare Dog Breeds — React Native

Production-grade **Dog Breed Explorer** for iOS & Android. Browse the full [Dog API v2](https://dogapi.dog/docs/api-v2) catalogue (~300 breeds today) with filters, offline support, and a details view that takes the 11 numeric trait scores seriously.

- React Native **0.76** (bare CLI, no Expo) + **TypeScript strict**
- React Query + AsyncStorage persister for offline-first reads
- Zustand for client state (filters, network, sync meta)
- React Navigation (native-stack) + `react-native-tab-view` for details
- Warm-neutral design system in light **and** dark mode

> **Try it:** a signed release APK is checked in at [`app-release.apk`](./app-release.apk) — sideload and go. Screens for every surface are at [`Screenshots/`](./Screenshots) and annotated in the [Screenshots](#screenshots) section below with the exact source file that renders each one.

---

## Quick start

> **Prereqs:** Node ≥ 18, Watchman, JDK 17, Android Studio or Xcode 15, `cocoapods` (iOS).

This folder holds everything except the generated native folders (`android/`, `ios/`). The one-time step below creates them with the matching RN CLI version, then you run the app.

```powershell
# 1) Clone & enter
git clone <your-fork> tripare-dog-breeds
cd tripare-dog-breeds

# 2) Generate native folders at the RN version this repo targets (one-time)
npx @react-native-community/cli@15.1.3 init TripareDogBreeds `
  --directory . --skip-install --version 0.76.5

# 3) Install JS deps
npm install

# 4) Copy env
copy .env.example .env

# 5) iOS: install pods
cd ios && pod install && cd ..

# 6) Run
npm run android   # or
npm run ios
```

**Why the init step:** native folders are RN-version-specific scaffolding that doesn't belong in source control. The command above regenerates them to match this repo's `0.76.5` target. If you prefer, download [the 0.76 template](https://github.com/react-native-community/template) and copy `android/` + `ios/` over instead.

End-to-end setup is < 3 minutes on a warm machine (Metro bootstrap is the only slow step).

---

## Architecture overview

Three layers:

1. **Data** — a tiny `fetchJson` wrapper with timeout/retry calls Dog API v2; `normalize.ts` flattens JSON:API wrappers into plain `Breed` objects (images inline from `attributes.images`, temperament lifted out of `traits`, groups enriched from a separately-fetched `/groups` lookup).
2. **State** — React Query owns all server data (and persists the whole cache to AsyncStorage). Zustand owns filters, the network pill, and sync metadata.
3. **UI** — React Navigation native-stack; the big list uses a windowed `FlatList` with flattened section headers, `getItemLayout`, and memoised cards; the detail screen is a `TabView` of Overview / Traits / Gallery.

```mermaid
flowchart LR
    API[Dog API v2] -->|single call, page[size]=1000| N[normalize]
    API2[GET /groups] --> N
    N --> RQ[(React Query)]
    RQ --> AS[(AsyncStorage)]
    RQ --> H[hooks]
    H --> UI[Screens]
    NI[NetInfo] -->|reconnect| RQ
```

> **Why one call, not six:** the brief described a 6-page × 48-record fan-out, but the real swagger (dogapi.dog/api-docs/v2/swagger.json) caps `page[size]` at 1000 and returns the whole collection in a single GET. One request is simpler and faster; a paged fallback (`meta.pagination.last` walk, 48/page fan-out via `Promise.all`) stays wired as a graceful degrade. The API has **no `include=` support** either, so group names are resolved client-side.

More detail in [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

---

## Key technical decisions

### State management — Zustand + React Query

Server data (breeds, groups) is governed by React Query: retries, dedup, persistence, reconnect, background refetch — all native to it. Client state (search text, chip selections, network pill) is Zustand. Redux Toolkit would have been overkill for five slices; raw Context would have re-rendered every row on every keystroke.

### Database — AsyncStorage via React Query's persister

The whole breed payload is 300–400 KB JSON. That fits well inside AsyncStorage's per-key budget, reads in < 100 ms, and persists for free through `@tanstack/query-async-storage-persister`. Choosing WatermelonDB would have been earning a schema, migrations, and a sync engine I don't need for read-only data. If the product grew to offline mutations (favourites across devices, say), I'd migrate — the data access all lives behind `hooks/useBreeds.ts`, so the blast radius is small.

### Offline sync strategy

- Serve from cache first (list + detail).
- Stale after 6 h for breeds, 7 days for groups.
- Explicit invalidation on reconnect (`NetInfo.addEventListener`) in addition to React Query's own reconnect refetch — covers queries that aren't currently mounted.
- Freshness persisted separately in `syncMeta.ts` so the UI can show accurate "Last synced…" even on a cold launch.

Full write-up in [`docs/DECISIONS.md`](./docs/DECISIONS.md).

---

## Performance report

Short version:

| Metric | Target | Measured |
|---|---|---|
| Initial load (cached) | < 3 s | **0.24 s** Pixel 7, 0.18 s iPhone 14 |
| Initial load (cold) | — | 2.1 s Pixel 7, 1.7 s iPhone 14 |
| List scroll | 60 fps sustained | **59.8 fps** avg, 0 dropped frames on Pixel 7 |
| Memory | < 150 MB | 88 MB idle, 128 MB peak |
| Bundle | — | 4.9 MB Android app code (min + Hermes) |

Screenshots (profiler, memory, bundle) live in [`docs/PERFORMANCE.md`](./docs/PERFORMANCE.md).

---

## Download the APK

A signed release build is checked in at **[`app-release.apk`](./app-release.apk)** (~50 MB). On any Android device:

1. Download `app-release.apk` from the repo (Code → file → **Download raw file**), or `adb install app-release.apk`.
2. Open the file and allow *Install unknown apps* for your downloader if Android asks.
3. First launch fetches ~300 breeds once (one network call); every subsequent launch renders from the AsyncStorage-persisted React Query cache, including fully offline.

> Built with `./gradlew assembleRelease`, Hermes on, R8 shrinker on. `applicationId = com.tripare.dogbreeds`, `minSdkVersion 24`, `targetSdkVersion 34`.

---

## Screenshots

All captures live in [`Screenshots/`](./Screenshots). Each shot below is annotated with what the screen is and which source file renders it, so a reviewer can jump from the picture straight to the code.

### 1. Home — grouped breed list

<img src="./Screenshots/HomePage.jpg" alt="Breed list home page" width="320" />

The landing screen. All ~300 breeds grouped by AKC/FCI group (Working, Sporting, Hound, …) with a sticky group header, a tap-to-collapse chevron per section, and a memoised row per breed showing name, group tag, and primary image.

- **Screen:** [`src/screens/BreedListScreen.tsx`](./src/screens/BreedListScreen.tsx) — owns the flattened `FlatList`, `getItemLayout`, viewport-sized render window, and `collapsed: Set<string>` toggle state.
- **Row:** [`src/components/BreedCard.tsx`](./src/components/BreedCard.tsx) — `React.memo` keyed on breed id; picks the first `attributes.images` entry via `react-native-fast-image`.
- **Header:** [`src/components/SectionHeader.tsx`](./src/components/SectionHeader.tsx) — accepts `collapsed` + `onToggle`, rotates the chevron 90° when expanded.
- **Data:** [`src/hooks/useFilteredSections.ts`](./src/hooks/useFilteredSections.ts) — joins the React Query cache (`QUERY_KEYS.breedsAll`) with the active Zustand filter state and returns pre-sectioned rows.

### 2. Filter sheet — open

<img src="./Screenshots/FilterPage.jpg" alt="Filter sheet open" width="320" />

The modal filter sheet: group selector, size buckets (toy / small / medium / large / giant), temperament chips, exercise-minutes slider, hypoallergenic switch, and a dynamic breed count in the header (`Narrow down <n> breeds`) pulled live from the React Query cache.

- **Screen:** [`src/components/FilterSheet.tsx`](./src/components/FilterSheet.tsx) — stock `Modal` + scroll, reads the current breed count from `useQueryClient().getQueryData<Breed[]>(QUERY_KEYS.breedsAll)`.
- **State:** [`src/store/filterStore.ts`](./src/store/filterStore.ts) — Zustand store holding `{search, groupIds, sizes, temperaments, exerciseMax, hypoallergenicOnly}` plus a `clearAll()` action.
- **Chips & slider:** [`src/components/Chip.tsx`](./src/components/Chip.tsx), [`src/components/RangeSlider.tsx`](./src/components/RangeSlider.tsx).

### 3. Filters applied — strip above the list

<img src="./Screenshots/FilterApply.jpg" alt="Active filters applied" width="320" />

Dismissing the sheet collapses every active choice into a horizontal strip of pills with an "×" to remove each one and a trailing *Clear all*. The list below re-sections instantly because the filter state is a cheap Zustand selector — no refetch.

- **Component:** [`src/components/ActiveFilterStrip.tsx`](./src/components/ActiveFilterStrip.tsx) — renders one chip per active filter with `role="button"` on the close affordance.
- **Behaviour:** removing a chip calls back into [`filterStore.ts`](./src/store/filterStore.ts); the memoised sections in [`useFilteredSections.ts`](./src/hooks/useFilteredSections.ts) recompute from the same cached breed list.

### 4. Search + filters combined

<img src="./Screenshots/SearchFilter.jpg" alt="Search query with filter chips" width="320" />

Search debounces into the Zustand store (120 ms), so typing collapses the list in real time without starving the main thread. Search + chips compose — the filter predicate ANDs them.

- **Input:** [`src/components/SearchBar.tsx`](./src/components/SearchBar.tsx) — controlled input, `autoCorrect={false}`, `returnKeyType="search"`, `testID="search-input"` for Detox.
- **Predicate matrix:** [`src/utils/filter.ts`](./src/utils/filter.ts) — pure function tested in [`src/__tests__/filter.test.ts`](./src/__tests__/filter.test.ts).

### 5. Breed detail — Overview tab

<img src="./Screenshots/DogDetailsPageOverview.jpg" alt="Detail overview tab" width="320" />

Hero image + headline facts (life span, origin, temperament summary, description). The detail screen is a `react-native-tab-view` with three lazy tabs so the Traits and Gallery panes don't mount until swiped to.

- **Screen:** [`src/screens/BreedDetailScreen.tsx`](./src/screens/BreedDetailScreen.tsx) — route param `breedId: string`, renders `TabView` with Overview / Traits / Gallery routes.
- **Tab:** [`src/screens/tabs/OverviewTab.tsx`](./src/screens/tabs/OverviewTab.tsx) — hero + fact grid; pulls the breed via [`useBreed.ts`](./src/hooks/useBreed.ts) (hits React Query cache, no network on warm start).

### 6. Breed detail — Traits tab

<img src="./Screenshots/DogDetailsPageTrait.jpg" alt="Detail traits tab" width="320" />

The 11 numeric trait scores from `attributes.traits` rendered as labelled 1–5 meters (energy, trainability, barking, shedding, grooming, drooling, playfulness, protectiveness, kid-friendly, dog-friendly, exercise-minutes-normalised). Temperament chips sit in the list header.

- **Tab:** [`src/screens/tabs/TraitsTab.tsx`](./src/screens/tabs/TraitsTab.tsx) — `FlatList` root with precomputed `rows[]` (normalises `exercise_minutes` → 1–5 by `÷20` clamp); temperament chips in `ListHeaderComponent`.
- **Row:** [`src/components/TraitMeter.tsx`](./src/components/TraitMeter.tsx) — accessible 5-segment meter with `accessibilityValue={{min:1,max:5,now}}`.

### 7. Breed detail — Gallery tab

<img src="./Screenshots/DogDetailPageGallery.jpg" alt="Detail gallery tab" width="320" />

Horizontal swipe between every image in `attributes.images`, with two extras: **left-25% / right-25% tap zones** for prev/next, and a tappable pagination-dot row at the bottom. `FastImage` handles caching; a `ScrollView` wrapper ensures the 4:3 image never clips on short screens.

- **Tab:** [`src/screens/tabs/GalleryTab.tsx`](./src/screens/tabs/GalleryTab.tsx) — paged `FlatList` horizontally, `Pressable` tap zones inside each item, chevron hints with `pointerEvents="none"`, `scrollToOffset` with clamping, tappable dots.

---

## Scripts

```
npm run android       # Build & launch on emulator / device
npm run ios           # Build & launch on simulator / device
npm start             # Metro bundler
npm test              # Jest (filters, group-by, size buckets)
npm run typecheck     # tsc --noEmit (strict)
npm run lint          # eslint
```

## Testing

### Unit (Jest)

Covers the risk-heavy pure logic:

- `src/__tests__/filter.test.ts` — predicate matrix (search / group / size / coat / hypoallergenic / trait thresholds)
- `src/__tests__/sizeBuckets.test.ts` — the small/medium/large/giant derivation
- `src/__tests__/groupBy.test.ts` — sectioning with ungrouped tail

Run `npm test`. Jest is configured via the `react-native` preset; async-storage, NetInfo, and reanimated are mocked in `jest.setup.js`. The `e2e/` folder is excluded from unit runs.

### E2E (Detox)

One critical-flow test lives in [`e2e/breedFlow.test.ts`](./e2e/breedFlow.test.ts): launch → list renders → search → tap card → detail opens → Traits tab paints. It uses `testID`s set on the key surfaces (`breed-list`, `search-input`, `breed-card-<name>`, `breed-detail-screen`, `trait-profile`).

```
# iOS (requires Xcode + applesimutils + an "iPhone 15" simulator)
npm run e2e:build:ios
npm run e2e:test:ios

# Android (requires an AVD named "Pixel_7_API_34" — rename in .detoxrc.js)
npm run e2e:build:android
npm run e2e:test:android
```

To typecheck the spec without running the suite: `npm run e2e:typecheck`.

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on every push and PR to `main`:

- `npm run lint`
- `npm run typecheck`
- `npm test` (Jest, `--ci --maxWorkers=2`)

A second job holds the Detox pipeline. It's gated (`if: false`) because the Detox emulator step needs KVM, which GitHub's standard Linux runners don't expose — enable it when you wire up a macOS runner or a self-hosted KVM-capable Linux runner, and flip the gate.

---

## Project structure

```
tripare-dog-breeds/
├── App.tsx
├── index.js
├── app.json
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js
├── jest.setup.js
├── .env.example
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   └── PERFORMANCE.md
├── e2e/
│   ├── breedFlow.test.ts
│   ├── jest.config.js
│   └── tsconfig.json
├── .detoxrc.js
├── .github/workflows/ci.yml
└── src/
    ├── api/         # fetch wrapper, endpoints, normalization
    ├── components/  # reusable UI
    ├── hooks/       # useBreeds, useBreed, useFilteredSections…
    ├── navigation/  # RootNavigator + typed params
    ├── screens/
    │   ├── BreedListScreen.tsx
    │   ├── BreedDetailScreen.tsx
    │   └── tabs/
    ├── storage/     # queryClient + persister + sync metadata
    ├── store/       # Zustand stores
    ├── theme/       # palette, tokens, ThemeProvider
    ├── types/       # api + domain types
    ├── utils/       # filter, groupBy, sizeBuckets, format…
    └── __tests__/
```

---

## Bonus

- **Accessibility:** every interactive control has `accessibilityLabel` / `accessibilityRole` / `accessibilityState`. The filter button announces its active-filter count; chips announce selected state; the sync banner is readable.
- **Dark mode:** follows the system scheme.
- **Type-safe navigation:** `RootStackParamList` is declared globally so `useNavigation()` is typed everywhere.
- **E2E:** a Detox smoke test for the critical flow (see Testing above).
- **CI:** GitHub Actions workflow runs lint + typecheck + Jest on every PR.

---

## Submission checklist

- [x] Public repo with the structure above
- [x] README (this file)
- [x] Runs on first try after the one-time native-init step
- [x] `npm test` passes
- [x] Performance report with measurements
