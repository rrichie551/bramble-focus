import { useWindowDimensions } from 'react-native';

export const colors = {
  cream: '#F6EAD7',
  paper: '#FFF9F0',
  card: 'rgba(255, 249, 240, 0.94)',
  ink: '#3B2A1E',
  inkSoft: '#6E5A4A',
  muted: '#9A8775',
  line: '#E6D6C0',
  brown: '#7A4E2D',
  brownDark: '#5C3920',
  green: '#5F8A45',
  coral: '#E2725B',
  gold: '#E8B53E',
  goldSoft: '#FCEFC9',
  pro: '#6B4FA0',
  proSoft: '#EEE7FA',
  white: '#FFFFFF',
  danger: '#B4483A',
};

export const rarityColor = {
  common: '#9A8775',
  uncommon: '#5F8A45',
  rare: '#3D7FB8',
  legendary: '#C98A12',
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
