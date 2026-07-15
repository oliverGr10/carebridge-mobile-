import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { RefreshControl, StyleSheet, useColorScheme, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, Brand, Colors } from '@/constants/theme';

/**
 * Fondo "Aurora": manchas radiales cyan difusas sobre el color base del tema.
 * Envuelve las pantallas de flujos que aún no tienen su propio wrapper.
 */
export function Screen({
  children,
  scroll = true,
  tabBarInset = false,
  onRefresh,
  refreshing = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  tabBarInset?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={
          scheme === 'dark'
            ? ['rgba(0,180,216,0.10)', 'rgba(11,22,27,0)']
            : ['rgba(0,180,216,0.11)', 'rgba(247,250,252,0)']
        }
        style={styles.glowTop}
      />
      <LinearGradient
        colors={
          scheme === 'dark'
            ? ['rgba(0,119,182,0.09)', 'rgba(11,22,27,0)']
            : ['rgba(0,119,182,0.07)', 'rgba(247,250,252,0)']
        }
        style={styles.glowBottom}
      />
      <View
        style={[
          styles.ring,
          { borderColor: scheme === 'dark' ? 'rgba(124,231,249,0.05)' : 'rgba(0,119,182,0.04)' },
        ]}
      />
      <SafeAreaView style={styles.safe}>
        {scroll ? (
          <KeyboardAwareScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.scrollContent,
              tabBarInset && { paddingBottom: 24 + BottomTabInset },
            ]}
            keyboardShouldPersistTaps="handled"
            bottomOffset={24}
            refreshControl={
              onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
              ) : undefined
            }
          >
            {children}
          </KeyboardAwareScrollView>
        ) : (
          <View
            style={[styles.flex, styles.scrollContent, tabBarInset && { paddingBottom: 24 + BottomTabInset }]}
          >
            {children}
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24 },
  glowTop: {
    position: 'absolute',
    top: -120,
    left: -60,
    width: 360,
    height: 360,
    borderRadius: 360,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -140,
    right: -80,
    width: 400,
    height: 400,
    borderRadius: 400,
  },
  ring: {
    position: 'absolute',
    top: '38%',
    right: -90,
    width: 220,
    height: 220,
    borderRadius: 220,
    borderWidth: 1.5,
  },
});

export { Brand };
