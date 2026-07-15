import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { AppSplashScreen } from '@/components/app-splash-screen';
import { AuroraAlertHost } from '@/components/ui/aurora-alert';
import { OfflineBanner } from '@/components/ui/offline-banner';
import { setupNetworkAwareQueries } from '@/lib/network';
import { queryClient } from '@/lib/query-client';
import { registerPushToken } from '@/lib/push';
import { useSessionStore } from '@/lib/session';

SplashScreen.preventAutoHideAsync();
setupNetworkAwareQueries();

const MIN_SPLASH_MS = 550;

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const hydrate = useSessionStore((s) => s.hydrate);
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const hasUser = useSessionStore((s) => s.user !== null);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isHydrated && hasUser) void registerPushToken();
  }, [isHydrated, hasUser]);

  useEffect(() => {
    if (!fontsLoaded) return;
    SplashScreen.hideAsync();
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  const isReady = isHydrated && minTimeElapsed && fontsLoaded;

  return (
    <KeyboardProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }} />
          <OfflineBanner />
          <AuroraAlertHost />
          {!isReady && <AppSplashScreen />}
        </ThemeProvider>
      </QueryClientProvider>
    </KeyboardProvider>
  );
}
