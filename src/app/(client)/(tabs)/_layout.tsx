import { Tabs } from 'expo-router';

import { ClientTabBar } from '@/components/ui/client-tab-bar';

export default function ClientTabsLayout() {
  return (
    <Tabs tabBar={(props) => <ClientTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="patients" options={{ title: 'Pacientes' }} />
      <Tabs.Screen name="orders" options={{ title: 'Servicios' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
