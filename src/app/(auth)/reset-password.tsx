import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import Eye from '@/../assets/icons/ic_eye.svg';
import EyeClose from '@/../assets/icons/ic_eye_close.svg';
import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { BackButton } from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Colors, FontFamily, Radius, Shadows } from '@/constants/theme';
import { authErrorMessage, useResetPassword } from '@/features/auth/hooks';

export default function ResetPasswordScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const resetPassword = useResetPassword();

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const tooShort = newPassword.length > 0 && newPassword.length < 8;
  const canSubmit = token.trim().length > 0 && newPassword.length >= 8 && !mismatch;

  const handleSubmit = () => {
    resetPassword.mutate(
      { token: token.trim(), newPassword },
      {
        onSuccess: () => {
          AuroraAlert.alert('Listo', 'Tu contraseña se actualizó. Ahora puedes iniciar sesión.', [
            { text: 'Ir a iniciar sesión', onPress: () => router.replace('/(auth)/login') },
          ]);
        },
      },
    );
  };

  return (
    <Screen>
      <BackButton />

      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: colors.backgroundSelected }]}>
          <Ionicons name="lock-open-outline" size={26} color={colors.tint} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Nueva contraseña</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Pega el código o token que recibiste por correo.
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
        <View style={styles.form}>
          <Input
            label="Token / código"
            autoCapitalize="none"
            autoCorrect={false}
            value={token}
            onChangeText={setToken}
            placeholder="Pega aquí el token del correo"
            leftIcon={<Ionicons name="key-outline" size={20} color={colors.textSecondary} />}
          />

          <Input
            label="Nueva contraseña"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Mínimo 8 caracteres"
            error={tooShort ? 'Debe tener al menos 8 caracteres.' : undefined}
            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
            rightAdornment={
              <Pressable
                hitSlop={10}
                onPress={() => setShowPassword((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? (
                  <EyeClose width={20} height={20} color={colors.textSecondary} />
                ) : (
                  <Eye width={20} height={20} color={colors.textSecondary} />
                )}
              </Pressable>
            }
          />

          <Input
            label="Confirmar contraseña"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repite la contraseña"
            error={mismatch ? 'Las contraseñas no coinciden.' : undefined}
            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
          />

          {resetPassword.isError ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#3a1418' : '#fdecee' }]}>
              <Text style={[styles.formError, { color: colors.danger }]}>
                {authErrorMessage(resetPassword.error)}
              </Text>
            </View>
          ) : null}

          <AuroraButton
            onPress={handleSubmit}
            disabled={!canSubmit || resetPassword.isPending}
            style={styles.submit}
          >
            {resetPassword.isPending ? 'Actualizando…' : 'Actualizar contraseña'}
          </AuroraButton>
        </View>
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
});
