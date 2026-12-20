import React from 'react';
import { Text, View } from 'react-native';
import { Hedgehog } from '../art/Hedgehog';
import { FindIcon } from '../art/Finds';
import { FRIENDS, findById, RARITY_LABEL } from '../data/catalog';
import { AcornIcon, Body, Button } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { colors, rarityColor, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { formatMinutes } from '../logic/timer';

export function RewardSheet() {
  const { outcome, closeOutcome, state, startBreak, openPaywall, isPro } = useApp();
  const { s } = useLayout();
  if (!outcome) return null;
  const coat = FRIENDS.find((f) => f.id === state.equipped.friend)?.coat ?? FRIENDS[0].coat;
  const find = findById(outcome.findId);
  const missed = outcome.missedId ? findById(outcome.missedId) : undefined;
  const done = outcome.kind === 'completed';
  const name = state.petName;

  return (
    <Sheet visible onClose={closeOutcome} testID="reward-sheet">
      <View style={{ alignItems: 'center', gap: s(8) }}>
        <Hedgehog coat={coat} pose={done ? 'happy' : 'sad'} findId={outcome.findId} size={s(190)} />
        <Text accessibilityRole="header" style={{ fontSize: s(24), fontFamily: fonts.display, color: colors.ink, textAlign: 'center' }}>
          {done ? `${name} found ${article(find?.name ?? 'treasure')} ${find?.name}!` : `${name} came back with a burr`}
        </Text>
        {find ? (
          <Text style={{ fontSize: s(13), fontFamily: fonts.semibold, color: rarityColor[find.rarity], letterSpacing: 1 }}>
            {done ? RARITY_LABEL[find.rarity].toUpperCase() : 'SESSION ENDED EARLY'}
          </Text>
        ) : null}
        <Body style={{ textAlign: 'center' }}>{find?.blurb}</Body>
        {done ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.goldSoft, paddingHorizontal: s(14), paddingVertical: s(8), borderRadius: s(16) }}>
            <AcornIcon size={s(20)} />
            <Text style={{ fontFamily: fonts.semibold, color: colors.brownDark, fontSize: s(15) }}>+{outcome.acorns} acorns · {formatMinutes(outcome.minutes)} focused</Text>
          </View>
        ) : (
          <Body style={{ textAlign: 'center' }}>{outcome.minutes > 0 ? `You still focused for ${formatMinutes(outcome.minutes)}. That counts for something.` : 'No worries. Try a shorter session next time.'}</Body>
        )}
        {missed && !isPro ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(10), backgroundColor: colors.proSoft, padding: s(12), borderRadius: s(16), marginTop: s(4) }}>
            <FindIcon id={missed.id} size={s(36)} silhouette />
            <Text style={{ flex: 1, color: colors.pro, fontFamily: fonts.medium, fontSize: s(14) }}>
              {name} also spotted something {missed.rarity}, but only Pro foragers can carry it home. It's waiting in your Basket.
            </Text>
          </View>
        ) : null}
        <View style={{ alignSelf: 'stretch', gap: s(10), marginTop: s(10) }}>
          {done ? <Button testID="reward-break" title="Take a 5-minute break" onPress={() => { closeOutcome(); startBreak(); }} /> : null}
          <Button testID="reward-done" title={done ? 'Done' : 'Try again'} variant={done ? 'secondary' : 'primary'} onPress={closeOutcome} />
          {missed && !isPro ? <Button title="See Bramble Pro" variant="ghost" onPress={() => { closeOutcome(); openPaywall('find'); }} /> : null}
        </View>
      </View>
    </Sheet>
  );
}

export const article = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');
