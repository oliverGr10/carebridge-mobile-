import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, useColorScheme, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

const AnimatedImage = Animated.createAnimatedComponent(Image);


export function AppSplashScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  return (
    <Animated.View
      style={[styles.container, { backgroundColor: colors.background }]}
      exiting={FadeOut.duration(350)}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(0,180,216,0.22)', 'rgba(11,22,27,0)']
            : ['rgba(0,180,216,0.22)', 'rgba(247,250,252,0)']
        }
        style={styles.glowTop}
      />
      <LinearGradient
        colors={
          isDark
            ? ['rgba(0,119,182,0.18)', 'rgba(11,22,27,0)']
            : ['rgba(0,119,182,0.16)', 'rgba(247,250,252,0)']
        }
        style={styles.glowBottom}
      />
      <View style={styles.center}>
        <AnimatedImage
          entering={FadeIn.duration(750)}
          source={require('@/../assets/images/legacy/logo_color.png')}
          style={styles.logo}
          contentFit="contain"
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 220, height: 139 },
  glowTop: {
    position: 'absolute',
    top: -140,
    left: -80,
    width: 420,
    height: 420,
    borderRadius: 420,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -160,
    right: -100,
    width: 460,
    height: 460,
    borderRadius: 460,
  },
});
