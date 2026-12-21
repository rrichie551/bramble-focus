import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Character } from '../components/Character';
import { SceneArt } from '../art/Scene';
import { AcornIcon, Button, FlameIcon, GearIcon, Segmented } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { FOCUS_PRESETS, FREE_MAX_MINUTES, FRIENDS, NOOKS, PRO_MAX_MINUTES, PRO_PRESETS, SCENES } from '../data/catalog';
import { formatClock, formatMinutes, progress, remainingMs } from '../logic/timer';
import { minutesOnDay, streak } from '../logic/stats';
import { colors, useLayout, fonts } from '../theme';
import { useApp } from '../state/AppContext';

/** iOS can't present a new modal while another is still closing, so wait for the confirm sheet to go first. */
const MODAL_HANDOFF_MS = 450;

export function FocusScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { state, now, isPro, startFocus, giveUp, openPaywall } = useApp();
  const { s, width, contentWidth, compact, isTablet } = useLayout();
  const [box, setBox] = useState({ w: width, h: 600 });
  const [panelH, setPanelH] = useState(260);
  const [minutes, setMinutes] = useState(state.lastMinutes);
  const [label, setLabel] = useState('');
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [custom, setCustom] = useState(false);
  const [showLabel, setShowLabel] = useState(false);

  const scene = SCENES.find((x) => x.id === state.equipped.scene) ?? SCENES[0];
  const coat = (FRIENDS.find((f) => f.id === state.equipped.friend) ?? FRIENDS[0]).coat;
  const nook = NOOKS.find((n) => n.id === state.equipped.nook) ?? NOOKS[0];
  const active = state.active;
  const today = minutesOnDay(state.history, now);
  const days = streak(state.history, now);
  const goalPct = Math.min(1, today / state.dailyGoal);

  // Layout: the desk line sits just above the control panel; the room scales to fit the space above it.
  const deskY = Math.max(s(220), box.h - panelH - s(10));
  const sc = Math.max(0.3, Math.min(box.w / 400, (deskY - s(96)) / 480));
  const sceneW = 400 * sc;
  const sceneTop = deskY - 600 * sc;
  const topBar = s(56);
  const charSize = Math.max(s(110), Math.min(contentWidth * 0.56, (deskY - s(96)) / 1.15, isTablet ? 340 : 260));
  const charTotal = charSize + charSize * 1.05 * 0.2025;
  const charTop = deskY + charSize * 0.1 - charTotal;

  const presets = isPro ? [...FOCUS_PRESETS, PRO_PRESETS[0]] : FOCUS_PRESETS;
  const pose = active ? (active.kind === 'focus' ? 'curled' : 'awake') : 'awake';
  const textOnScene = scene.dark ? colors.white : colors.ink;

  const status = useMemo(() => {
    if (!active) return `${state.petName} is wide awake and ready`;
    if (active.kind === 'break') return 'Break time. Stretch, sip some water.';
    return active.label ? `Napping while you work on ${active.label}` : `${state.petName} is napping while you focus`;
  }, [active, state.petName]);

  return (
    <View style={[styles.root, { backgroundColor: scene.wall }]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} testID="focus-screen">
      <View pointerEvents="none" style={{ position: 'absolute', left: (box.w - sceneW) / 2, top: sceneTop }}>
        <SceneArt scene={scene} width={sceneW} height={800 * sc} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: deskY, bottom: 0, backgroundColor: scene.desk }} />

      {/* top bar */}
      <View style={[styles.topBar, { height: topBar, paddingHorizontal: s(16) }]}>
        <View style={{ flexDirection: 'row', gap: s(8) }}>
          <Pill testID="acorns"><AcornIcon size={s(18)} /><Text style={[styles.pillText, { fontSize: s(15) }]}>{state.acorns}</Text></Pill>
          <Pill><FlameIcon size={s(18)} /><Text style={[styles.pillText, { fontSize: s(15) }]}>{days}</Text></Pill>
        </View>
        <Pressable testID="open-settings" accessibilityRole="button" accessibilityLabel="Settings" onPress={onOpenSettings} hitSlop={10} style={[styles.pill, { width: s(40), height: s(40), justifyContent: 'center' }]}>
          <GearIcon size={s(20)} color={colors.ink} />
        </Pressable>
      </View>

      {/* daily goal */}
      <View style={{ alignItems: 'center', marginTop: s(2) }}>
        <View style={[styles.goalTrack, { width: Math.min(contentWidth - s(80), 280), height: s(8), borderRadius: s(4) }]}>
          <View style={{ width: `${goalPct * 100}%`, height: '100%', backgroundColor: colors.green, borderRadius: s(4) }} />
        </View>
        <Text style={{ color: textOnScene, fontSize: s(12), marginTop: s(4), fontFamily: fonts.medium, opacity: 0.85 }}>
          {formatMinutes(today)} of {formatMinutes(state.dailyGoal)} today
        </Text>
      </View>

      {/* character on the desk */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: charTop, alignItems: 'center' }}>
        <Character coat={coat} nook={nook} pose={pose} size={charSize} />
      </View>

      {/* control panel */}
      <View style={[styles.panelWrap, { paddingHorizontal: s(14), paddingBottom: s(10) }]} onLayout={(e) => setPanelH(e.nativeEvent.layout.height)}>
        <View style={[styles.panel, { width: Math.min(contentWidth - s(28), 520), borderRadius: s(26), padding: s(compact ? 14 : 18), gap: s(compact ? 10 : 12) }]}>
          {active ? (
            <>
              <Text testID="clock" accessibilityRole="timer" style={[styles.clock, { fontSize: s(compact ? 58 : 68), lineHeight: s(compact ? 66 : 78) }]}>{formatClock(remainingMs(active, now))}</Text>
              <View style={[styles.bar, { height: 3, borderRadius: 2 }]}>
                <View style={{ width: `${progress(active, now) * 100}%`, height: '100%', borderRadius: 2, backgroundColor: active.kind === 'focus' ? colors.brown : colors.green }} />
              </View>
              <Text style={[styles.status, { fontSize: s(15) }]} numberOfLines={2}>{status}</Text>
              <Button testID="give-up" title={active.kind === 'focus' ? 'End early' : 'Skip break'} variant="ghost" small onPress={() => (active.kind === 'focus' ? setConfirmQuit(true) : giveUp())} />
            </>
          ) : (
            <>
              <Text style={[styles.status, { fontSize: s(15) }]}>{status}</Text>
              <Segmented
                testIDPrefix="preset"
                value={custom ? null : minutes}
                onChange={(m) => { setCustom(false); setMinutes(m); }}
                options={presets.map((m) => ({ value: m, label: `${m}` }))}
              />
              {custom && isPro ? (
                <View style={styles.stepper}>
                  <Button small variant="secondary" title="−5" onPress={() => setMinutes((m) => Math.max(5, m - 5))} />
                  <Text style={[styles.clockSmall, { fontSize: s(24) }]}>{minutes} min</Text>
                  <Button small variant="secondary" title="+5" onPress={() => setMinutes((m) => Math.min(PRO_MAX_MINUTES, m + 5))} />
                </View>
              ) : null}
              {showLabel ? (
                <TextInput
                  testID="label-input"
                  autoFocus
                  value={label}
                  onChangeText={setLabel}
                  placeholder="What are you working on?"
                  placeholderTextColor={colors.muted}
                  maxLength={40}
                  style={[styles.input, { fontSize: s(15), minHeight: s(46), borderRadius: s(14), paddingHorizontal: s(14) }]}
                  returnKeyType="done"
                />
              ) : null}
              <View style={styles.links}>
                {!showLabel ? (
                  <Pressable testID="add-label" accessibilityRole="button" hitSlop={8} onPress={() => setShowLabel(true)}>
                    <Text style={[styles.link, { fontSize: s(14) }]}>Add an intention</Text>
                  </Pressable>
                ) : <View />}
                <Pressable testID="preset-custom" accessibilityRole="button" accessibilityLabel={isPro ? 'Custom length' : 'Custom length, Pro'} hitSlop={8} onPress={() => (isPro ? setCustom(true) : openPaywall('timer'))}>
                  <Text style={[styles.link, { fontSize: s(14) }]}>{isPro ? 'Custom length' : 'Longer sessions'}</Text>
                </Pressable>
              </View>
              <Button testID="start" title={`Start ${formatMinutes(Math.min(minutes, isPro ? PRO_MAX_MINUTES : FREE_MAX_MINUTES))}`} onPress={() => startFocus(Math.min(minutes, isPro ? PRO_MAX_MINUTES : FREE_MAX_MINUTES), label)} />
            </>
          )}
        </View>
      </View>

      <Sheet visible={confirmQuit} onClose={() => setConfirmQuit(false)}>
        <Text style={{ fontSize: s(22), fontFamily: fonts.display, color: colors.ink, textAlign: 'center' }}>Wake {state.petName} up early?</Text>
        <Text style={{ fontSize: s(15), color: colors.inkSoft, textAlign: 'center', marginTop: s(8) }}>If you stop now, he comes back with a burr instead of a find, and no acorns.</Text>
        <View style={{ gap: s(10), marginTop: s(16) }}>
          <Button testID="keep-going" title="Keep focusing" onPress={() => setConfirmQuit(false)} />
          <Button testID="confirm-give-up" title="Stop the session" variant="secondary" onPress={() => { setConfirmQuit(false); setTimeout(giveUp, MODAL_HANDOFF_MS); }} />
        </View>
      </Sheet>
    </View>
  );
}

function Pill({ children, testID }: { children: React.ReactNode; testID?: string }) {
  const { s } = useLayout();
  return <View testID={testID} style={[styles.pill, { paddingHorizontal: s(12), height: s(40), gap: s(6) }]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(253,250,245,0.88)', borderRadius: 20 },
  pillText: { fontFamily: fonts.semibold, color: colors.ink },
  goalTrack: { backgroundColor: 'rgba(122,78,45,0.18)', overflow: 'hidden' },
  panelWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  panel: { backgroundColor: colors.card, shadowColor: '#2A211B', shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 3 },
  clock: { fontFamily: fonts.display, color: colors.ink, textAlign: 'center', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  clockSmall: { fontFamily: fonts.display, color: colors.ink, textAlign: 'center', minWidth: 110 },
  links: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  link: { fontFamily: fonts.medium, color: colors.inkSoft, textDecorationLine: 'underline', textDecorationColor: colors.line },
  bar: { backgroundColor: colors.line, overflow: 'hidden' },
  status: { color: colors.inkSoft, textAlign: 'center', fontFamily: fonts.body },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, color: colors.ink, fontFamily: fonts.body },
});
