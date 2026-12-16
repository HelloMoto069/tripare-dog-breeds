import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';

export function SkeletonCard() {
  const t = useTheme();
  const anim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {toValue: 1, duration: 650, useNativeDriver: true}),
        Animated.timing(anim, {toValue: 0.6, duration: 650, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const block = {backgroundColor: t.colors.skeleton} as const;

  return (
    <Animated.View
      style={[
        styles.row,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          padding: t.spacing.sm + 2,
          opacity: anim,
        },
      ]}>
      <View style={[styles.thumb, block, {borderRadius: t.radius.md}]} />
      <View style={styles.body}>
        <View style={[styles.lineLg, block, {borderRadius: 4}]} />
        <View style={[styles.lineSm, block, {borderRadius: 4}]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  thumb: {width: 60, height: 60},
  body: {flex: 1, gap: 8},
  lineLg: {height: 14, width: '55%'},
  lineSm: {height: 10, width: '35%'},
});
