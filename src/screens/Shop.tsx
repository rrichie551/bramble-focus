import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hedgehog } from '../art/Hedgehog';
import { NookArt } from '../art/Nook';
import { SceneArt } from '../art/Scene';
import { FRIENDS, NOOKS, SCENES } from '../data/catalog';
import { AcornIcon, Body, Button, ProBadge, Title } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { colors, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';
import { canUse, ShopKind } from '../state/model';
import { successFeedback } from '../services/feedback';

const TABS: { id: ShopKind; label: string }[] = [
  { id: 'friends', label: 'Friends' },
  { id: 'nooks', label: 'Nooks' },
  { id: 'scenes', label: 'Scenes' },
];

type Item = { id: string; name: string; price: number; pro: boolean };

export function ShopScreen() {
  const { state, dispatch, isPro, openPaywall } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth } = useLayout();
  const [tab, setTab] = useState<ShopKind>('friends');
  const [confirm, setConfirm] = useState<Item | null>(null);
  const items: Item[] = tab === 'friends' ? FRIENDS : tab === 'nooks' ? NOOKS : SCENES;
  const equippedId = state.equipped[tab === 'friends' ? 'friend' : tab === 'nooks' ? 'nook' : 'scene'];
  const cols = contentWidth >= 760 ? 4 : contentWidth >= 560 ? 3 : 2;
  const gap = s(12);
  const pad = s(20);
  const tile = (contentWidth - pad * 2 - gap * (cols - 1)) / cols;

  const onItem = (it: Item) => {
    if (canUse(state, tab, it.id, isPro)) {
      dispatch({ type: 'equip', kind: tab, id: it.id });
      return;
    }
    if (it.pro) return openPaywall('shop');
    setConfirm(it);
  };

  const preview = (it: Item, size: number) => {
    if (tab === 'friends') return <Hedgehog coat={FRIENDS.find((f) => f.id === it.id)!.coat} size={size} />;
    if (tab === 'nooks') return <NookArt nook={NOOKS.find((n) => n.id === it.id)!} width={size} />;
    return <View style={{ width: size, height: size * 0.9, borderRadius: s(12), overflow: 'hidden' }}><SceneArt scene={SCENES.find((x) => x.id === it.id)!} width={size} height={size * 0.9} /></View>;
  };

  return (
    <ScrollView testID="shop-screen" style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + s(12), paddingBottom: s(32) }}>
      <View style={{ width: contentWidth, paddingHorizontal: pad }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Title>Shop</Title>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.paper, borderRadius: s(16), paddingHorizontal: s(12), paddingVertical: s(6), borderWidth: 1, borderColor: colors.line }}>
            <AcornIcon size={s(18)} />
            <Text style={{ fontFamily: fonts.semibold, color: colors.ink, fontSize: s(16) }}>{state.acorns}</Text>
          </View>
        </View>
        <Body>Earn 1 acorn for every minute you focus.</Body>
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.paper, borderRadius: s(16), padding: s(4), marginTop: s(14), borderWidth: 1, borderColor: colors.line }}>
          {TABS.map((t) => (
            <Pressable key={t.id} testID={`shop-tab-${t.id}`} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }} onPress={() => setTab(t.id)} style={{ flex: 1, paddingVertical: s(10), borderRadius: s(12), backgroundColor: tab === t.id ? colors.brown : 'transparent', alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.semibold, color: tab === t.id ? colors.white : colors.inkSoft, fontSize: s(15) }}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, marginTop: s(14) }}>
          {items.map((it) => {
            const usable = canUse(state, tab, it.id, isPro);
            const on = equippedId === it.id;
            return (
              <Pressable key={it.id} testID={`shop-item-${it.id}`} accessibilityRole="button" accessibilityLabel={`${it.name}${on ? ', in use' : usable ? ', owned' : it.pro ? ', Pro' : `, ${it.price} acorns`}`} onPress={() => onItem(it)}
                style={{ width: tile, borderRadius: s(20), backgroundColor: colors.paper, borderWidth: 2, borderColor: on ? colors.brown : colors.line, padding: s(10), alignItems: 'center', gap: s(6) }}>
                <View style={{ height: tile * 0.78, justifyContent: 'center' }}>{preview(it, tile * 0.72)}</View>
                <Text numberOfLines={1} style={{ fontFamily: fonts.semibold, color: colors.ink, fontSize: s(15) }}>{it.name}</Text>
                {on ? <Text style={{ color: colors.green, fontFamily: fonts.semibold, fontSize: s(13) }}>In use</Text>
                  : usable ? <Text style={{ color: colors.inkSoft, fontFamily: fonts.medium, fontSize: s(13) }}>Tap to use</Text>
                  : it.pro ? <ProBadge small />
                  : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><AcornIcon size={s(14)} /><Text style={{ fontFamily: fonts.semibold, color: state.acorns >= it.price ? colors.brown : colors.muted, fontSize: s(13) }}>{it.price}</Text></View>}
              </Pressable>
            );
          })}
        </View>
      </View>
      <Sheet visible={!!confirm} onClose={() => setConfirm(null)}>
        {confirm ? (
          <View style={{ alignItems: 'center', gap: s(10) }}>
            {preview(confirm, s(140))}
            <Text style={{ fontSize: s(22), fontFamily: fonts.display, color: colors.ink }}>{confirm.name}</Text>
            {state.acorns >= confirm.price ? (
              <>
                <Body style={{ textAlign: 'center' }}>Trade {confirm.price} acorns for {confirm.name}? You have {state.acorns}.</Body>
                <Button testID="confirm-buy" title={`Get it for ${confirm.price} acorns`} onPress={() => { dispatch({ type: 'buy', kind: tab, id: confirm.id }); successFeedback(); setConfirm(null); }} style={{ alignSelf: 'stretch' }} />
              </>
            ) : (
              <Body style={{ textAlign: 'center' }}>You need {confirm.price - state.acorns} more acorns. That's about {confirm.price - state.acorns} more minutes of focus.</Body>
            )}
            <Button title="Not now" variant="ghost" onPress={() => setConfirm(null)} />
          </View>
        ) : null}
      </Sheet>
    </ScrollView>
  );
}
