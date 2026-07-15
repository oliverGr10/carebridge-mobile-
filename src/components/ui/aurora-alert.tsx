import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';

import { Colors, FontFamily, Radius } from '@/constants/theme';

export type AuroraAlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

type AlertConfig = {
  title: string;
  message?: string;
  buttons: AuroraAlertButton[];
};

let listener: ((config: AlertConfig | null) => void) | null = null;

function alert(title: string, message?: string, buttons?: AuroraAlertButton[]) {
  listener?.({ title, message, buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'Aceptar' }] });
}

export const AuroraAlert = { alert };

export function AuroraAlertHost() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [config, setConfig] = useState<AlertConfig | null>(null);

  useEffect(() => {
    listener = setConfig;
    return () => {
      listener = null;
    };
  }, []);

  if (!config) return null;

  const press = (button: AuroraAlertButton) => {
    setConfig(null);
    button.onPress?.();
  };

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => setConfig(null)}>
      <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(120)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setConfig(null)} />
        <Animated.View
          entering={ZoomIn.duration(180)}
          exiting={ZoomOut.duration(140)}
          style={[styles.card, { backgroundColor: colors.backgroundElement }]}
        >
          <View style={styles.textWrap}>
            <Text style={[styles.title, { color: colors.text }]}>{config.title}</Text>
            {config.message ? (
              <Text style={[styles.message, { color: colors.textSecondary }]}>{config.message}</Text>
            ) : null}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.backgroundSelected }]} />

          {config.buttons.map((button, index) => (
            <View key={button.text}>
              {index > 0 ? <View style={[styles.divider, { backgroundColor: colors.backgroundSelected }]} /> : null}
              <Pressable
                onPress={() => press(button)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.backgroundSelected }]}
              >
                <Text
                  style={[
                    styles.buttonLabel,
                    {
                      color:
                        button.style === 'destructive'
                          ? colors.danger
                          : button.style === 'cancel'
                            ? colors.textSecondary
                            : colors.tint,
                    },
                  ]}
                >
                  {button.text}
                </Text>
              </Pressable>
            </View>
          ))}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,22,27,0.45)',
    paddingHorizontal: 36,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    shadowColor: '#0b161b',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 16,
  },
  textWrap: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18, gap: 6 },
  title: { fontSize: 16, fontFamily: FontFamily.bold, textAlign: 'center' },
  message: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', lineHeight: 20 },
  divider: { height: 1 },
  button: { minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  buttonLabel: { fontSize: 15, fontFamily: FontFamily.semiBold },
});
