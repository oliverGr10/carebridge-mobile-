import { Redirect, Stack } from 'expo-router';

import { useSessionStore } from '@/lib/session';

export default function StaffLayout() {
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const accessToken = useSessionStore((s) => s.accessToken);
  const role = useSessionStore((s) => s.user?.role);

  if (!isHydrated) return null;
  if (!accessToken) return <Redirect href="/(auth)/login" />;
  if (role === 'client') return <Redirect href="/(client)/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
