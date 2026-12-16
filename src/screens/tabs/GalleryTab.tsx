import React, {useCallback, useRef, useState} from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from '@/components/Text';
import type {Breed, BreedImage} from '@/types/domain';
import {ChevronRight, PawIcon} from '@/components/icons';

const {width: SCREEN_W} = Dimensions.get('window');

export function GalleryTab({breed}: {breed: Breed}) {
  const t = useTheme();
  const [page, setPage] = useState(0);
  const listRef = useRef<FlatList<BreedImage>>(null);

  const images = breed.images;

  const horizontalPad = t.spacing.lg;
  const imgW = SCREEN_W - horizontalPad * 2;
  // 4:3 keeps portrait + landscape crops legible without eating the whole
  // tab height; attribution + dots stay in frame on compact devices.
  const imgH = Math.round(imgW * 0.75);
  const snap = imgW + horizontalPad;

  const scrollTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(images.length - 1, index));
      if (clamped === page) return;
      setPage(clamped);
      listRef.current?.scrollToOffset({offset: clamped * snap, animated: true});
    },
    [images.length, page, snap],
  );

  if (!images.length) {
    return (
      <View style={[styles.empty, {padding: t.spacing.xl}]}>
        <PawIcon size={36} color={t.colors.textSubtle} />
        <Typo variant="title" align="center">
          No photos yet
        </Typo>
        <Typo variant="body" tone="muted" align="center">
          The API didn't return any images for this breed.
        </Typo>
      </View>
    );
  }

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.round(x / snap);
    setPage(next);
  };

  const current = images[page];
  const atStart = page === 0;
  const atEnd = page === images.length - 1;

  const renderItem = ({item}: {item: BreedImage}) => (
    <View
      style={[
        styles.card,
        {
          width: imgW,
          height: imgH,
          backgroundColor: t.colors.surfaceAlt,
          borderRadius: t.radius.lg,
        },
      ]}>
      <FastImage
        source={{uri: item.large ?? item.medium ?? item.thumb ?? item.url}}
        resizeMode={FastImage.resizeMode.cover}
        style={StyleSheet.absoluteFill}
      />
      {/* Tap zones sit inside each item so horizontal-swipe gestures still go
          to the FlatList — only a clean tap triggers prev/next. */}
      <Pressable
        accessibilityLabel="Previous image"
        onPress={() => scrollTo(page - 1)}
        disabled={atStart}
        style={styles.leftZone}
      />
      <Pressable
        accessibilityLabel="Next image"
        onPress={() => scrollTo(page + 1)}
        disabled={atEnd}
        style={styles.rightZone}
      />
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={{
        paddingTop: t.spacing.md,
        paddingBottom: t.spacing.xxxl,
      }}
      showsVerticalScrollIndicator={false}>
      <View>
        <FlatList
          ref={listRef}
          data={images}
          keyExtractor={img => img.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={snap}
          snapToAlignment="start"
          contentContainerStyle={{paddingHorizontal: horizontalPad, gap: horizontalPad}}
          onMomentumScrollEnd={onMomentumEnd}
          renderItem={renderItem}
        />

        {!atStart ? (
          <View
            pointerEvents="none"
            style={[styles.arrowHint, styles.arrowLeft, {backgroundColor: t.colors.overlay}]}>
            <View style={{transform: [{rotate: '180deg'}]}}>
              <ChevronRight size={16} color="#FFFFFF" />
            </View>
          </View>
        ) : null}
        {!atEnd ? (
          <View
            pointerEvents="none"
            style={[styles.arrowHint, styles.arrowRight, {backgroundColor: t.colors.overlay}]}>
            <ChevronRight size={16} color="#FFFFFF" />
          </View>
        ) : null}
      </View>

      <View style={[styles.dots, {marginTop: t.spacing.sm}]}>
        {images.map((_, i) => (
          <Pressable
            key={i}
            accessibilityLabel={`Go to image ${i + 1}`}
            onPress={() => scrollTo(i)}
            hitSlop={6}
            style={[
              styles.dot,
              {
                backgroundColor: i === page ? t.colors.accent : t.colors.border,
              },
            ]}
          />
        ))}
      </View>

      {current?.attribution ? (
        <View
          style={{
            paddingHorizontal: t.spacing.lg,
            paddingTop: t.spacing.md,
            gap: 4,
          }}>
          <Typo variant="caption" tone="muted">
            {current.attribution.author ? `© ${current.attribution.author}` : 'Attribution'}
          </Typo>
          {current.attribution.license || current.attribution.source ? (
            <Typo variant="caption" tone="subtle">
              {[current.attribution.license, current.attribution.source]
                .filter(Boolean)
                .join('  ·  ')}
            </Typo>
          ) : null}
          {current.attribution.source_url ? (
            <Typo variant="caption" tone="subtle" numberOfLines={1}>
              {current.attribution.source_url}
            </Typo>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: {alignItems: 'center', gap: 8, marginTop: 24},
  card: {overflow: 'hidden'},
  dots: {flexDirection: 'row', justifyContent: 'center', gap: 6},
  dot: {width: 8, height: 8, borderRadius: 999},
  leftZone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '25%',
  },
  rightZone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: '25%',
  },
  arrowHint: {
    position: 'absolute',
    top: '50%',
    marginTop: -14,
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.7,
  },
  arrowLeft: {left: 10},
  arrowRight: {right: 10},
});
