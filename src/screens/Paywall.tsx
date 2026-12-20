import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { Hedgehog } from '../art/Hedgehog';
import { FRIENDS, findById } from '../data/catalog';
import { Body, Button, CheckIcon, CloseIcon, Eyebrow } from '../components/ui';
import { colors, useLayout, fonts } from '../theme';
import { FALLBACK_PLANS, isDemoMode, loadPlans, Plan, purchase, restore } from '../services/purchases';
import { PaywallReason, useApp } from '../state/AppContext';

const legal = (Constants.expoConfig?.extra?.legal ?? {}) as { privacyUrl?: string; termsUrl?: string };

const BULLETS = [
  'Every friend, nook and scene',
  'Rare and legendary finds on longer sessions',
  'Sessions up to 3 hours, with auto-start breaks',
  'Strict mode, for real phone-free focus',
  'Your whole Journal, not just the last 7 days',
];

export function headlineFor(reason: PaywallReason, petName: string, goal: number, pendingRare?: string) {
  switch (reason) {
    case 'onboarding':
      return { title: `${petName} is ready for your ${goal} minutes a day`, sub: 'Start free for 3 days and unlock every friend, nook and scene, or keep going with the free version.' };
    case 'third':
      return pendingRare
        ? { title: `${petName} found something special…`, sub: `He sniffed out a ${findById(pendingRare)?.name ?? 'rare find'} on one of your sessions. Rare finds are part of Bramble Pro. Unlock Pro and it goes straight into your Basket.` }
        : { title: 'You and Bramble make a great team', sub: 'Three sessions done! Pro unlocks every friend, nook and scene, plus rare and legendary finds.' };
    case 'shop':
      return { title: 'Give Bramble the whole forest', sub: 'Unlock every friend, nook and scene, plus rare and legendary finds.' };
    case 'find':
      return { title: 'This one only turns up for Pro foragers', sub: 'With Pro, longer sessions can bring back rare and legendary finds.' };
    case 'timer':
      return { title: 'Need a longer session?', sub: 'Pro lets you set any length up to 180 minutes, with auto-start breaks.' };
    case 'strict':
      return { title: 'Strict mode is part of Pro', sub: 'Leave the app for more than 15 seconds and the session ends. Great for phone-free focus.' };
    case 'journal':
      return { title: 'See your whole focus story', sub: 'Pro keeps every session, streak and stat, not just the last 7 days.' };
    default:
      return { title: 'Bramble Pro', sub: 'Bramble is made by one independent maker. Pro unlocks everything and helps add new friends, finds and scenes.' };
  }
}

export function disclosure(plan: Plan | undefined) {
  if (!plan) return '';
  const store = Platform.OS === 'android' ? 'Google Play account' : 'Apple ID';
  const cancel = Platform.OS === 'android' ? 'in Google Play under Payments and subscriptions' : 'in Settings > your name > Subscriptions';
  if (plan.id === 'lifetime') return `${plan.price} one-time purchase. No subscription and no renewals. Pro stays unlocked on your ${store}, and Family Sharing lets your family use it too.`;
  if (plan.id === 'annual' && plan.trialDays)
    return `Free for ${plan.trialDays} days, then ${plan.price} per year. Renews automatically each year unless you cancel at least 24 hours before the trial or current period ends. Payment is charged to your ${store} when the trial ends. Cancel anytime ${cancel}.`;
  const per = plan.id === 'annual' ? 'year' : 'month';
  return `${plan.price} per ${per}. Renews automatically unless you cancel at least 24 hours before the current period ends. Payment is charged to your ${store} at confirmation of purchase. Cancel anytime ${cancel}.`;
}

export function ctaFor(plan: Plan | undefined) {
  if (!plan) return 'Continue';
  if (plan.id === 'lifetime') return 'Get Pro forever';
  if (plan.id === 'annual' && plan.trialDays) return `Start my ${plan.trialDays}-day free trial`;
  return plan.id === 'annual' ? `Subscribe for ${plan.price} a year` : `Subscribe for ${plan.price} a month`;
}

