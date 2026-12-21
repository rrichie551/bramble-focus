import React, { useEffect } from 'react';
import { Dimensions, Platform, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/state/AppContext';
import { Root } from './src/Root';
import { useAppFonts } from './src/components/Fonts';
import { colors } from './src/theme';

/** Phones stay in portrait; tablets can rotate (Android 16 ignores locks on large screens anyway). */
function useOrientationPolicy() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const { width, height } = Dimensions.get('screen');
    if (Math.min(width, height) < 600) ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined);
  }, []);
}

export default function App() {
  useOrientationPolicy();
  const fontsReady = useAppFonts();
  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: colors.cream }} />;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}
