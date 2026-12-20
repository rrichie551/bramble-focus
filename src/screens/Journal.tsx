import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FindIcon } from '../art/Finds';
import { Body, Card, FlameIcon, Title } from '../components/ui';
import { colors, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { lastSevenDays, minutesOnDay, streak, totals, visibleHistory } from '../logic/stats';
import { formatMinutes } from '../logic/timer';
import { findById } from '../data/catalog';

export function JournalScreen() {
  const { state, isPro, openPaywall, now } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth } = useLayout();
  const week = lastSevenDays(state.history, now);
  const max = Math.max(state.dailyGoal, ...week.map((d) => d.minutes));
  const t = totals(state.history);
  const list = visibleHistory(state.history, isPro, now);
  const hidden = state.history.length - list.length;
  const today = minutesOnDay(state.history, now);
  const chartH = s(130);

  return (
    <ScrollView testID="journal-screen" style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + s(12), paddingBottom: s(32) }}>
      <View style={{ width: contentWidth, paddingHorizontal: s(20), gap: s(14) }}>
        <Title>Journal</Title>
        <View style={{ flexDirection: 'row', gap: s(10) }}>
          <Stat label="Today" value={formatMinutes(today)} />
          <Stat label="Streak" value={`${streak(state.history, now)} days`} icon={<FlameIcon size={s(16)} />} />
          <Stat label="All time" value={formatMinutes(t.minutes)} />
        </View>
        <Card>
          <Text style={{ fontFamily: fonts.semibold, color: colors.ink, fontSize: s(16), marginBottom: s(10) }}>This week</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: chartH + s(22) }}>
            {week.map((d) => (
              <View key={d.key} style={{ alignItems: 'center', flex: 1 }}>
                <View accessibilityLabel={`${d.label}: ${formatMinutes(d.minutes)}`} style={{ width: '56%', height: Math.max(s(4), (d.minutes / max) * chartH), backgroundColor: d.minutes >= state.dailyGoal ? colors.green : colors.brown, borderRadius: s(8), opacity: d.minutes ? 1 : 0.25 }} />
                <Text style={{ fontSize: s(12), color: colors.inkSoft, marginTop: s(6), fontFamily: fonts.medium }}>{d.label}</Text>
              </View>
            ))}
          </View>
          <Body style={{ fontSize: s(13), marginTop: s(6) }}>Green days hit your {formatMinutes(state.dailyGoal)} goal.</Body>
        </Card>
        <View style={{ flexDirection: 'row', gap: s(10) }}>
          <Stat label="Sessions" value={String(t.sessions)} />
          <Stat label="Longest" value={formatMinutes(t.longest)} />
          <Stat label="Stopped early" value={String(t.gaveUp)} />
        </View>
        <Text style={{ fontFamily: fonts.semibold, color: colors.ink, fontSize: s(18), marginTop: s(6) }}>Sessions</Text>
        {list.length === 0 ? <Body>No sessions yet. Your first focus with {state.petName} will show up here.</Body> : null}
        {list.slice(0, 200).map((h) => (
          <View key={h.id} style={{ flexDirection: 'row', alignItems: 'center', gap: s(12), backgroundColor: colors.paper, borderRadius: s(16), padding: s(12), borderWidth: 1, borderColor: colors.line }}>
            <FindIcon id={h.findId} size={s(36)} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.semibold, color: colors.ink, fontSize: s(15) }} numberOfLines={1}>{h.label || (h.completed ? 'Focus session' : 'Stopped early')}</Text>
              <Text style={{ color: colors.inkSoft, fontSize: s(13) }}>{new Date(h.endedAt).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · {findById(h.findId)?.name}</Text>
            </View>
            <Text style={{ fontFamily: fonts.semibold, color: h.completed ? colors.green : colors.muted, fontSize: s(15) }}>{formatMinutes(h.minutes)}</Text>
          </View>
        ))}
        {hidden > 0 && !isPro ? (
          <Pressable onPress={() => openPaywall('journal')} accessibilityRole="button" style={{ backgroundColor: colors.proSoft, borderRadius: s(16), padding: s(14) }}>
            <Text style={{ color: colors.pro, fontFamily: fonts.semibold, fontSize: s(15) }}>{hidden} older sessions are saved. Pro shows your whole history.</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  const { s } = useLayout();
  return (
    <View style={{ flex: 1, backgroundColor: colors.paper, borderRadius: s(18), padding: s(12), borderWidth: 1, borderColor: colors.line }}>
      <Text style={{ color: colors.inkSoft, fontSize: s(12), fontFamily: fonts.medium }} numberOfLines={1}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: s(4) }}>
        {icon}
        <Text style={{ color: colors.ink, fontSize: s(18), fontFamily: fonts.semibold }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      </View>
    </View>
  );
}
