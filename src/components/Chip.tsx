import React from 'react';
import {Pressable, StyleSheet, View, type ViewStyle} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  rightAdornment?: React.ReactNode;
  accessibilityLabel?: string;
};

export function Chip({label, selected, onPress, style, rightAdornment, accessibilityLabel}: ChipProps) {
  const t = useTheme();
  const bg = selected ? t.colors.accent : t.colors.surface;
  const border = selected ? t.colors.accent : t.colors.border;
  const textTone = selected ? 'inverse' : 'default';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{selected: Boolean(selected)}}
      onPress={onPress}
      style={({pressed}) => [
        styles.chip,
        {
          backgroundColor: bg,
          borderColor: border,
          opacity: pressed ? 0.85 : 1,
          borderRadius: t.radius.pill,
          paddingHorizontal: t.spacing.md,
          paddingVertical: t.spacing.xs + 2,
        },
        style,
      ]}>
      <Typo variant="caption" tone={textTone} weight="600">
        {label}
      </Typo>
      {rightAdornment ? <View style={{marginLeft: 6}}>{rightAdornment}</View> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: StyleSheet.hairlineWidth * 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
