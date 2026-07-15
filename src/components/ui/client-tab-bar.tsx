import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs';
import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Brand, Colors, FontFamily, Gradients } from '@/constants/theme';

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
  index: { active: 'home', inactive: 'home-outline', label: 'Inicio' },
  patients: { active: 'people', inactive: 'people-outline', label: 'Pacientes' },
  orders: { active: 'medkit', inactive: 'medkit-outline', label: 'Servicios' },
  profile: { active: 'person', inactive: 'person-outline', label: 'Perfil' },
};

const BAR_HEIGHT = 64;
const FAB_SIZE = 48;
const FAB_RADIUS = FAB_SIZE / 2;
const NOTCH_GAP = 5;
const NOTCH_RADIUS = FAB_RADIUS + NOTCH_GAP;
const NOTCH_BLEND = 14;
const CORNER_RADIUS = 24;

function buildBarPath(width: number, height: number) {
  const cx = width / 2;
  const r = NOTCH_RADIUS;

  return `
    M0,${CORNER_RADIUS}
    Q0,0 ${CORNER_RADIUS},0
    L${cx - r - NOTCH_BLEND},0
    C${cx - NOTCH_BLEND},0 ${cx - r},${r} ${cx},${r}
    C${cx + r},${r} ${cx + NOTCH_BLEND},0 ${cx + r + NOTCH_BLEND},0
    L${width - CORNER_RADIUS},0
    Q${width},0 ${width},${CORNER_RADIUS}
    L${width},${height}
    L0,${height}
    Z
  `;
}

export function ClientTabBar({ state, navigation }: BottomTabBarProps) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);

  const routes = state.routes;
  const midpoint = Math.ceil(routes.length / 2);
  const leftRoutes = routes.slice(0, midpoint);
  const rightRoutes = routes.slice(midpoint);

  const onBarLayout = (event: LayoutChangeEvent) => setBarWidth(event.nativeEvent.layout.width);

  const renderTab = (route: (typeof routes)[number], index: number) => {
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
  };

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom || 12 }]}>
      <View onLayout={onBarLayout} style={styles.barShadowWrap}>
        {barWidth > 0 ? (
          <Svg width={barWidth} height={BAR_HEIGHT} style={StyleSheet.absoluteFill}>
            <Path d={buildBarPath(barWidth, BAR_HEIGHT)} fill={colors.backgroundElement} />
          </Svg>
        ) : null}
        <View style={styles.bar}>
          <View style={styles.side}>{leftRoutes.map((route, i) => renderTab(route, i))}</View>
          <View style={styles.notchSpacer} />
          <View style={styles.side}>
            {rightRoutes.map((route, i) => renderTab(route, i + midpoint))}
          </View>
        </View>
      </View>

      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/(client)/new-order');
        }}
        accessibilityRole="button"
        accessibilityLabel="Nuevo servicio"
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <LinearGradient
          colors={Gradients.brand as unknown as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabFill}
        >
          <Ionicons name="add" size={20} color="#ffffff" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  barShadowWrap: {
    width: '100%',
    height: BAR_HEIGHT,
    shadowColor: '#0b161b',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: '100%',
    height: BAR_HEIGHT,
    paddingBottom: 6,
  },
  side: { flex: 1, flexDirection: 'row' },
  notchSpacer: { width: NOTCH_RADIUS * 2 + 16 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLabel: { fontSize: 11, fontFamily: FontFamily.semiBold },
  fab: {
    position: 'absolute',
    top: -FAB_RADIUS,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.42,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
    borderBottomWidth: 3,
    borderBottomColor: Brand.blueDark,
  },
  fabPressed: {
    transform: [{ translateY: 2 }],
    shadowOpacity: 0.15,
    borderBottomWidth: 0,
  },
  fabFill: {
    flex: 1,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
