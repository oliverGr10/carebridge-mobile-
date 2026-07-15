import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import Eye from '@/../assets/icons/ic_eye.svg';
import EyeClose from '@/../assets/icons/ic_eye_close.svg';
import { AuroraButton } from '@/components/ui/aurora-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Colors, FontFamily, Radius, Shadows } from '@/constants/theme';
import { loginErrorMessage, useLogin } from '@/features/auth/hooks';
import type { Role } from '@/lib/session';

const ROLE_OPTIONS: { label: string; value: Role }[] = [
  { label: 'Cliente', value: 'client' },
  { label: 'Personal', value: 'staff' },
];

export default function LoginScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const [role, setRole] = useState<Role>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const login = useLogin();

  const handleSubmit = () => {
    login.mutate(
      { role, email: email.trim(), password },
      {
        onSuccess: (data) => {
          router.replace(data.role === 'staff' ? '/(staff)/(tabs)' : '/(client)/(tabs)');
        },
      },
    );
  };

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <Image
          source={require('@/../assets/images/legacy/logo_color.png')}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={[styles.title, { color: colors.tint }]}>Bienvenido</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Inicia sesión para acceder a tu cuenta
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

          <Input
            label="Contraseña"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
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

          <Pressable
            hitSlop={8}
            onPress={() => router.push({ pathname: '/(auth)/forgot-password', params: { role } })}
            style={styles.forgot}
          >
            <Text style={[styles.forgotLabel, { color: colors.tint }]}>
              ¿Olvidaste tu contraseña?
            </Text>
          </Pressable>

          {login.isError ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#3a1418' : '#fdecee' }]}>
              <Text style={[styles.formError, { color: colors.danger }]}>
                {loginErrorMessage(login.error)}
              </Text>
            </View>
          ) : null}

          <AuroraButton
            onPress={handleSubmit}
            disabled={!email || !password || login.isPending}
            style={styles.submit}
          >
            {login.isPending ? 'Ingresando…' : 'Ingresar'}
          </AuroraButton>
        </View>
      </Animated.View>

      {role === 'client' ? (
        <Animated.View entering={FadeInUp.duration(500).delay(160)} style={styles.register}>
          <Pressable hitSlop={8} onPress={() => router.push('/(auth)/register')}>
            <Text style={[styles.registerText, { color: colors.textSecondary }]}>
              ¿Nuevo en ICN?{' '}
              <Text style={[styles.registerLink, { color: colors.tint }]}>Crea tu cuenta</Text>
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 20, marginBottom: 40, gap: 10 },
  logo: { width: 117, height: 74, marginBottom: 6 },
  title: { fontSize: 24, fontFamily: FontFamily.bold, letterSpacing: 0.2, textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center' },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 22,
    gap: 24,
  },
  form: { gap: 18 },
  forgot: { alignSelf: 'flex-end', marginTop: -6 },
  forgotLabel: { fontSize: 13, fontFamily: FontFamily.semiBold },
  errorBox: { borderRadius: Radius.sm, paddingVertical: 10, paddingHorizontal: 14 },
  formError: { fontSize: 13, fontFamily: FontFamily.medium, textAlign: 'center' },
  submit: { marginTop: 6, alignSelf: 'stretch' },
  register: { alignSelf: 'center', marginTop: 28 },
  registerText: { fontSize: 14, fontFamily: FontFamily.regular },
  registerLink: { fontFamily: FontFamily.bold },
});
