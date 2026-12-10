export const colors = {
  primary: '#14432F',
  primarySoft: '#1D5A40',
  accent: '#F26A1B',
  accentDark: '#C2500E',
  yellow: '#F5B83D',
  background: '#FAF3E8',
  card: '#FFFBF4',
  surfaceMuted: '#F2E9DA',
  text: '#0F2E21',
  muted: '#5F6B63',
  outline: '#E6DDD0',
  white: '#FFFFFF',
  pastel: {
    sage: '#D9E4C8',
    peach: '#FBD9C4',
    lightYellow: '#FBE6A8',
  },
  status: {
    available: '#2F9E5B',
    availableBackground: '#E3F5EA',
    pending: '#F5B83D',
    pendingBackground: '#FEF5DB',
    borrowed: '#F26A1B',
    borrowedBackground: '#FDECE2',
    rejected: '#C8442F',
    rejectedBackground: '#FAE6E3',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 48,
  page: 20,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.25,
  },
  headline: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.2,
  },
  headlineSmall: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    lineHeight: 28,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyLarge: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },
  labelSmall: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
} as const;

export const shadows = {
  soft: {
    shadowColor: '#0F2E21',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 2,
  },
  card: {
    shadowColor: '#0F2E21',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
} as const;

export const layout = {
  userMaxWidth: 480,
  staffMaxWidth: 1100,
} as const;

export const theme = { colors, spacing, radius, typography, shadows, layout };

export type Theme = typeof theme;
