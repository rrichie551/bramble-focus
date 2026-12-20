import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useApp } from './state/AppContext';
import { Onboarding } from './screens/Onboarding';
import { FocusScreen } from './screens/Focus';
import { BasketScreen } from './screens/Basket';
import { ShopScreen } from './screens/Shop';
import { JournalScreen } from './screens/Journal';
import { SettingsScreen } from './screens/Settings';
import { Paywall } from './screens/Paywall';
import { RewardSheet } from './screens/RewardSheet';
import { Tab, TabBar } from './components/TabBar';
import { colors } from './theme';
import { SCENES } from './data/catalog';

export function Root({ initialTab = 'focus' }: { initialTab?: Tab }) {
  const { ready, state, paywall } = useApp();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [settings, setSettings] = useState(false);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.brown} />
      </View>
    );
  }

  const dark = tab === 'focus' && !settings && !paywall && SCENES.find((x) => x.id === state.equipped.scene)?.dark;
  let body: React.ReactNode;
  if (paywall) body = <Paywall reason={paywall} />;
  else if (!state.onboarded) body = <Onboarding />;
  else if (settings) body = <SettingsScreen onClose={() => setSettings(false)} />;
  else
    body = (
      <View style={{ flex: 1 }}>
        <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: tab === 'focus' ? SCENES.find((x) => x.id === state.equipped.scene)?.wall : colors.cream }}>
          {tab === 'focus' ? <FocusScreen onOpenSettings={() => setSettings(true)} /> : tab === 'basket' ? <BasketScreen /> : tab === 'shop' ? <ShopScreen /> : <JournalScreen />}
        </SafeAreaView>
        <TabBar tab={tab} onChange={setTab} disabled={!!state.active && state.settings.strictMode} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {body}
      <RewardSheet />
    </View>
  );
}
