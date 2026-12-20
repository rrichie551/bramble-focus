import { useWindowDimensions } from 'react-native';

export const colors = {
  cream: '#F7F1E8',
  paper: '#FDFAF5',
  card: 'rgba(253, 250, 245, 0.96)',
  ink: '#2A211B',
  inkSoft: '#6F6359',
  muted: '#A3968A',
  line: '#ECE2D5',
  hairline: 'rgba(42, 33, 27, 0.08)',
  brown: '#2A211B',
  brownDark: '#2A211B',
  green: '#5E7D5A',
  coral: '#D9765F',
  gold: '#C9A45C',
  goldSoft: '#F5ECD9',
  pro: '#34503F',
  proSoft: '#E8EEE6',
  white: '#FFFFFF',
  danger: '#A8493B',
};

/** Fraunces for display (headlines, the clock), Inter for everything else. */
export const fonts = {
  display: 'Fraunces_500Medium',
  displayItalic: 'Fraunces_400Regular_Italic',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
};

export const rarityColor = {
  common: '#A3968A',
  uncommon: '#5E7D5A',
  rare: '#4A7896',
  legendary: '#B08A3E',
} as const;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Responsive sizing: scales type and spacing from a 390x844 baseline, clamped for tiny phones and tablets. */
export function useLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const isTablet = Math.min(width, height) >= 600;
  const scale = clamp(Math.min(width / 390, height / 844), 0.82, isTablet ? 1.3 : 1.12);
  const s = (n: number) => Math.round(n * scale);
  const contentWidth = isTablet ? Math.min(width - 64, 860) : Math.min(width, 520);
  const compact = height < 700;
  return { width, height, isTablet, scale, s, contentWidth, compact, fontScale };
}
