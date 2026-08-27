export const COLORS = {
  primary: '#0F766E',
  secondary: '#F59E0B',
  background: '#F0FDFA',
  surface: '#FFFFFF',
  text: '#134E4A',
  textLight: '#5F7A77',
  border: '#CCFBF1',
  error: '#DC2626',
  success: '#16A34A',
};

export const SIZES = {
  base: 8,
  fontSmall: 12,
  fontMedium: 14,
  fontLarge: 18,
  fontXLarge: 22,
  radius: 12,
  radiusRound: 20,
};

export const FONTS = {
  regular: { fontSize: SIZES.fontMedium, fontWeight: '400' as const },
  bold: { fontSize: SIZES.fontMedium, fontWeight: 'bold' as const },
  title: { fontSize: SIZES.fontXLarge, fontWeight: 'bold' as const },
  caption: { fontSize: SIZES.fontSmall, fontWeight: '400' as const },
};

export const LIGHT_THEME = { ...COLORS, isDark: false };
export const DARK_THEME = {
  ...COLORS,
  background: '#042F2E',
  surface: '#0B4F4A',
  text: '#F0FDFA',
  border: '#0F766E',
  isDark: true,
};

export type ThemeType = typeof LIGHT_THEME;