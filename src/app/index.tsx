import { Redirect } from 'expo-router';

import { useSessionStore } from '@/lib/session';

export default function Index() {
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const accessToken = useSessionStore((s) => s.accessToken);
  const role = useSessionStore((s) => s.user?.role);

  if (!isHydrated) return null;
  if (!accessToken) return <Redirect href="/(auth)/login" />;
  return <Redirect href={role === 'staff' ? '/(staff)/(tabs)' : '/(client)/(tabs)'} />;
}
