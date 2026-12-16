import React, {useCallback, useMemo} from 'react';
import {FlatList, StyleSheet, View, type ListRenderItem} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from '@/components/Text';
import {TraitBar} from '@/components/TraitBar';
import {Chip} from '@/components/Chip';
import type {Breed, TraitKey} from '@/types/domain';

const TRAIT_LABELS: Record<TraitKey, string> = {
  energy: 'Energy',
  barking: 'Barking',
  drooling: 'Drooling',
  grooming: 'Grooming',
  shedding: 'Shedding',
  trainability: 'Trainability',
  good_with_dogs: 'Good with dogs',
  exercise_minutes: 'Exercise',
  apartment_friendly: 'Apartment friendly',
  good_with_children: 'Good with children',
  good_with_strangers: 'Good with strangers',
};

const DISPLAY_ORDER: TraitKey[] = [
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

// TraitBar is ~44dp tall with its row padding — keep this in sync with
// TraitBar's layout so getItemLayout stays O(1).
const TRAIT_ROW_H = 44;

type TraitRow = {key: TraitKey; label: string; value: number};

export function TraitsTab({breed}: {breed: Breed}) {
  const t = useTheme();
  const traits = breed.traits;

  const rows = useMemo<TraitRow[]>(() => {
    const out: TraitRow[] = [];
    for (const key of DISPLAY_ORDER) {
      const raw = traits[key];
      if (raw === undefined) continue;
      // exercise_minutes is 0-120; normalise to a 0-5 scale for the shared bar.
      const value = key === 'exercise_minutes' ? Math.min(5, Math.round(raw / 20)) : raw;
      out.push({key, label: TRAIT_LABELS[key], value});
    }
    return out;
  }, [traits]);

  const renderItem: ListRenderItem<TraitRow> = useCallback(
    ({item}) => <TraitBar label={item.label} value={item.value} />,
    [],
  );

  const keyExtractor = useCallback((r: TraitRow) => r.key, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<TraitRow> | null | undefined, index: number) => ({
      length: TRAIT_ROW_H,
      offset: TRAIT_ROW_H * index,
      index,
    }),
    [],
  );

  return (
    <FlatList
      data={rows}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      // The trait list is short, but virtualization still beats a mapped
      // ScrollView because the trait card re-renders when the breed changes.
      initialNumToRender={rows.length}
      windowSize={2}
      contentContainerStyle={{padding: t.spacing.lg, gap: t.spacing.lg, paddingBottom: t.spacing.xxxl}}
      ListHeaderComponent={
        <View style={{gap: t.spacing.md}}>
          {breed.temperament.length ? (
            <View style={{gap: 8}}>
              <Typo variant="overline" tone="muted">
                Temperament
              </Typo>
              <View style={styles.chipRow}>
                {breed.temperament.map(tag => (
                  <Chip key={tag} label={tag} />
                ))}
              </View>
            </View>
          ) : null}
          <Typo variant="overline" tone="muted" style={{marginTop: 4}}>
            Trait profile
          </Typo>
        </View>
      }
      ListEmptyComponent={
        <Typo variant="body" tone="muted" align="center" style={{paddingVertical: 24}}>
          No trait data available for this breed.
        </Typo>
      }
    />
  );
}

const styles = StyleSheet.create({
  chipRow: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
});
