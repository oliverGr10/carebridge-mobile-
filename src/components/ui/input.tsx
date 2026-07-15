import { forwardRef, useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
  type TextInputProps,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, FontFamily, Radius } from '@/constants/theme';

type InputProps = TextInputProps & {
  label: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAdornment?: ReactNode;
};

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, leftIcon, rightAdornment, style, editable = true, onFocus, onBlur, ...rest },
  ref,
) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [isFocused, setIsFocused] = useState(false);
  const focus = useSharedValue(0);

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (e) => {
    focus.value = withTiming(1, { duration: 160 });
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur: NonNullable<TextInputProps['onBlur']> = (e) => {
    focus.value = withTiming(0, { duration: 160 });
    setIsFocused(false);
    onBlur?.(e);
  };

  const animatedFieldStyle = useAnimatedStyle(() => {
    const borderColor = error
      ? colors.danger
      : interpolateColor(focus.value, [0, 1], ['transparent', colors.tint]);
    return {
      borderColor,
      shadowOpacity: 0.05 + focus.value * 0.1,
    };
  });

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Animated.View
        style={[
          styles.field,
          {
            backgroundColor: editable ? colors.backgroundElement : colors.backgroundSelected,
            shadowColor: isFocused ? colors.tint : '#0b161b',
          },
          animatedFieldStyle,
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          ref={ref}
          editable={editable}
          style={[styles.input, { color: colors.text }, style]}
          placeholderTextColor={colors.textSecondary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />
        {rightAdornment ? <View style={styles.adornment}>{rightAdornment}</View> : null}
      </Animated.View>
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: 7 },
  label: { fontSize: 13, fontFamily: FontFamily.medium },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  leftIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: FontFamily.regular,
    minHeight: 54,
  },
  adornment: { paddingLeft: 8 },
  error: { fontSize: 12, fontFamily: FontFamily.medium },
});
