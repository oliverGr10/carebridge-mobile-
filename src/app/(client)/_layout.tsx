import { Redirect, Stack } from 'expo-router';

import { useSessionStore } from '@/lib/session';

export default function ClientLayout() {
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const accessToken = useSessionStore((s) => s.accessToken);
  const role = useSessionStore((s) => s.user?.role);

  if (!isHydrated) return null;
  if (!accessToken) return <Redirect href="/(auth)/login" />;
  if (role === 'staff') return <Redirect href="/(staff)/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
