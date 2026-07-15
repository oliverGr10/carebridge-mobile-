import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useColorScheme, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius, Shadows } from '@/constants/theme';

export function AuroraCard({
  children,
  onPress,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const content = (
    <View
      style={[
        styles.card,
        Shadows.card,
        {
          backgroundColor: colors.backgroundElement,
          borderColor: isDark ? 'rgba(124,231,249,0.12)' : 'rgba(0,119,182,0.08)',
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 20,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
