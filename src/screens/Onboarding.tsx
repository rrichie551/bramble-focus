import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hedgehog, Pose } from '../art/Hedgehog';
import { FRIENDS } from '../data/catalog';
import { Body, Button, Chip } from '../components/ui';
import { colors, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';

const PAGES: { title: string; body: string; pose: Pose; find?: string }[] = [
  { title: 'Meet Bramble', body: 'A tiny hedgehog who would love to keep you company while you study, work or create.', pose: 'awake' },
  { title: 'Focus together', body: 'Start a session and he curls up for a nap on your desk. Stay focused so he can rest.', pose: 'curled' },
  { title: 'He brings back treasures', body: 'When you finish, he uncurls with a find stuck to his spines. Longer focus, rarer finds.', pose: 'happy', find: 'four-leaf' },
];

const GOALS = [30, 60, 90, 120];

export function Onboarding() {
  const { dispatch, openPaywall, isPro } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth, compact } = useLayout();
  const [page, setPage] = useState(0);
  const [name, setName] = useState('Bramble');
  const [goal, setGoal] = useState(60);
  const coat = FRIENDS[0].coat;
  const last = page === PAGES.length;
  const hero = compact ? s(170) : s(230);

  const finish = () => {
    dispatch({ type: 'finishOnboarding', petName: name, dailyGoal: goal });
    if (!isPro) openPaywall('onboarding');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }} testID="onboarding">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingTop: insets.top + s(16), paddingBottom: insets.bottom + s(20) }}>
        <View style={{ width: contentWidth, paddingHorizontal: s(24), alignItems: 'center', gap: s(14) }}>
          {!last ? (
            <>
              <Hedgehog coat={coat} pose={PAGES[page].pose} findId={PAGES[page].find} size={hero} />
              <Text accessibilityRole="header" style={{ fontSize: s(30), fontFamily: fonts.display, color: colors.ink, textAlign: 'center' }}>{PAGES[page].title}</Text>
              <Body style={{ textAlign: 'center', fontSize: s(17), lineHeight: s(24) }}>{PAGES[page].body}</Body>
            </>
          ) : (
            <>
              <Hedgehog coat={coat} pose="happy" size={hero * 0.8} />
              <Text accessibilityRole="header" style={{ fontSize: s(26), fontFamily: fonts.display, color: colors.ink, textAlign: 'center' }}>What should we call him?</Text>
              <TextInput testID="onboarding-name" value={name} onChangeText={setName} maxLength={20} placeholder="Bramble" placeholderTextColor={colors.muted}
                style={{ alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: s(16), borderWidth: 1.5, borderColor: colors.line, padding: s(14), fontSize: s(18), color: colors.ink, textAlign: 'center', fontFamily: fonts.medium }} />
              <Text style={{ fontSize: s(18), fontFamily: fonts.semibold, color: colors.ink, marginTop: s(6) }}>How long do you want to focus each day?</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s(8), justifyContent: 'center' }}>
                {GOALS.map((g) => <Chip key={g} testID={`goal-${g}`} label={g < 60 ? `${g} min` : `${g / 60}${g % 60 ? '.5' : ''} h`} selected={goal === g} onPress={() => setGoal(g)} />)}
              </View>
            </>
          )}
          <View style={{ flexDirection: 'row', gap: 6, marginTop: s(8) }}>
            {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: i === page ? s(22) : s(8), height: s(8), borderRadius: s(4), backgroundColor: i === page ? colors.brown : colors.line }} />)}
          </View>
          <Button testID="onboarding-next" title={last ? "Let's focus" : page === 0 ? 'Hi, Bramble!' : 'Next'} onPress={() => (last ? finish() : setPage(page + 1))} style={{ alignSelf: 'stretch', marginTop: s(8) }} />
        </View>
      </ScrollView>
    </View>
  );
}
