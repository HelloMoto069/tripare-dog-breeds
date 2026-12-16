import React from 'react';
import {Text as RNText, type TextProps, type TextStyle} from 'react-native';
import {useTheme, type Theme} from '@/theme/ThemeProvider';

type Variant = keyof Theme['typography'];
type Tone = 'default' | 'muted' | 'subtle' | 'accent' | 'danger' | 'inverse';

export type TypoProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
  weight?: TextStyle['fontWeight'];
  align?: TextStyle['textAlign'];
};

export function Typo({
  variant = 'body',
  tone = 'default',
  weight,
  align,
  style,
  children,
  ...rest
}: TypoProps) {
  const t = useTheme();
  const base = t.typography[variant];
  const color = pickTone(t, tone);
  return (
    <RNText
      {...rest}
      style={[base, {color}, weight ? {fontWeight: weight} : null, align ? {textAlign: align} : null, style]}>
      {children}
    </RNText>
  );
}

function pickTone(t: Theme, tone: Tone): string {
  switch (tone) {
    case 'muted':
      return t.colors.textMuted;
    case 'subtle':
      return t.colors.textSubtle;
    case 'accent':
      return t.colors.accent;
    case 'danger':
      return t.colors.danger;
    case 'inverse':
      return t.colors.accentText;
    default:
      return t.colors.text;
  }
}
