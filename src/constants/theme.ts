export const Colors = {
  dark: {
    background: '#0d0d0d',
    surface: '#161616',
    card: '#1c1c1c',
    cardBorder: '#2a2a2a',
    primary: '#00c2a8',
    primaryMuted: 'rgba(0, 194, 168, 0.12)',
    text: '#f0f0f0',
    textSecondary: '#888888',
    textMuted: '#555555',
    positive: '#00c087',
    positiveBackground: 'rgba(0, 192, 135, 0.1)',
    negative: '#ff4d4d',
    negativeBackground: 'rgba(255, 77, 77, 0.1)',
    neutral: '#888888',
    divider: '#222222',
    skeleton: '#222222',
    tabBar: '#111111',
    tabBarBorder: '#1e1e1e',
    inputBackground: '#1c1c1c',
    inputBorder: '#2a2a2a',
  },
  light: {
    background: '#f7f7f7',
    surface: '#ffffff',
    card: '#ffffff',
    cardBorder: '#ebebeb',
    primary: '#00a882',
    primaryMuted: 'rgba(0, 168, 130, 0.1)',
    text: '#0d0d0d',
    textSecondary: '#666666',
    textMuted: '#aaaaaa',
    positive: '#009e6e',
    positiveBackground: 'rgba(0, 158, 110, 0.08)',
    negative: '#d43535',
    negativeBackground: 'rgba(212, 53, 53, 0.08)',
    neutral: '#666666',
    divider: '#efefef',
    skeleton: '#eeeeee',
    tabBar: '#ffffff',
    tabBarBorder: '#ebebeb',
    inputBackground: '#f0f0f0',
    inputBorder: '#e0e0e0',
  },
} as const;

export const Typography = {
  // Boyutlar
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 30,

  // Font weight
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;
