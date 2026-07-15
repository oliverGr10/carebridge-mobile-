import '@/global.css';

import { Platform } from 'react-native';

export const Brand = {
  blue: '#0077b6',
  blueDark: '#005f92',
  cyan: '#00b4d8',
  cyanLight: '#7ce7f9',
  sky: '#ddf1fa',
  navy: '#0b161b',
  navyCard: '#0c2129',
} as const;

export const Colors = {
  light: {
    text: '#10222e',
    textSecondary: '#5b7284',
    background: '#f7fafc',
    backgroundElement: '#ffffff',
    backgroundSelected: '#ddf1fa',
    tint: Brand.blue,
    accent: Brand.cyan,
    success: '#2f9e77',
    danger: '#d64550',
  },
  dark: {
    text: '#f0f6f9',
    textSecondary: '#8fb3c0',
    background: Brand.navy,
    backgroundElement: Brand.navyCard,
    backgroundSelected: '#0e3543',
    tint: Brand.cyanLight,
    accent: Brand.cyan,
    success: '#4ec9a0',
    danger: '#e5737c',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Degradados aurora (usar con expo-linear-gradient). */
export const Gradients = {
  brand: [Brand.blue, Brand.cyan] as const,
  brandDeep: [Brand.blueDark, Brand.blue, Brand.cyan] as const,
  auroraGlow: ['rgba(0,180,216,0.25)', 'rgba(0,119,182,0.05)'] as const,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    shadowColor: Brand.blue,
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  raised: {
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
} as const;

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
