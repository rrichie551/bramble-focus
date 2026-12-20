import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, useLayout } from '../theme';

export function Sheet({ visible, onClose, children, testID }: { visible: boolean; onClose: () => void; children: React.ReactNode; testID?: string }) {
  const insets = useSafeAreaInsets();
  const { s, contentWidth, height } = useLayout();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View testID={testID} style={[styles.sheet, { width: contentWidth, maxHeight: height * 0.92, paddingBottom: insets.bottom + s(16), borderTopLeftRadius: s(28), borderTopRightRadius: s(28) }]}>
          <View style={[styles.grab, { width: s(44) }]} />
          <ScrollView bounces={false} contentContainerStyle={{ padding: s(20), paddingTop: s(8) }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(40, 26, 16, 0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { backgroundColor: colors.paper },
  grab: { height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: 'center', marginTop: 10 },
});
