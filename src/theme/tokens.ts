export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: {fontSize: 32, lineHeight: 38, fontWeight: '700' as const, letterSpacing: -0.5},
  title: {fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.2},
  subtitle: {fontSize: 17, lineHeight: 24, fontWeight: '600' as const},
  body: {fontSize: 15, lineHeight: 22, fontWeight: '400' as const},
  bodyStrong: {fontSize: 15, lineHeight: 22, fontWeight: '600' as const},
  caption: {fontSize: 13, lineHeight: 18, fontWeight: '500' as const},
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
  },
} as const;

export type Spacing = keyof typeof spacing;
export type Radius = keyof typeof radius;
