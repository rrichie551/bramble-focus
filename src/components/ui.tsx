import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, useLayout } from '../theme';
import { tapFeedback } from '../services/feedback';

type Variant = 'primary' | 'secondary' | 'ghost' | 'pro';

export function Button({ title, onPress, variant = 'primary', disabled, loading, style, testID, small }: {
  title: string; onPress: () => void; variant?: Variant; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle>; testID?: string; small?: boolean;
}) {
  const { s } = useLayout();
  const bg = variant === 'primary' ? colors.brown : variant === 'pro' ? colors.pro : variant === 'secondary' ? colors.paper : 'transparent';
  const fg = variant === 'primary' || variant === 'pro' ? colors.white : colors.brown;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || loading}
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          minHeight: small ? Math.max(44, s(40)) : Math.max(48, s(54)),
          paddingHorizontal: small ? s(14) : s(22),
          borderRadius: s(small ? 14 : 18),
          borderWidth: variant === 'secondary' ? 1.5 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.btnText, { color: fg, fontSize: s(small ? 15 : 17) }]} numberOfLines={1} adjustsFontSizeToFit>{title}</Text>}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, locked, testID }: { label: string; selected?: boolean; onPress: () => void; locked?: boolean; testID?: string }) {
  const { s } = useLayout();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={locked ? `${label}, Pro` : label}
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      style={[styles.chip, { paddingHorizontal: s(14), minHeight: Math.max(40, s(38)), borderRadius: s(19), backgroundColor: selected ? colors.brown : colors.paper, borderColor: selected ? colors.brown : colors.line }]}
    >
      <Text style={{ color: selected ? colors.white : colors.ink, fontWeight: '700', fontSize: s(15) }}>{label}</Text>
      {locked ? <LockIcon size={s(12)} color={selected ? colors.white : colors.pro} /> : null}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { s } = useLayout();
  return <View style={[styles.card, { borderRadius: s(22), padding: s(16) }, style]}>{children}</View>;
}

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { s } = useLayout();
  return <Text accessibilityRole="header" style={[{ fontSize: s(28), fontWeight: '800', color: colors.ink, letterSpacing: -0.3 }, style]}>{children}</Text>;
}

export function Body({ children, style, numberOfLines }: { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const { s } = useLayout();
  return <Text numberOfLines={numberOfLines} style={[{ fontSize: s(15), color: colors.inkSoft, lineHeight: s(21) }, style]}>{children}</Text>;
}

export function AcornIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M14 22 q0 18 10 22 q10 -4 10 -22z" fill="#D9A066" />
      <Path d="M11 22 q13 -14 26 0 q-13 4 -26 0z" fill="#7A4E2D" />
      <Path d="M23 8 h3 v8 h-3z" fill="#5C3920" />
    </Svg>
  );
}

export function LockIcon({ size = 14, color = colors.pro }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7 10 V7 a5 5 0 0 1 10 0 v3" stroke={color} strokeWidth={2.6} fill="none" />
      <Path d="M5 10 h14 v11 h-14z" fill={color} />
      <Circle cx={12} cy={15.5} r={1.8} fill="#fff" />
    </Svg>
  );
}

export function FlameIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2 C14 7 19 9 19 15 a7 7 0 0 1 -14 0 c0 -3 2 -5 3 -6 c0 3 1 4 2 4 c0 -4 1 -8 2 -11z" fill={colors.coral} />
      <Path d="M12 12 c1 2 3 3 3 5 a3 3 0 0 1 -6 0 c0 -2 2 -3 3 -5z" fill={colors.gold} />
    </Svg>
  );
}

export function ProBadge({ small }: { small?: boolean }) {
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.proSoft, paddingHorizontal: s(8), paddingVertical: s(3), borderRadius: s(10) }}>
      <LockIcon size={s(small ? 10 : 12)} />
      <Text style={{ color: colors.pro, fontWeight: '800', fontSize: s(small ? 11 : 12) }}>PRO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', borderColor: colors.line },
  btnText: { fontWeight: '800', letterSpacing: 0.2 },
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1.5 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
});
