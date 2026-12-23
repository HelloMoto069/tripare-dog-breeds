import React, {useCallback, useMemo, useState} from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  useWindowDimensions,
  type ListRenderItem,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTheme} from '@/theme/ThemeProvider';
import {useBreeds, useGroups} from '@/hooks/useBreeds';
import {useFilteredSections} from '@/hooks/useFilteredSections';
import {useFiltersStore} from '@/store/filtersStore';
import {useNetworkStore} from '@/store/networkStore';
import {useSyncStore} from '@/store/syncStore';
import {SearchBar} from '@/components/SearchBar';
import {SyncBanner} from '@/components/SyncBanner';
import {BreedCard} from '@/components/BreedCard';
import {SectionHeader} from '@/components/SectionHeader';
import {SkeletonCard} from '@/components/SkeletonCard';
import {ErrorView} from '@/components/ErrorView';
import {ActiveFilterStrip} from '@/components/ActiveFilterStrip';
import {FilterSheet} from '@/components/FilterSheet';
import {FilterIcon, PawIcon} from '@/components/icons';
import {Typo} from '@/components/Text';
import {activeFilterCount} from '@/utils/filter';
import type {Breed} from '@/types/domain';
import type {RootStackScreenProps} from '@/navigation/types';

// Fixed-ish item heights. These include the 4dp separator below the row so the
// cumulative offsets stay correct without a second accumulator.
const ROW_H = 84;
const HEADER_H = 40;

type ListItem =
  | {kind: 'header'; title: string; count: number; collapsed: boolean; key: string}
  | {kind: 'breed'; breed: Breed; key: string};

