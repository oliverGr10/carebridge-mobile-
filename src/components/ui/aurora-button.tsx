import * as Haptics from "expo-haptics"
import { LinearGradient } from "expo-linear-gradient"
import type { ReactNode } from "react"
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native"

import { Brand, FontFamily, Gradients, Radius } from "@/constants/theme"


export function AuroraButton({
  children,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: {
  children: ReactNode
  onPress?: () => void
  variant?: "primary" | "secondary"
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  const isPrimary = variant === "primary"
  const scheme = useColorScheme()
  const isDark = scheme === "dark"

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        onPress?.()
      }}
      style={({ pressed }) => [
        styles.base,
        isPrimary
          ? styles.raisedPrimary
          : isDark
            ? styles.raisedSecondaryDark
            : styles.raisedSecondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {({ pressed }) => (
        <View style={styles.clip}>
          {isPrimary ? (
            <LinearGradient
              colors={
                pressed
                  ? [Brand.blueDark, Brand.blue]
                  : (Gradients.brand as unknown as [string, string])
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.fill}
            />
          ) : (
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: isDark
                    ? pressed
                      ? "#0a2530"
                      : Brand.navyCard
                    : pressed
                      ? "#e8f4fb"
                      : "#ffffff",
                },
              ]}
            />
          )}

          <LinearGradient
            colors={
              pressed
                ? ["rgba(255,255,255,0.05)", "rgba(255,255,255,0)"]
                : ["rgba(255,255,255,0.35)", "rgba(255,255,255,0)"]
            }
            style={styles.gloss}
          />
          <Text
            style={[
              styles.label,
              isPrimary
                ? styles.labelPrimary
                : isDark
                  ? styles.labelSecondaryDark
                  : styles.labelSecondary,
            ]}
          >
            {children}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.pill,
    minHeight: 52,
  },
  raisedPrimary: {
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
    borderBottomWidth: 3,
    borderBottomColor: Brand.blueDark,
  },
  raisedSecondary: {
    shadowColor: "#8ea8b8",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
    borderBottomWidth: 3,
    borderBottomColor: "#c6d9e4",
    borderWidth: 1,
    borderColor: "#e3eef5",
  },
  raisedSecondaryDark: {
    shadowColor: "#000000",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
    borderBottomWidth: 3,
    borderBottomColor: "#04141a",
    borderWidth: 1,
    borderColor: "rgba(124,231,249,0.15)",
  },
  pressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    borderBottomWidth: 0,
  },
  disabled: {
    opacity: 0.5,
  },
  clip: {
    borderRadius: Radius.pill,
    overflow: "hidden",
    minHeight: 49,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  gloss: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
  label: {
    fontSize: 16,
    fontFamily: FontFamily.semiBold,
  },
  labelPrimary: {
    color: "#ffffff",
  },
  labelSecondary: {
    color: Brand.blueDark,
  },
  labelSecondaryDark: {
    color: Brand.cyanLight,
  },
})
