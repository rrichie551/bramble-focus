import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { colors, fonts, useLayout } from '../theme';
import { tapFeedback } from '../services/feedback';

type Variant = 'primary' | 'secondary' | 'ghost' | 'pro';

export function Button({ title, onPress, variant = 'primary', disabled, loading, style, testID, small }: {
  title: string; onPress: () => void; variant?: Variant; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle>; testID?: string; small?: boolean;
}) {
  const { s } = useLayout();
  const bg = variant === 'primary' ? colors.ink : variant === 'pro' ? colors.pro : variant === 'secondary' ? colors.paper : 'transparent';
  const fg = variant === 'primary' || variant === 'pro' ? colors.paper : colors.ink;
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
          minHeight: small ? Math.max(44, s(42)) : Math.max(50, s(56)),
          paddingHorizontal: small ? s(16) : s(24),
          borderRadius: small ? s(14) : s(18),
          borderWidth: variant === 'secondary' ? StyleSheet.hairlineWidth * 2 : 0,
          opacity: disabled ? 0.4 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={{ color: fg, fontSize: s(small ? 15 : 16.5), fontFamily: fonts.semibold, letterSpacing: 0.1 }} numberOfLines={1}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

/** A quiet segmented control: one row, one choice. */
export function Segmented<T extends string | number>({ options, value, onChange, testIDPrefix }: {
  options: { value: T; label: string; locked?: boolean }[]; value: T | null; onChange: (v: T) => void; testIDPrefix?: string;
}) {
  const { s } = useLayout();
  return (
    <View accessibilityRole="radiogroup" style={[styles.segment, { borderRadius: s(16), padding: s(4) }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            testID={testIDPrefix ? `${testIDPrefix}-${o.value}` : undefined}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.locked ? `${o.label}, Pro` : o.label}
            onPress={() => {
              tapFeedback();
              onChange(o.value);
            }}
            style={{ flex: 1, minHeight: Math.max(40, s(42)), borderRadius: s(12), alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4, backgroundColor: on ? colors.paper : 'transparent', ...(on ? styles.lift : null) }}
          >
            <Text style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: s(15), color: on ? colors.ink : colors.inkSoft }}>{o.label}</Text>
            {o.locked ? <LockIcon size={s(11)} color={colors.muted} /> : null}
          </Pressable>
        );
      })}
    </View>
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
      style={[styles.chip, { paddingHorizontal: s(16), minHeight: Math.max(40, s(40)), borderRadius: s(20), backgroundColor: selected ? colors.ink : colors.paper, borderColor: selected ? colors.ink : colors.line }]}
    >
      <Text style={{ color: selected ? colors.paper : colors.ink, fontFamily: fonts.medium, fontSize: s(15) }}>{label}</Text>
      {locked ? <LockIcon size={s(11)} color={selected ? colors.paper : colors.muted} /> : null}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { s } = useLayout();
  return <View style={[styles.card, { borderRadius: s(22), padding: s(18) }, style]}>{children}</View>;
}

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { s } = useLayout();
  return <Text accessibilityRole="header" style={[{ fontSize: s(32), fontFamily: fonts.display, color: colors.ink, letterSpacing: -0.6 }, style]}>{children}</Text>;
}

export function Eyebrow({ children, color = colors.muted }: { children: React.ReactNode; color?: string }) {
  const { s } = useLayout();
  return <Text style={{ fontSize: s(11.5), fontFamily: fonts.semibold, color, letterSpacing: 1.4, textTransform: 'uppercase' }}>{children}</Text>;
}

export function Body({ children, style, numberOfLines }: { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const { s } = useLayout();
  return <Text numberOfLines={numberOfLines} style={[{ fontSize: s(15), color: colors.inkSoft, lineHeight: s(22), fontFamily: fonts.body }, style]}>{children}</Text>;
}

export function AcornIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M14 22 q0 18 10 22 q10 -4 10 -22z" fill="#D2A06E" />
      <Path d="M11 22 q13 -14 26 0 q-13 4 -26 0z" fill="#6E4A2E" />
      <Path d="M23 8 h3 v8 h-3z" fill="#5A3B24" />
    </Svg>
  );
}

export function LockIcon({ size = 14, color = colors.pro }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7.5 10.5 V7.5 a4.5 4.5 0 0 1 9 0 v3" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M5.5 10.5 h13 a1.5 1.5 0 0 1 1.5 1.5 v7.5 a1.5 1.5 0 0 1 -1.5 1.5 h-13 a1.5 1.5 0 0 1 -1.5 -1.5 v-7.5 a1.5 1.5 0 0 1 1.5 -1.5z" fill={color} />
    </Svg>
  );
}

export function FlameIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5 C14 7 18.5 9 18.5 14.5 a6.5 6.5 0 0 1 -13 0 c0 -3 1.8 -4.8 2.8 -5.8 c0 2.6 1 3.6 1.9 3.6 c0 -3.8 0.8 -7.3 1.8 -9.8z" fill={colors.coral} />
    </Svg>
  );
}

export function GearIcon({ size = 20, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={1.8} fill="none" />
      <Path d="M12 2.8 v2.4 M12 18.8 v2.4 M21.2 12 h-2.4 M5.2 12 H2.8 M18.5 5.5 l-1.7 1.7 M7.2 16.8 l-1.7 1.7 M18.5 18.5 l-1.7 -1.7 M7.2 7.2 L5.5 5.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={12} r={6.6} stroke={color} strokeWidth={1.8} fill="none" />
    </Svg>
  );
}

export function CloseIcon({ size = 16, color = colors.inkSoft }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 6 L18 18 M18 6 L6 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function CheckIcon({ size = 16, color = colors.pro }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={11} fill={color} opacity={0.12} />
      <Path d="M7 12.5 l3.2 3.2 L17 9" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function HeartIcon({ size = 18, color = colors.coral }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 20.5 C6 16 3 12.8 3 9.2 A4.6 4.6 0 0 1 12 7.4 A4.6 4.6 0 0 1 21 9.2 C21 12.8 18 16 12 20.5z" fill={color} />
    </Svg>
  );
}

export function ProBadge({ small }: { small?: boolean }) {
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.proSoft, paddingHorizontal: s(8), paddingVertical: s(3), borderRadius: s(8) }}>
      <LockIcon size={s(small ? 9 : 11)} />
      <Text style={{ color: colors.pro, fontFamily: fonts.semibold, fontSize: s(small ? 10.5 : 11.5), letterSpacing: 0.8 }}>PRO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', borderColor: colors.line },
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1 },
  card: { backgroundColor: colors.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  segment: { flexDirection: 'row', backgroundColor: 'rgba(42, 33, 27, 0.05)' },
  lift: { shadowColor: '#2A211B', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
});