export function BreedListScreen({navigation}: RootStackScreenProps<'BreedList'>) {
  const t = useTheme();
  const {height: screenH} = useWindowDimensions();
  const breedsQuery = useBreeds();
  const groupsQuery = useGroups();
  const isOnline = useNetworkStore(s => s.isOnline);
  const lastSuccessAt = useSyncStore(s => s.lastSuccessAt);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const query = useFiltersStore(s => s.query);
  const setQuery = useFiltersStore(s => s.setQuery);

  const {sections, total, filtered, state: appliedFilters} = useFilteredSections(
    breedsQuery.data,
  );
  const filterCount = useMemo(() => activeFilterCount(appliedFilters), [appliedFilters]);

  const sortBy = useFiltersStore(s => s.sortBy);

  const toggleSection = useCallback((title: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }, []);

  // Flatten sections into a single virtualizable array; precompute offsets so
  // getItemLayout is O(1) during fast scrolls. Collapsed sections contribute
  // their header only — breed rows are skipped entirely so virtualization math
  // stays correct.
  const {items, offsets} = useMemo(() => {
    const flat: ListItem[] = [];
    const off: number[] = [];
    let y = 0;
    for (const sec of sections) {
      const isCollapsed = collapsed.has(sec.title);
      flat.push({
        kind: 'header',
        title: sec.title,
        count: sec.data.length,
        collapsed: isCollapsed,
        key: `h-${sec.title}`,
      });
      off.push(y);
      y += HEADER_H;
      if (isCollapsed) continue;

      const sortedData = [...sec.data].sort((a,b)=> {
        const result = a.name.localeCompare(b.name);
        return sortBy === 'asc' ? result : -result;
      })

      for (const b of sortedData) {
        flat.push({kind: 'breed', breed: b, key: b.id});
        off.push(y);
        y += ROW_H;
      }
    }
    return {items: flat, offsets: off};
  }, [sections, collapsed, sortBy]);

  const onPressBreed = useCallback(
    (b: Breed) => navigation.navigate('BreedDetail', {id: b.id, name: b.name}),
    [navigation],
  );

  const renderItem: ListRenderItem<ListItem> = useCallback(
    ({item}) => {
      if (item.kind === 'header') {
        return (
          <View style={{paddingHorizontal: t.spacing.lg, height: HEADER_H, justifyContent: 'flex-end'}}>
            <SectionHeader
              title={item.title}
              count={item.count}
              collapsed={item.collapsed}
              onToggle={() => toggleSection(item.title)}
            />
          </View>
        );
      }
      return (
        <View style={{paddingHorizontal: t.spacing.lg, height: ROW_H, justifyContent: 'center'}}>
          <BreedCard breed={item.breed} onPress={onPressBreed} />
        </View>
      );
    },
    [onPressBreed, t.spacing.lg, toggleSection],
  );

  const keyExtractor = useCallback((i: ListItem) => i.key, []);

  const getItemLayout = useCallback(
    (_data: ArrayLike<ListItem> | null | undefined, index: number) => {
      const item = items[index];
      const length = item?.kind === 'header' ? HEADER_H : ROW_H;
      return {length, offset: offsets[index] ?? 0, index};
    },
    [items, offsets],
  );

  // Size render windows by screen height — a tall tablet renders more rows up
  // front than a compact phone, keeping first-paint identical in time.
  const viewportRows = Math.max(6, Math.ceil(screenH / ROW_H));
  const initialNumToRender = viewportRows + 2;
  const maxToRenderPerBatch = Math.max(8, Math.ceil(viewportRows / 2));
  const windowSize = Math.max(5, Math.ceil((screenH * 2) / (ROW_H * viewportRows)) + 3);

  const isInitialLoad = breedsQuery.isLoading && !breedsQuery.data;
  const hasError = Boolean(breedsQuery.error);
  const hasData = (breedsQuery.data?.length ?? 0) > 0;

  return (
    <SafeAreaView
      edges={['top']}
      testID="breed-list-screen"
      style={{flex: 1, backgroundColor: t.colors.bg}}>
      <View style={[styles.header, {paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.sm}]}>
        <Typo variant="display">Dog Breeds</Typo>
        <SyncBanner
          isOnline={isOnline}
          isFetching={breedsQuery.isFetching}
          lastSuccessAt={lastSuccessAt}
          hasError={hasError}
          totalRecords={breedsQuery.data?.length}
        />
      </View>

      <View style={[styles.controls, {paddingHorizontal: t.spacing.lg}]}>
        <View style={{flex: 1}}>
          <SearchBar value={query} onChangeText={setQuery} />
        </View>
        <Pressable
          accessibilityLabel={`Open filters${filterCount ? `, ${filterCount} active` : ''}`}
          onPress={() => setSheetOpen(true)}
          style={({pressed}) => [
            styles.filterBtn,
            {
              backgroundColor: filterCount ? t.colors.accent : t.colors.surface,
              borderColor: filterCount ? t.colors.accent : t.colors.border,
              borderRadius: t.radius.lg,
              opacity: pressed ? 0.85 : 1,
            },
          ]}>
          <FilterIcon color={filterCount ? t.colors.accentText : t.colors.text} />
          {filterCount ? (
            <View style={[styles.badge, {backgroundColor: t.colors.accentText}]}>
              <Typo variant="caption" style={{color: t.colors.accent}} weight="700">
                {filterCount}
              </Typo>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ActiveFilterStrip groups={groupsQuery.data ?? []} />

      {isInitialLoad ? (
        <View style={{paddingHorizontal: t.spacing.lg, gap: t.spacing.sm, marginTop: t.spacing.sm}}>
          {Array.from({length: Math.min(10, viewportRows)}).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      ) : hasError && !hasData ? (
        <ErrorView
          message={breedsQuery.error instanceof Error ? breedsQuery.error.message : 'Please try again.'}
          onRetry={() => breedsQuery.refetch()}
        />
      ) : (
        <FlatList
          testID="breed-list"
          data={items}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          initialNumToRender={initialNumToRender}
          maxToRenderPerBatch={maxToRenderPerBatch}
          windowSize={windowSize}
          updateCellsBatchingPeriod={50}
          removeClippedSubviews
          contentContainerStyle={{paddingBottom: t.spacing.xxxl, paddingTop: t.spacing.sm}}
          ListEmptyComponent={
            <EmptyState
              total={total}
              filtered={filtered}
              onClear={() => useFiltersStore.getState().clearAll()}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={breedsQuery.isFetching && hasData}
              onRefresh={() => breedsQuery.refetch()}
              tintColor={t.colors.accent}
            />
          }
        />
      )}

      <FilterSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        groups={groupsQuery.data ?? []}
      />
    </SafeAreaView>
  );
}

function EmptyState({
  total,
  filtered,
  onClear,
}: {
  total: number;
  filtered: number;
  onClear: () => void;
}) {
  const t = useTheme();
  if (total === 0) return null;
  return (
    <View style={{alignItems: 'center', paddingVertical: 48, gap: 10, paddingHorizontal: t.spacing.xl}}>
      <PawIcon size={40} color={t.colors.textSubtle} />
      <Typo variant="title" align="center">
        No breeds match
      </Typo>
      <Typo variant="body" tone="muted" align="center">
        {filtered} of {total} after filters. Try loosening a chip or clearing them.
      </Typo>
      <Pressable
        onPress={onClear}
        style={({pressed}) => [
          styles.clearBtn,
          {
            backgroundColor: t.colors.accent,
            borderRadius: t.radius.pill,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <Typo variant="bodyStrong" tone="inverse">
          Clear filters
        </Typo>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {gap: 2, paddingBottom: 2},
  controls: {flexDirection: 'row', gap: 10, alignItems: 'center', paddingTop: 10, paddingBottom: 4},
  filterBtn: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 14,
    height: 14,
    borderRadius: 999,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtn: {paddingHorizontal: 20, paddingVertical: 10, marginTop: 6},
});
