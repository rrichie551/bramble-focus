import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let enabled = true;
export const setHapticsEnabled = (v: boolean) => {
  enabled = v;
};

const safe = (fn: () => Promise<void>) => {
  if (!enabled || Platform.OS === 'web') return;
  fn().catch(() => undefined);
};

export const tapFeedback = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const successFeedback = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
export const warnFeedback = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
export const selectFeedback = () => safe(() => Haptics.selectionAsync());
