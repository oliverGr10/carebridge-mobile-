import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, useColorScheme } from 'react-native';

import BackIcon from '@/../assets/icons/ic_back.svg';
import { Colors, Radius } from '@/constants/theme';

export function BackButton({ onPress }: { onPress?: () => void }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        (onPress ?? router.back)();
      }}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Volver"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.backgroundElement },
        pressed && styles.pressed,
      ]}
    >
      <BackIcon width={14} height={14} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0b161b',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  pressed: { opacity: 0.7, transform: [{ scale: 0.94 }] },
});
