import React, {useMemo} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import {SceneMap, TabBar, TabView} from 'react-native-tab-view';
import {useTheme} from '@/theme/ThemeProvider';
import {useBreed} from '@/hooks/useBreed';
import {Typo} from '@/components/Text';
import {ErrorView} from '@/components/ErrorView';
import {OverviewTab} from './tabs/OverviewTab';
import {TraitsTab} from './tabs/TraitsTab';
import {GalleryTab} from './tabs/GalleryTab';
import type {RootStackScreenProps} from '@/navigation/types';
import {PawIcon} from '@/components/icons';
import {SIZE_BAND_LABEL} from '@/utils/sizeBuckets';

const {width: SCREEN_W} = Dimensions.get('window');

export function BreedDetailScreen({route}: RootStackScreenProps<'BreedDetail'>) {
  const t = useTheme();
  const {id} = route.params;
  const {data: breed, isLoading, error, refetch} = useBreed(id);
  const layout = useWindowDimensions();

  const [index, setIndex] = React.useState(0);
  const routes = useMemo(
    () => [
      {key: 'overview', title: 'Overview'},
      {key: 'traits', title: 'Traits'},
      {key: 'gallery', title: `Gallery${breed?.images.length ? ` · ${breed.images.length}` : ''}`},
    ],
    [breed?.images.length],
  );

  if (isLoading && !breed) {
    return (
      <View style={[styles.center, {backgroundColor: t.colors.bg}]}>
        <ActivityIndicator color={t.colors.accent} />
      </View>
    );
  }

  if (error && !breed) {
    return (
      <ErrorView
        title="Couldn't load this breed"
        message={error instanceof Error ? error.message : 'Please try again.'}
        onRetry={() => refetch()}
      />
    );
  }

  if (!breed) return null;

  const renderScene = SceneMap({
    overview: () => <OverviewTab breed={breed} />,
    traits: () => <TraitsTab breed={breed} />,
    gallery: () => <GalleryTab breed={breed} />,
  });

  const hero = breed.thumbUrl ?? breed.images[0]?.medium ?? breed.images[0]?.large;

  return (
    <View testID="breed-detail-screen" style={{flex: 1, backgroundColor: t.colors.bg}}>
      <View
        style={[
          styles.hero,
          {
            backgroundColor: t.colors.surfaceAlt,
            height: Math.min(SCREEN_W * 0.65, 280),
          },
        ]}>
        {hero ? (
          <FastImage source={{uri: hero}} resizeMode={FastImage.resizeMode.cover} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={styles.heroPlaceholder}>
            <PawIcon size={56} color={t.colors.textSubtle} />
          </View>
        )}
        <View style={[styles.heroGradient, {backgroundColor: t.colors.overlay}]} />
        <View style={[styles.heroBody, {padding: t.spacing.lg}]}>
          <Typo variant="caption" style={{color: '#F3EEE5'}} weight="700">
            {breed.groupName ?? 'Breed'}  ·  {SIZE_BAND_LABEL[breed.sizeBand]}
          </Typo>
          <Typo testID="breed-detail-title" variant="display" style={{color: '#FFFFFF'}}>
            {breed.name}
          </Typo>
        </View>
      </View>

      <TabView
        navigationState={{index, routes}}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{width: layout.width}}
        renderTabBar={props => (
          <TabBar
            {...props}
            style={{
              backgroundColor: t.colors.bg,
              shadowColor: 'transparent',
              borderBottomColor: t.colors.border,
              borderBottomWidth: StyleSheet.hairlineWidth,
              elevation: 0,
            }}
            indicatorStyle={{backgroundColor: t.colors.accent, height: 2}}
            activeColor={t.colors.text}
            inactiveColor={t.colors.textMuted}
            pressColor={t.colors.surfaceAlt}
            tabStyle={{width: 'auto', paddingHorizontal: 18}}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  hero: {width: '100%', overflow: 'hidden', justifyContent: 'flex-end'},
  heroPlaceholder: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
    opacity: 0.9,
  },
  heroBody: {gap: 4},
});
