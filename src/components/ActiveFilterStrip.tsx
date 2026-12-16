import React from 'react';
import {Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useFiltersStore} from '@/store/filtersStore';
import {useTheme} from '@/theme/ThemeProvider';
import type {Group} from '@/types/domain';
import {SIZE_BAND_LABEL} from '@/utils/sizeBuckets';
import {isFilterActive} from '@/utils/filter';
import {Typo} from './Text';
import {CloseIcon} from './icons';

type Entry = {key: string; label: string; onRemove: () => void};

export function ActiveFilterStrip({groups}: {groups: Group[]}) {
  const t = useTheme();
  const f = useFiltersStore();
  if (!isFilterActive(f)) return null;

  const entries: Entry[] = [];
  f.groupIds.forEach(id => {
    const g = groups.find(x => x.id === id);
    entries.push({
      key: `g-${id}`,
      label: g?.name ?? 'Group',
      onRemove: () => f.toggleGroup(id),
    });
  });
  f.sizes.forEach(s => {
    entries.push({
      key: `s-${s}`,
      label: SIZE_BAND_LABEL[s],
      onRemove: () => f.toggleSize(s),
    });
  });
  f.coats.forEach(c => {
    entries.push({
      key: `c-${c}`,
      label: `${capitalize(c)} coat`,
      onRemove: () => f.toggleCoat(c),
    });
  });
  if (f.hypoallergenic !== 'any') {
    entries.push({
      key: 'hypo',
      label: f.hypoallergenic === 'yes' ? 'Hypoallergenic' : 'Not hypoallergenic',
      onRemove: () => f.setHypoallergenic('any'),
    });
  }
  f.traitFilters.forEach(tf => {
    entries.push({
      key: `t-${tf.trait}`,
      label: `${prettyTrait(tf.trait)} ≥ ${tf.min}`,
      onRemove: () => f.removeTraitFilter(tf.trait),
    });
  });

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{paddingHorizontal: t.spacing.lg, gap: 8}}
      style={[styles.scroll, {paddingTop: 2, paddingBottom: 6}]}>
      {entries.map(e => (
        <Pressable
          key={e.key}
          accessibilityRole="button"
          accessibilityLabel={`Remove filter ${e.label}`}
          onPress={e.onRemove}
          style={({pressed}) => [
            styles.chip,
            {
              backgroundColor: t.colors.accent,
              borderRadius: t.radius.pill,
              paddingLeft: t.spacing.md,
              paddingRight: t.spacing.xs + 2,
              opacity: pressed ? 0.85 : 1,
            },
          ]}>
          <Typo style={styles.label} numberOfLines={1}>
            {e.label}
          </Typo>
          <View style={styles.xWrap}>
            <CloseIcon size={10} color={t.colors.accent} />
          </View>
        </Pressable>
      ))}
      <View style={{width: t.spacing.md}} />
    </ScrollView>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function prettyTrait(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b./g, c => c.toUpperCase());
}

const styles = StyleSheet.create({
  scroll: {flexGrow: 0},
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    minHeight: 34,
    maxWidth: 260,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.1,
    // paddingBottom: 1,
    // includeFontPadding: true,
    textAlignVertical: 'center',
  },
  xWrap: {
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
