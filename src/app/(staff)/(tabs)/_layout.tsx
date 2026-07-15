import { Tabs } from 'expo-router';

import { StaffTabBar } from '@/components/ui/staff-tab-bar';

export default function StaffTabsLayout() {
  return (
    <Tabs tabBar={(props) => <StaffTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Agenda' }} />
      <Tabs.Screen name="availability" options={{ title: 'Disponible' }} />
      <Tabs.Screen name="payroll" options={{ title: 'Planilla' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
