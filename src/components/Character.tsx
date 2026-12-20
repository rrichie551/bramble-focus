import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { Hedgehog, Pose } from '../art/Hedgehog';
import { NookArt } from '../art/Nook';
import { Coat, Nook } from '../data/catalog';
import { tapFeedback } from '../services/feedback';
import { colors, fonts } from '../theme';
import { HeartIcon } from './ui';

/** Bramble in his nook. Breathes while asleep, hops in when a session starts, bounces when tapped. */
export function Character({ coat, nook, pose, size, onTap }: { coat: Coat; nook: Nook; pose: Pose; size: number; onTap?: () => void }) {
  const breathe = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(0)).current;
  const [hearts, setHearts] = useState(0);
  const heartAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: pose === 'curled' ? 1800 : 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: pose === 'curled' ? 1800 : 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pose, breathe]);

  useEffect(() => {
    hop.setValue(1);
    Animated.spring(hop, { toValue: 0, friction: 4, tension: 80, useNativeDriver: true }).start();
  }, [pose, hop]);

  const tap = () => {
    tapFeedback();
    bounce.setValue(0);
    Animated.sequence([
      Animated.timing(bounce, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.spring(bounce, { toValue: 0, friction: 3, useNativeDriver: true }),
    ]).start();
    setHearts((h) => h + 1);
    heartAnim.setValue(0);
    Animated.timing(heartAnim, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    onTap?.();
  };

  const scaleY = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, pose === 'curled' ? 1.035 : 1.015] });
  const translateY = Animated.add(
    hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.25] }),
    bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.08] }),
  );
  const nookW = size * 1.05;

  return (
    <View style={{ width: Math.max(size, nookW), alignItems: 'center' }}>
      <Pressable testID="hedgehog" accessibilityRole="button" accessibilityLabel="Pet your hedgehog" onPress={tap} style={{ zIndex: 2, marginBottom: -nookW * 0.45 * 0.55 }}>
        <Animated.View style={{ transform: [{ translateY }, { scaleY }] }}>
          <Hedgehog coat={coat} pose={pose} size={size} />
        </Animated.View>
        {pose === 'curled' ? <Zzz size={size} /> : null}
        {hearts > 0 ? (
          <Animated.View
            key={hearts}
            pointerEvents="none"
            style={{ position: 'absolute', top: size * 0.05, right: size * 0.18, opacity: heartAnim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }), transform: [{ translateY: heartAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.3] }) }] }}
          >
            <HeartIcon size={size * 0.14} />
          </Animated.View>
        ) : null}
      </Pressable>
      <NookArt nook={nook} width={nookW} />
    </View>
  );
}

function Zzz({ size }: { size: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: size * 0.02, right: size * 0.06, opacity: v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.18] }) }] }}>
      <Text style={{ fontSize: size * 0.13, fontFamily: fonts.displayItalic, color: colors.inkSoft }}>z</Text>
      <Text style={{ fontSize: size * 0.095, fontFamily: fonts.displayItalic, color: colors.inkSoft, marginLeft: size * 0.06, marginTop: -size * 0.04 }}>z</Text>
    </Animated.View>
  );
}
