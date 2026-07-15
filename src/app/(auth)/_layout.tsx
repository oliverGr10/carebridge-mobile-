import { Redirect, Stack } from 'expo-router';

import { useSessionStore } from '@/lib/session';

export default function AuthLayout() {
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const accessToken = useSessionStore((s) => s.accessToken);
  const role = useSessionStore((s) => s.user?.role);

  if (!isHydrated) return null;
  // Ya autenticado: no debe poder volver a login/registro (ej. con el botón atrás).
  if (accessToken) return <Redirect href={role === 'staff' ? '/(staff)/(tabs)' : '/(client)/(tabs)'} />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
