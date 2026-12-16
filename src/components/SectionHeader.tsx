import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';
import {ChevronRight} from './icons';

type Props = {
  title: string;
  count: number;
  collapsed?: boolean;
  onToggle?: () => void;
};

/**
 * Section header for the breed list.
 *
 * When `onToggle` is provided, the whole row becomes a Pressable with a
 * chevron on the right: pointing right when collapsed, rotated 90° down when
 * expanded. Tap anywhere on the row to flip the state.
 */
export function SectionHeader({title, count, collapsed = false, onToggle}: Props) {
  const t = useTheme();

  const content = (
    <View style={[styles.wrap, {backgroundColor: t.colors.bg, paddingVertical: t.spacing.sm}]}>
      <Typo variant="overline" tone="muted">
        {title}
      </Typo>
      <View style={styles.right}>
        <Typo variant="overline" tone="subtle">
          {count}
        </Typo>
        {onToggle ? (
          <View style={[styles.chev, {transform: [{rotate: collapsed ? '0deg' : '90deg'}]}]}>
            <ChevronRight size={14} color={t.colors.textSubtle} />
          </View>
        ) : null}
      </View>
    </View>
  );

  if (!onToggle) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} section, ${count} breeds`}
      accessibilityState={{expanded: !collapsed}}
      onPress={onToggle}
      hitSlop={6}
      style={({pressed}) => ({opacity: pressed ? 0.7 : 1})}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  right: {flexDirection: 'row', alignItems: 'center', gap: 8},
  chev: {width: 14, height: 14, alignItems: 'center', justifyContent: 'center'},
});