export function Paywall({ reason }: { reason: PaywallReason }) {
  const { state, isPro, closePaywall, setPro } = useApp();
  const insets = useSafeAreaInsets();
  const { s, contentWidth, compact } = useLayout();
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [selected, setSelected] = useState<Plan['id']>(reason === 'settings' ? 'lifetime' : 'annual');
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const coat = FRIENDS.find((f) => f.id === state.equipped.friend)?.coat ?? FRIENDS[0].coat;
  const head = useMemo(() => headlineFor(reason, state.petName, state.dailyGoal, state.pendingRare), [reason, state.petName, state.dailyGoal, state.pendingRare]);

  useEffect(() => {
    let alive = true;
    loadPlans().then((p) => alive && setPlans(p));
    return () => {
      alive = false;
    };
  }, []);

  const plan = plans.find((p) => p.id === selected) ?? plans[0];

  const buy = async () => {
    if (!plan) return;
    setBusy('buy');
    setMessage(null);
    const r = await purchase(plan);
    setBusy(null);
    if (r.ok) {
      setPro(true);
      setMessage('Welcome to Bramble Pro! Everything is unlocked.');
      setTimeout(closePaywall, 900);
    } else if (!r.cancelled) setMessage('Something went wrong with the store. You have not been charged. Please try again in a moment.');
  };

  const doRestore = async () => {
    setBusy('restore');
    const ok = await restore();
    setBusy(null);
    if (ok) {
      setPro(true);
      setMessage('Welcome back! Bramble Pro is unlocked.');
      setTimeout(closePaywall, 900);
    } else setMessage("We couldn't find a Pro purchase on this account. If you bought Pro on another account, sign in to it in your device settings and try again.");
  };

  if (isPro && !busy && !message) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + s(24) }]}>
        <View style={{ width: contentWidth, alignItems: 'center', padding: s(24), gap: s(14) }}>
          <Hedgehog coat={coat} pose="happy" findId="star-shard" size={s(180)} />
          <Text style={[styles.title, { fontSize: s(26) }]}>You're a Pro forager</Text>
          <Body style={{ textAlign: 'center' }}>Thank you for supporting Bramble. Everything is unlocked, and Family Sharing is on.</Body>
          <Button title="Back to Bramble" onPress={closePaywall} style={{ alignSelf: 'stretch' }} />
        </View>
      </View>
    );
  }

  const heroSize = compact ? s(104) : s(140);
  return (
    <View style={styles.root} testID="paywall">
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingTop: insets.top + s(8), paddingBottom: insets.bottom + s(24) }}>
        <View style={{ width: contentWidth, paddingHorizontal: s(20) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <Pressable testID="paywall-close" accessibilityRole="button" accessibilityLabel="Close" hitSlop={16} onPress={closePaywall} style={[styles.close, { width: s(36), height: s(36), borderRadius: s(18) }]}>
              <CloseIcon size={s(16)} />
            </Pressable>
          </View>
          <View style={{ alignItems: 'center' }}>
            <View>
              <Hedgehog coat={coat} pose="happy" findId={reason === 'third' && state.pendingRare ? state.pendingRare : 'golden-acorn'} size={heroSize} />
            </View>
            <View style={{ marginTop: s(10) }}><Eyebrow color={colors.pro}>Bramble Pro</Eyebrow></View>
            <Text style={[styles.title, { fontSize: s(compact ? 26 : 30), lineHeight: s(compact ? 31 : 36), marginTop: s(8) }]}>{head.title}</Text>
            <Body style={{ textAlign: 'center', marginTop: s(8), maxWidth: 420 }}>{head.sub}</Body>
          </View>
          <View style={{ marginTop: s(22), gap: s(10), alignSelf: 'center' }}>
            {BULLETS.map((b) => (
              <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: s(10) }}>
                <CheckIcon size={s(20)} />
                <Text style={{ fontSize: s(15), color: colors.ink, fontFamily: fonts.body }}>{b}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: s(18), gap: s(10) }} accessibilityRole="radiogroup">
            {plans.map((p) => {
              const on = p.id === selected;
              return (
                <Pressable
                  key={p.id}
                  testID={`plan-${p.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${p.title}, ${p.price}`}
                  onPress={() => setSelected(p.id)}
                  style={[styles.plan, { borderRadius: s(18), padding: s(16), borderColor: on ? colors.ink : colors.line, backgroundColor: colors.paper }]}
                >
                  <View style={[styles.radio, { width: s(22), height: s(22), borderRadius: s(11), borderColor: on ? colors.ink : colors.line }]}>
                    {on ? <View style={{ width: s(12), height: s(12), borderRadius: s(6), backgroundColor: colors.ink }} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: s(16.5), fontFamily: fonts.semibold, color: colors.ink }}>
                      {p.title} · {p.price}
                      {p.id === 'annual' ? ' per year' : p.id === 'monthly' ? ' per month' : ' once'}
                    </Text>
                    <Text style={{ fontSize: s(13), color: colors.inkSoft, marginTop: 3, fontFamily: fonts.body }}>
                      {p.id === 'annual' && p.trialDays ? `${p.trialDays} days free, then ${p.detail}` : p.detail}
                    </Text>
                  </View>
                  {p.id === 'annual' && p.trialDays ? <Badge text={`${p.trialDays} days free`} /> : p.id === 'lifetime' ? <Badge text="Pay once" /> : null}
                </Pressable>
              );
            })}
          </View>
          <Button testID="paywall-buy" title={ctaFor(plan)} variant="primary" loading={busy === 'buy'} onPress={buy} style={{ marginTop: s(16) }} />
          {message ? <Text testID="paywall-message" style={{ textAlign: 'center', color: colors.ink, marginTop: s(10), fontFamily: fonts.medium }}>{message}</Text> : null}
          <Text style={{ fontSize: s(12), color: colors.inkSoft, textAlign: 'center', marginTop: s(12), lineHeight: s(17), fontFamily: fonts.body }}>{disclosure(plan)}</Text>
          <Pressable onPress={closePaywall} accessibilityRole="button" style={{ alignSelf: 'center', padding: s(10) }}>
            <Text style={{ color: colors.ink, fontFamily: fonts.medium, fontSize: s(15) }}>{reason === 'onboarding' ? 'Continue with free' : reason === 'third' ? 'Leave it for later' : 'Not now'}</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: s(18), flexWrap: 'wrap' }}>
            <LinkText label={busy === 'restore' ? 'Restoring…' : 'Restore purchases'} onPress={doRestore} />
            <LinkText label="Terms" onPress={() => legal.termsUrl && Linking.openURL(legal.termsUrl)} />
            <LinkText label="Privacy" onPress={() => legal.privacyUrl && Linking.openURL(legal.privacyUrl)} />
          </View>
          {isDemoMode() ? <Text style={{ textAlign: 'center', color: colors.muted, fontSize: s(11), marginTop: s(8) }}>Preview mode: purchases are simulated until store keys are added.</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}

function Badge({ text }: { text: string }) {
  const { s } = useLayout();
  return (
    <View style={{ backgroundColor: colors.proSoft, borderRadius: s(8), paddingHorizontal: s(8), paddingVertical: s(4) }}>
      <Text style={{ color: colors.pro, fontFamily: fonts.semibold, fontSize: s(11) }}>{text}</Text>
    </View>
  );
}

function LinkText({ label, onPress }: { label: string; onPress: () => void }) {
  const { s } = useLayout();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8}>
      <Text style={{ color: colors.inkSoft, fontSize: s(13), fontFamily: fonts.body }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream, alignItems: 'center' },
  title: { fontFamily: fonts.display, color: colors.ink, textAlign: 'center', letterSpacing: -0.6 },
  close: { backgroundColor: 'rgba(42,33,27,0.05)', alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5 },
  radio: { borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
