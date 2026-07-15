import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Brand, Colors, FontFamily, Radius } from '@/constants/theme';

type SegmentedControlProps<T extends string> = {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  trackColor: string;
};

const SPRING = { damping: 18, stiffness: 220, mass: 0.7 };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  trackColor,
}: SegmentedControlProps<T>) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [trackWidth, setTrackWidth] = useState(0);
  const activeIndex = options.findIndex((o) => o.value === value);
  const segmentWidth = trackWidth / options.length;

  const indicatorStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: withSpring(segmentWidth * activeIndex, SPRING) }],
  }));

  const onTrackLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={onTrackLayout}
      style={[styles.track, { backgroundColor: trackColor }, styles.trackShadow]}
    >
      {trackWidth > 0 ? (
        <Animated.View style={[styles.indicator, indicatorStyle]}>
          <LinearGradient
            colors={[Brand.blue, Brand.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.indicatorFill}
          />
        </Animated.View>
      ) : null}

      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            hitSlop={4}
            onPress={() => {
              if (!active) {
                Haptics.selectionAsync();
                onChange(option.value);
              }
            }}
            style={styles.segment}
          >
            <Text
              style={[
                styles.label,
                active ? styles.labelActive : { color: colors.textSecondary },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: Radius.pill,
    padding: 4,
    height: 48,
  },
  trackShadow: {
    shadowColor: '#0b161b',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 0,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  indicatorFill: { flex: 1 },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  label: { fontSize: 15, fontFamily: FontFamily.semiBold },
  labelActive: { color: '#ffffff' },
});
