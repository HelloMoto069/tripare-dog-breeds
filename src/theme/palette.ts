/**
 * Elegant warm-neutral palette with a single accent. Designed to look at home
 * in both light and dark mode without feeling "themey".
 */

export type ThemeColors = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  elevated: string;
  border: string;
  divider: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  accent: string;
  accentPressed: string;
  accentMuted: string;
  accentText: string;
  success: string;
  warning: string;
  danger: string;
  overlay: string;
  skeleton: string;
};

export const lightColors: ThemeColors = {
  bg: '#FBF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EEE5',
  elevated: '#FFFFFF',
  border: '#E6DFD2',
  divider: '#ECE6DA',
  text: '#1F1B16',
  textMuted: '#6E6459',
  textSubtle: '#A09686',
  accent: '#B5593A',
  accentPressed: '#9E4A2E',
  accentMuted: '#F2DACF',
  accentText: '#FFFFFF',
  success: '#4F7C4A',
  warning: '#C08A2A',
  danger: '#B14646',
  overlay: 'rgba(31, 27, 22, 0.45)',
  skeleton: '#EFE7DA',
};

export const darkColors: ThemeColors = {
  bg: '#141210',
  surface: '#1C1A17',
  surfaceAlt: '#232019',
  elevated: '#26231E',
  border: '#2E2A23',
  divider: '#2A2620',
  text: '#F4EFE6',
  textMuted: '#B7AE9F',
  textSubtle: '#7D7467',
  accent: '#E6866A',
  accentPressed: '#D1704F',
  accentMuted: '#3A251D',
  accentText: '#161210',
  success: '#86B07B',
  warning: '#D9B063',
  danger: '#D77676',
  overlay: 'rgba(0, 0, 0, 0.55)',
  skeleton: '#26231E',
};
