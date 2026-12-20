import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Body, Button, ProBadge, Title } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { colors, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { Settings as SettingsT } from '../state/model';
import { restore } from '../services/purchases';
import { clearState } from '../services/storage';

const legal = (Constants.expoConfig?.extra?.legal ?? {}) as { privacyUrl?: string; termsUrl?: string; supportEmail?: string };

export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const { state, dispatch, isPro, openPaywall, setPro } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth } = useLayout();
  const [name, setName] = useState(state.petName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const toggle = (key: keyof SettingsT, pro = false) => (v: boolean) => {
    if (pro && !isPro) return openPaywall(key === 'strictMode' ? 'strict' : 'timer');
    dispatch({ type: 'setSetting', key, value: v });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }} testID="settings-screen">
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + s(12), paddingBottom: insets.bottom + s(32) }}>
        <View style={{ width: contentWidth, paddingHorizontal: s(20), gap: s(12) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title>Settings</Title>
            <Button testID="settings-close" title="Done" small variant="secondary" onPress={() => { dispatch({ type: 'rename', petName: name }); onClose(); }} />
          </View>

          <Pressable testID="settings-pro" onPress={() => openPaywall('settings')} accessibilityRole="button" style={{ backgroundColor: isPro ? colors.goldSoft : colors.proSoft, borderRadius: s(20), padding: s(16) }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: s(18), color: isPro ? colors.brownDark : colors.pro }}>{isPro ? "You're a Pro forager" : 'Bramble Pro'}</Text>
            <Text style={{ color: isPro ? colors.brownDark : colors.pro, fontSize: s(14), marginTop: 2 }}>{isPro ? 'Thank you for supporting Bramble.' : 'Every friend, nook and scene, rare finds, longer sessions and your full Journal.'}</Text>
          </Pressable>

          <Section title="Your hedgehog">
            <Text style={{ color: colors.inkSoft, fontSize: s(13), fontFamily: fonts.medium }}>Name</Text>
            <TextInput testID="pet-name" value={name} onChangeText={setName} onBlur={() => dispatch({ type: 'rename', petName: name })} maxLength={20} style={{ backgroundColor: colors.white, borderRadius: s(12), borderWidth: 1, borderColor: colors.line, padding: s(12), fontSize: s(16), color: colors.ink, marginTop: 4 }} />
            <Text style={{ color: colors.inkSoft, fontSize: s(13), fontFamily: fonts.medium, marginTop: s(12) }}>Daily focus goal</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(12), marginTop: 4 }}>
              <Button small variant="secondary" title="−15" onPress={() => dispatch({ type: 'setDailyGoal', minutes: state.dailyGoal - 15 })} />
              <Text testID="goal-value" style={{ fontFamily: fonts.semibold, fontSize: s(20), color: colors.ink, minWidth: s(90), textAlign: 'center' }}>{state.dailyGoal} min</Text>
              <Button small variant="secondary" title="+15" onPress={() => dispatch({ type: 'setDailyGoal', minutes: state.dailyGoal + 15 })} />
            </View>
          </Section>

          <Section title="Focus">
            <Row label="Haptics" value={state.settings.haptics} onChange={toggle('haptics')} />
            <Row label="Session-end notifications" value={state.settings.notifications} onChange={toggle('notifications')} />
            <Row label="Keep screen awake while focusing" value={state.settings.keepAwake} onChange={toggle('keepAwake')} />
            <Row label="Strict mode" hint="Leaving the app for 15+ seconds ends the session." pro={!isPro} value={state.settings.strictMode} onChange={toggle('strictMode', true)} />
            <Row label="Start a 5-minute break automatically" pro={!isPro} value={state.settings.autoBreak} onChange={toggle('autoBreak', true)} />
          </Section>

          <Section title="Purchases">
            <Button title="Restore purchases" variant="secondary" onPress={async () => { const ok = await restore(); if (ok) setPro(true); setNote(ok ? 'Bramble Pro is unlocked.' : "We couldn't find a Pro purchase on this account."); }} />
            {note ? <Body>{note}</Body> : null}
            <Body style={{ fontSize: s(13) }}>Manage or cancel a subscription in your App Store or Google Play account settings.</Body>
          </Section>

          <Section title="About">
            <LinkRow label="Privacy policy" onPress={() => legal.privacyUrl && Linking.openURL(legal.privacyUrl)} />
            <LinkRow label="Terms of use" onPress={() => legal.termsUrl && Linking.openURL(legal.termsUrl)} />
            <LinkRow label="Contact support" onPress={() => legal.supportEmail && Linking.openURL(`mailto:${legal.supportEmail}`)} />
            <Body style={{ fontSize: s(13) }}>Bramble keeps all your data on this device. No account, no tracking.</Body>
            <Body style={{ fontSize: s(12) }}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Body>
          </Section>

          <Button title="Erase all Bramble data" variant="ghost" onPress={() => setConfirmReset(true)} />
        </View>
      </ScrollView>
      <Sheet visible={confirmReset} onClose={() => setConfirmReset(false)}>
        <Text style={{ fontSize: s(22), fontFamily: fonts.display, color: colors.ink, textAlign: 'center' }}>Erase everything?</Text>
        <Body style={{ textAlign: 'center', marginTop: s(8) }}>This deletes your finds, acorns, items and history on this device. It can't be undone. Pro purchases are kept by the store and can be restored.</Body>
        <View style={{ gap: s(10), marginTop: s(16) }}>
          <Button title="Keep my data" onPress={() => setConfirmReset(false)} />
          <Button title="Erase everything" variant="secondary" onPress={async () => { await clearState(); dispatch({ type: 'reset' }); setConfirmReset(false); onClose(); }} />
        </View>
      </Sheet>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { s } = useLayout();
  return (
    <View style={{ backgroundColor: colors.paper, borderRadius: s(20), padding: s(16), borderWidth: 1, borderColor: colors.line, gap: s(8) }}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: s(16), color: colors.ink }}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value, onChange, pro, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; pro?: boolean; hint?: string }) {
  const { s } = useLayout();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(10), minHeight: s(44) }}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: s(15), color: colors.ink, fontFamily: fonts.medium }}>{label}</Text>
          {pro ? <ProBadge small /> : null}
        </View>
        {hint ? <Text style={{ fontSize: s(12), color: colors.inkSoft }}>{hint}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.green, false: colors.line }} accessibilityLabel={label} />
    </View>
  );
}

function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  const { s } = useLayout();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={{ minHeight: s(40), justifyContent: 'center' }}>
      <Text style={{ fontSize: s(15), color: colors.brown, fontFamily: fonts.medium }}>{label} ›</Text>
    </Pressable>
  );
}
