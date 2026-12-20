import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FindIcon } from '../art/Finds';
import { BURR, Find, FINDS, RARITY_LABEL, Rarity } from '../data/catalog';
import { Body, Button, Title } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { colors, rarityColor, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';

const ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'legendary'];

export function BasketScreen() {
  const { state, isPro, openPaywall } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth } = useLayout();
  const [detail, setDetail] = useState<Find | null>(null);
  const found = FINDS.filter((f) => state.basket[f.id]).length;
  const cols = contentWidth >= 760 ? 6 : contentWidth >= 560 ? 5 : contentWidth >= 400 ? 4 : 3;
  const gap = s(10);
  const pad = s(20);
  const tile = (contentWidth - pad * 2 - gap * (cols - 1)) / cols;

  return (
    <ScrollView testID="basket-screen" style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + s(12), paddingBottom: s(32) }}>
      <View style={{ width: contentWidth, paddingHorizontal: pad }}>
        <Title>Forage Basket</Title>
        <Body>{found} of {FINDS.length} treasures found. Longer sessions bring rarer finds.</Body>
        {state.pendingRare && !isPro ? (
          <Pressable onPress={() => openPaywall('find')} accessibilityRole="button" style={{ marginTop: s(14), flexDirection: 'row', alignItems: 'center', gap: s(12), backgroundColor: colors.proSoft, borderRadius: s(18), padding: s(14) }}>
            <FindIcon id={state.pendingRare} size={s(44)} silhouette />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.semibold, color: colors.pro, fontSize: s(15) }}>A rare find is waiting</Text>
              <Text style={{ color: colors.pro, fontSize: s(13) }}>{state.petName} spotted it but couldn't carry it home. Pro foragers keep rare finds.</Text>
            </View>
          </Pressable>
        ) : null}
        {ORDER.map((r) => (
          <View key={r} style={{ marginTop: s(20) }}>
            <Text style={{ fontFamily: fonts.semibold, color: rarityColor[r], fontSize: s(13), letterSpacing: 1, marginBottom: s(8) }}>{RARITY_LABEL[r].toUpperCase()}{(r === 'rare' || r === 'legendary') && !isPro ? ' · PRO' : ''}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
              {FINDS.filter((f) => f.rarity === r).map((f) => {
                const n = state.basket[f.id] ?? 0;
                return (
                  <Pressable key={f.id} testID={`find-${f.id}`} accessibilityRole="button" accessibilityLabel={n ? `${f.name}, ${n} found` : 'Not found yet'} onPress={() => (n ? setDetail(f) : (r === 'rare' || r === 'legendary') && !isPro ? openPaywall('find') : setDetail(null))}
                    style={{ width: tile, minHeight: tile * 1.18, borderRadius: s(18), backgroundColor: n ? colors.paper : 'rgba(255,255,255,0.45)', borderWidth: 1.5, borderColor: n ? rarityColor[r] + '66' : colors.line, alignItems: 'center', justifyContent: 'center', padding: s(6) }}>
                    <View style={{ opacity: n ? 1 : 0.25 }}><FindIcon id={f.id} size={tile * 0.5} silhouette={!n} /></View>
                    <Text numberOfLines={2} style={{ fontSize: s(12), lineHeight: s(15), textAlign: 'center', fontFamily: fonts.medium, color: n ? colors.ink : colors.muted, marginTop: s(4) }}>{n ? f.name : '???'}</Text>
                    {n > 1 ? <Text style={{ fontSize: s(11), color: colors.inkSoft }}>×{n}</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        {state.basket[BURR.id] ? (
          <View style={{ marginTop: s(20), flexDirection: 'row', alignItems: 'center', gap: s(10) }}>
            <FindIcon id="burr" size={s(32)} />
            <Body>{state.basket[BURR.id]} sticky burr{state.basket[BURR.id] > 1 ? 's' : ''} from sessions you stopped early.</Body>
          </View>
        ) : null}
      </View>
      <Sheet visible={!!detail} onClose={() => setDetail(null)}>
        {detail ? (
          <View style={{ alignItems: 'center', gap: s(8) }}>
            <FindIcon id={detail.id} size={s(120)} />
            <Text style={{ fontSize: s(24), fontFamily: fonts.display, color: colors.ink }}>{detail.name}</Text>
            <Text style={{ fontFamily: fonts.semibold, color: rarityColor[detail.rarity], letterSpacing: 1 }}>{RARITY_LABEL[detail.rarity].toUpperCase()}</Text>
            <Body style={{ textAlign: 'center' }}>{detail.blurb}</Body>
            <Body>You have {state.basket[detail.id]}.</Body>
            <Button title="Lovely" onPress={() => setDetail(null)} style={{ alignSelf: 'stretch', marginTop: s(8) }} />
          </View>
        ) : null}
      </Sheet>
    </ScrollView>
  );
}
