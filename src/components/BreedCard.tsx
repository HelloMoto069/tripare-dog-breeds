import React, {memo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import FastImage from 'react-native-fast-image';
import type {Breed} from '@/types/domain';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';
import {ChevronRight, PawIcon} from './icons';
import {SIZE_BAND_LABEL} from '@/utils/sizeBuckets';

type Props = {
  breed: Breed;
  onPress: (breed: Breed) => void;
};

/**
 * Row card for the big list. Memoized so FlatList's windowing doesn't rerender
 * cards when their props haven't changed.
 */
function BreedCardInner({breed, onPress}: Props) {
  const t = useTheme();
  return (
    <Pressable
      testID={`breed-card-${breed.name}`}
      accessibilityRole="button"
      accessibilityLabel={`${breed.name}, ${breed.groupName ?? 'ungrouped'}`}
      onPress={() => onPress(breed)}
      style={({pressed}) => [
        styles.row,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          padding: t.spacing.sm + 2,
          opacity: pressed ? 0.9 : 1,
        },
      ]}>
      <View
        style={[
          styles.thumbWrap,
          {
            backgroundColor: t.colors.surfaceAlt,
            borderRadius: t.radius.md,
          },
        ]}>
        {breed.thumbUrl ? (
          <FastImage
            source={{uri: breed.thumbUrl, priority: FastImage.priority.low}}
            resizeMode={FastImage.resizeMode.cover}
            style={styles.thumb}
          />
        ) : (
          <PawIcon size={28} color={t.colors.textSubtle} />
        )}
      </View>
      <View style={styles.body}>
        <Typo variant="subtitle" numberOfLines={1}>
          {breed.name}
        </Typo>
        <View style={styles.metaRow}>
          <Typo variant="caption" tone="muted" numberOfLines={1}>
            {breed.groupName ?? 'No group'}
          </Typo>
          <Dot color={t.colors.textSubtle} />
          <Typo variant="caption" tone="muted">
            {SIZE_BAND_LABEL[breed.sizeBand]}
          </Typo>
          {breed.hypoallergenic ? (
            <>
              <Dot color={t.colors.textSubtle} />
              <Typo variant="caption" tone="accent" weight="700">
                Hypo
              </Typo>
            </>
          ) : null}
        </View>
      </View>
      <ChevronRight color={t.colors.textSubtle} />
    </Pressable>
  );
}

function Dot({color}: {color: string}) {
  return <View style={[styles.dot, {backgroundColor: color}]} />;
}

export const BreedCard = memo(BreedCardInner, (a, b) => a.breed.id === b.breed.id);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    gap: 12,
  },
  thumbWrap: {
    width: 60,
    height: 60,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {width: '100%', height: '100%'},
  body: {flex: 1, gap: 4},
  metaRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  dot: {width: 3, height: 3, borderRadius: 999},
});
