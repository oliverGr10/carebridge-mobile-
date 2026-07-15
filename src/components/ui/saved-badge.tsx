import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { FontFamily } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const VISIBLE_MS = 2500;


export function SavedBadge({ visible }: { visible: boolean }) {
  const colors = useTheme();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setShow(true);
    const timer = setTimeout(() => setShow(false), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!show) return null;

  return (
    <Animated.Text
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(400)}
      style={[styles.label, { color: colors.success }]}
    >
      Guardado ✓
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontFamily: FontFamily.semiBold, textAlign: 'center' },
});
