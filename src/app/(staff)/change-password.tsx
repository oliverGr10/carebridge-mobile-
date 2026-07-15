import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Eye from '@/../assets/icons/ic_eye.svg';
import EyeClose from '@/../assets/icons/ic_eye_close.svg';
import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { BackButton } from '@/components/ui/back-button';
import { ErrorBox } from '@/components/ui/error-box';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { FontFamily, Radius } from '@/constants/theme';
import { authErrorMessage, useForgotPassword, useResetPassword } from '@/features/auth/hooks';
import { useStaffProfile } from '@/features/staff/hooks';
import { useTheme } from '@/hooks/use-theme';

export default function StaffChangePasswordScreen() {
  const colors = useTheme();
  const { data: profile } = useStaffProfile();

  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const forgotPassword = useForgotPassword();
  const resetPassword = useResetPassword();

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const tooShort = newPassword.length > 0 && newPassword.length < 8;
  const canSubmit = token.trim().length > 0 && newPassword.length >= 8 && !mismatch;

  const handleSendCode = () => {
    if (!profile?.email) return;
    forgotPassword.mutate({ role: 'staff', email: profile.email });
  };

  const handleSubmit = () => {
    resetPassword.mutate(
      { token: token.trim(), newPassword },
      {
        onSuccess: () => {
          AuroraAlert.alert('Listo', 'Tu contraseña se actualizó correctamente.', [
            { text: 'Aceptar', onPress: () => router.back() },
          ]);
        },
      },
    );
  };

  return (
    <Screen>
      <BackButton />

      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: colors.backgroundSelected }]}>
          <Ionicons name="lock-closed-outline" size={26} color={colors.tint} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Cambiar contraseña</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Por seguridad, te enviamos un código a tu correo para confirmar el cambio.
        </Text>
      </View>

      {!forgotPassword.isSuccess ? (
        <View style={styles.form}>
          <Text style={[styles.emailLabel, { color: colors.textSecondary }]}>
            Enviaremos el código a{' '}
            <Text style={{ color: colors.text, fontFamily: FontFamily.semiBold }}>{profile?.email}</Text>
          </Text>

          {forgotPassword.isError ? <ErrorBox message={authErrorMessage(forgotPassword.error)} /> : null}

          <AuroraButton onPress={handleSendCode} disabled={!profile?.email || forgotPassword.isPending}>
            {forgotPassword.isPending ? 'Enviando…' : 'Enviar código'}
          </AuroraButton>
        </View>
      ) : (
        <View style={styles.form}>
          <Input
            label="Código recibido por correo"
            autoCapitalize="none"
            autoCorrect={false}
            value={token}
            onChangeText={setToken}
            placeholder="Pega aquí el código"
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

          {resetPassword.isError ? <ErrorBox message={authErrorMessage(resetPassword.error)} /> : null}

          <AuroraButton onPress={handleSubmit} disabled={!canSubmit || resetPassword.isPending}>
            {resetPassword.isPending ? 'Actualizando…' : 'Actualizar contraseña'}
          </AuroraButton>

          <Pressable onPress={handleSendCode} hitSlop={8} style={styles.resend}>
            <Text style={[styles.resendText, { color: colors.tint }]}>Reenviar código</Text>
          </Pressable>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 12, marginBottom: 32, gap: 10 },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 22, fontFamily: FontFamily.bold, textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', paddingHorizontal: 12 },
  form: { gap: 16 },
  emailLabel: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center' },
  resend: { alignSelf: 'center', marginTop: 4 },
  resendText: { fontSize: 13, fontFamily: FontFamily.semiBold },
});
