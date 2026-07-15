import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';

import { Colors, FontFamily, Radius } from '@/constants/theme';

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
  index: { active: 'calendar', inactive: 'calendar-outline', label: 'Agenda' },
  availability: { active: 'time', inactive: 'time-outline', label: 'Disponible' },
  payroll: { active: 'cash', inactive: 'cash-outline', label: 'Planilla' },
  profile: { active: 'person', inactive: 'person-outline', label: 'Perfil' },
};


export function StaffTabBar({ state, navigation }: BottomTabBarProps) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom || 12 }]}>
      <View style={[styles.bar, { backgroundColor: colors.backgroundElement }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_ICONS[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline', label: route.name };

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              Haptics.selectionAsync();
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              style={styles.tab}
            >
              <Ionicons
                name={focused ? meta.active : meta.inactive}
                size={22}
                color={focused ? colors.tint : colors.textSecondary}
              />
              <Text style={[styles.tabLabel, { color: focused ? colors.tint : colors.textSecondary }]}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const BAR_HEIGHT = 64;

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    width: '100%',
    height: BAR_HEIGHT,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    shadowColor: '#0b161b',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLabel: { fontSize: 11, fontFamily: FontFamily.semiBold },
});
