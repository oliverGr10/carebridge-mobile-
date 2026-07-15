import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { Pressable, StyleSheet, Text, useColorScheme } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, FontFamily, Radius } from '@/constants/theme';
import { useIsOnline } from '@/lib/network';


export function OfflineBanner() {
  const isOnline = useIsOnline();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  if (isOnline) return null;

  const bg = scheme === 'dark' ? '#132a33' : colors.backgroundSelected;

  return (
    <Animated.View
      entering={FadeInUp.duration(250)}
      exiting={FadeOutUp.duration(200)}
      style={[styles.wrap, { top: insets.top, backgroundColor: bg }]}
    >
      <Ionicons name="cloud-offline-outline" size={16} color={colors.textSecondary} />
      <Text style={[styles.text, { color: colors.textSecondary }]}>Sin conexión a internet</Text>
      <Pressable
        onPress={() => NetInfo.refresh()}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Reintentar conexión"
      >
        <Text style={[styles.retry, { color: colors.tint }]}>Reintentar</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    shadowColor: '#0b161b',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  text: { flex: 1, fontSize: 13, fontFamily: FontFamily.semiBold },
  retry: { fontSize: 13, fontFamily: FontFamily.bold },
});
