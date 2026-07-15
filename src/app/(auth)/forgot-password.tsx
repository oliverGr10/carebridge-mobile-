import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { AuroraButton } from '@/components/ui/aurora-button';
import { BackButton } from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Colors, FontFamily, Radius, Shadows } from '@/constants/theme';
import { authErrorMessage, useForgotPassword } from '@/features/auth/hooks';
import type { Role } from '@/lib/session';

const ROLE_OPTIONS: { label: string; value: Role }[] = [
  { label: 'Cliente', value: 'client' },
  { label: 'Personal', value: 'staff' },
];

export default function ForgotPasswordScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const params = useLocalSearchParams<{ role?: string }>();

  const [role, setRole] = useState<Role>(params.role === 'staff' ? 'staff' : 'client');
  const [email, setEmail] = useState('');

  const forgotPassword = useForgotPassword();

  const handleSubmit = () => {
    forgotPassword.mutate({ role, email: email.trim() });
  };

  return (
    <Screen>
      <BackButton />

      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: colors.backgroundSelected }]}>
          <Ionicons name="key-outline" size={26} color={colors.tint} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Recuperar contraseña</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Te enviaremos un enlace para restablecerla.
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(550).delay(80)}
        style={[
          styles.card,
          Shadows.card,
          { backgroundColor: colors.backgroundElement, borderColor: isDark ? '#123244' : '#eef5f9' },
        ]}
      >
        {forgotPassword.isSuccess ? (
          <View style={styles.successState}>
            <Ionicons name="mail-open-outline" size={40} color={colors.tint} />
            <Text style={[styles.successTitle, { color: colors.text }]}>Revisa tu correo</Text>
            <Text style={[styles.successText, { color: colors.textSecondary }]}>
              Si {email.trim()} está registrado, te llegará un enlace para restablecer tu
              contraseña en unos minutos.
            </Text>
            <Pressable onPress={() => router.push('/(auth)/reset-password')} style={styles.linkRow}>
              <Text style={[styles.linkText, { color: colors.tint }]}>Ya tengo mi código</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <SegmentedControl
              options={ROLE_OPTIONS}
              value={role}
              onChange={setRole}
              trackColor={isDark ? '#0e2732' : colors.backgroundSelected}
            />

            <View style={styles.form}>
              <Input
                label="Correo electrónico"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="tucorreo@ejemplo.com"
                leftIcon={<Ionicons name="mail-outline" size={20} color={colors.textSecondary} />}
              />

              {forgotPassword.isError ? (
                <View style={[styles.errorBox, { backgroundColor: isDark ? '#3a1418' : '#fdecee' }]}>
                  <Text style={[styles.formError, { color: colors.danger }]}>
                    {authErrorMessage(forgotPassword.error)}
                  </Text>
                </View>
              ) : null}

              <AuroraButton
                onPress={handleSubmit}
                disabled={!email.trim() || forgotPassword.isPending}
                style={styles.submit}
              >
                {forgotPassword.isPending ? 'Enviando…' : 'Enviar enlace'}
              </AuroraButton>
            </View>
          </>
        )}
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(500).delay(160)} style={styles.back}>
        <Pressable hitSlop={8} onPress={() => router.back()}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>
            Volver a <Text style={{ color: colors.tint, fontFamily: FontFamily.bold }}>iniciar sesión</Text>
          </Text>
        </Pressable>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 12, marginBottom: 36, gap: 10 },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: { fontSize: 22, fontFamily: FontFamily.bold, textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', paddingHorizontal: 16 },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 22,
    gap: 24,
  },
  form: { gap: 18 },
  errorBox: { borderRadius: Radius.sm, paddingVertical: 10, paddingHorizontal: 14 },
  formError: { fontSize: 13, fontFamily: FontFamily.medium, textAlign: 'center' },
  submit: { marginTop: 6, alignSelf: 'stretch' },
  successState: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  successTitle: { fontSize: 18, fontFamily: FontFamily.bold },
  successText: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', lineHeight: 20 },
  linkRow: { marginTop: 8 },
  linkText: { fontSize: 14, fontFamily: FontFamily.semiBold },
  back: { alignSelf: 'center', marginTop: 28 },
  backText: { fontSize: 14, fontFamily: FontFamily.regular },
});
