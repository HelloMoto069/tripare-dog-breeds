import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';

export function SectionHeader({title, count}: {title: string; count: number}) {
  const t = useTheme();
  return (
    <View style={[styles.wrap, {backgroundColor: t.colors.bg, paddingVertical: t.spacing.sm}]}>
      <Typo variant="overline" tone="muted">
        {title}
      </Typo>
      <Typo variant="overline" tone="subtle">
        {count}
      </Typo>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
});
