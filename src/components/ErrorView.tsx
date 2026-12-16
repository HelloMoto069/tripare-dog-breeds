import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {Typo} from './Text';

type Props = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorView({title = "Couldn't load breeds", message, onRetry}: Props) {
  const t = useTheme();
  return (
    <View style={[styles.wrap, {padding: t.spacing.xl}]}>
      <Typo variant="title" align="center">
        {title}
      </Typo>
      <Typo variant="body" tone="muted" align="center">
        {message}
      </Typo>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({pressed}) => [
            styles.btn,
            {
              backgroundColor: pressed ? t.colors.accentPressed : t.colors.accent,
              borderRadius: t.radius.pill,
              paddingHorizontal: t.spacing.xl,
              paddingVertical: t.spacing.sm + 2,
            },
          ]}>
          <Typo variant="bodyStrong" tone="inverse">
            Try again
          </Typo>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', gap: 12, marginTop: 40},
  btn: {marginTop: 8},
});
