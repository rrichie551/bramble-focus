import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors, useLayout, fonts } from '../theme';
import { selectFeedback } from '../services/feedback';

export type Tab = 'focus' | 'basket' | 'shop' | 'journal';

const TABS: { id: Tab; label: string }[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'basket', label: 'Basket' },
  { id: 'shop', label: 'Shop' },
  { id: 'journal', label: 'Journal' },
];

function Icon({ id, color, size }: { id: Tab; color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {id === 'focus' ? (<><Circle cx={12} cy={13} r={8} stroke={color} strokeWidth={2.2} fill="none" /><Path d="M12 9 v4 l3 2 M9 3 h6" stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none" /></>)
        : id === 'basket' ? (<><Path d="M3 10 h18 l-2 10 h-14z" stroke={color} strokeWidth={2.2} fill="none" strokeLinejoin="round" /><Path d="M7 10 l5 -6 l5 6" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" /></>)
        : id === 'shop' ? (<><Rect x={4} y={9} width={16} height={11} rx={2} stroke={color} strokeWidth={2.2} fill="none" /><Path d="M8 9 V7 a4 4 0 0 1 8 0 v2" stroke={color} strokeWidth={2.2} fill="none" /></>)
        : (<><Rect x={5} y={3} width={14} height={18} rx={2} stroke={color} strokeWidth={2.2} fill="none" /><Path d="M9 8 h6 M9 12 h6 M9 16 h4" stroke={color} strokeWidth={2.2} strokeLinecap="round" /></>)}
    </Svg>
  );
}

export function TabBar({ tab, onChange, disabled }: { tab: Tab; onChange: (t: Tab) => void; disabled?: boolean }) {
  const insets = useSafeAreaInsets();
  const { s } = useLayout();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.paper, borderTopWidth: 1, borderTopColor: colors.line, paddingBottom: Math.max(insets.bottom, s(8)), paddingTop: s(8) }}>
      {TABS.map((t) => {
        const on = t.id === tab;
        const c = on ? colors.brown : colors.muted;
        return (
          <Pressable key={t.id} testID={`tab-${t.id}`} accessibilityRole="tab" accessibilityState={{ selected: on, disabled: !!disabled && !on }} accessibilityLabel={t.label}
            onPress={() => { if (disabled && !on) return; selectFeedback(); onChange(t.id); }}
            style={{ flex: 1, alignItems: 'center', gap: 2, minHeight: s(44), justifyContent: 'center', opacity: disabled && !on ? 0.4 : 1 }}>
            <Icon id={t.id} color={c} size={s(24)} />
            <Text style={{ fontSize: s(11), fontFamily: fonts.semibold, color: c }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
