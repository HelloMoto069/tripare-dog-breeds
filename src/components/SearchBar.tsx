import React from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';
import {SearchIcon, CloseIcon} from './icons';

type Props = {
  value: string;
  onChangeText: (next: string) => void;
  placeholder?: string;
  onClear?: () => void;
};

export function SearchBar({value, onChangeText, placeholder, onClear}: Props) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: t.colors.surface,
          borderColor: t.colors.border,
          borderRadius: t.radius.lg,
          paddingHorizontal: t.spacing.md,
        },
      ]}>
      <SearchIcon color={t.colors.textSubtle} size={18} />
      <TextInput
        testID="search-input"
        style={[styles.input, {color: t.colors.text, ...t.typography.body}]}
        placeholder={placeholder ?? 'Search breeds'}
        placeholderTextColor={t.colors.textSubtle}
        value={value}
        onChangeText={onChangeText}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel="Search breeds"
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityLabel="Clear search"
          onPress={() => (onClear ? onClear() : onChangeText(''))}
          hitSlop={10}>
          <CloseIcon color={t.colors.textMuted} size={16} />
        </Pressable>
      ) : (
        <Typo variant="caption" tone="subtle">
          ⌘
        </Typo>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    height: 46,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
  },
});
