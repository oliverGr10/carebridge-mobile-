import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { AuroraCard } from '@/components/ui/aurora-card';
import { Screen } from '@/components/ui/screen';
import { DayRowSkeleton, SkeletonList } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { FontFamily, Radius } from '@/constants/theme';
import type { ShiftType } from '@/features/staff/api';
import { useCreateAvailability, useDeleteAvailability, useMyAvailability } from '@/features/staff/hooks';
import { useTheme } from '@/hooks/use-theme';

const SIMPLE_SHIFTS: { label: string; value: ShiftType }[] = [
  { label: 'Mañana', value: 'manana' },
  { label: 'Tarde', value: 'tarde' },
  { label: 'Noche', value: 'noche' },
];
const COMBO_SHIFTS: { label: string; value: ShiftType }[] = [
  { label: 'Mañana y tarde', value: 'manana_tarde' },
  { label: 'Tarde y noche', value: 'tarde_noche' },
  { label: 'Noche y mañana', value: 'noche_manana' },
  { label: 'Mañana, tarde y noche', value: 'manana_tarde_noche' },
];
const NO_DISPONIBLE: ShiftType = 'no_disponible';

const SHIFT_LABELS: Record<ShiftType, string> = {
  manana: 'Mañana',
  tarde: 'Tarde',
  noche: 'Noche',
  manana_tarde: 'Mañana y tarde',
  tarde_noche: 'Tarde y noche',
  noche_manana: 'Noche y mañana',
  manana_tarde_noche: 'Mañana, tarde y noche',
  no_disponible: 'No disponible',
};

const monthFormatter = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'America/Lima' });
const weekdayFormatter = new Intl.DateTimeFormat('es-PE', { weekday: 'short', timeZone: 'America/Lima' });

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

function toISODate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function AvailabilityScreen() {
  const colors = useTheme();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [openDay, setOpenDay] = useState<string | null>(null);

  const { data: entries, isPending } = useMyAvailability(year, month);
  const createAvailability = useCreateAvailability();
  const deleteAvailability = useDeleteAvailability();

  const entryByDate = new Map((entries ?? []).map((e) => [e.date, e]));
  const total = daysInMonth(year, month);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
  const today = now.getDate();
  const startDay = isCurrentMonth ? today : 1;

  const goPrevMonth = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
    setOpenDay(null);
  };

  const goNextMonth = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
    setOpenDay(null);
  };

  return (
    <Screen tabBarInset>
      <Text style={[styles.title, { color: colors.text }]}>Mi disponibilidad</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Declara los turnos en los que puedes atender.
      </Text>

      <View style={[styles.monthNav, { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}>
        <Pressable
          onPress={goPrevMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          style={[styles.navButton, { backgroundColor: colors.backgroundSelected }]}
        >
          <Ionicons name="chevron-back" size={18} color={colors.tint} />
        </Pressable>
        <Text style={[styles.monthLabel, { color: colors.text }]}>
          {capitalize(monthFormatter.format(new Date(year, month - 1, 1)))}
        </Text>
        <Pressable
          onPress={goNextMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          style={[styles.navButton, { backgroundColor: colors.backgroundSelected }]}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.tint} />
        </Pressable>
      </View>

      {isPending ? (
        <View style={{ gap: 10, marginTop: 16 }}>
          <SkeletonList count={6} render={() => <DayRowSkeleton />} />
        </View>
      ) : (
        <View style={{ gap: 10, marginTop: 16 }}>
          {Array.from({ length: total - startDay + 1 }, (_, i) => startDay + i).map((day) => {
            const iso = toISODate(year, month, day);
            const entry = entryByDate.get(iso);
            const isOpen = openDay === iso;
            const isToday = isCurrentMonth && day === today;
            const weekday = capitalize(weekdayFormatter.format(new Date(year, month - 1, day)));
            const badge = entry
              ? { label: SHIFT_LABELS[entry.shift].toUpperCase(), tone: entry.shift === 'no_disponible' ? ('danger' as const) : ('info' as const) }
              : { label: 'SIN DECLARAR', tone: 'neutral' as const };

            return (
              <AuroraCard
                key={iso}
                onPress={() => setOpenDay(isOpen ? null : iso)}
                style={[
                  { gap: 12 },
                  isToday && { borderColor: colors.tint, borderWidth: 2, backgroundColor: colors.backgroundSelected },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={styles.row}>
                    <Text style={[styles.dayNumber, { color: isToday ? colors.tint : colors.text }]}>{day}</Text>
                    <Text style={[styles.weekday, { color: colors.textSecondary }]}>
                      {weekday}
                      {isToday ? ' · Hoy' : ''}
                    </Text>
                  </View>
                  <View style={styles.row}>
                    <StatusBadge {...badge} />
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.textSecondary}
                    />
                  </View>
                </View>

                {isOpen ? (
                  <View style={{ gap: 12 }}>
                    <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Selecciona tu turno</Text>

                    <View style={styles.chipGrid}>
                      {[...SIMPLE_SHIFTS, ...COMBO_SHIFTS].map((option) => {
                        const selected = entry?.shift === option.value;
                        return (
                          <Pressable
                            key={option.value}
                            onPress={() => {
                              Haptics.selectionAsync();
                              createAvailability.mutate(
                                { date: iso, shift: option.value },
                                { onSuccess: () => setOpenDay(null) },
                              );
                            }}
                            style={[
                              styles.chip,
                              {
                                backgroundColor: selected ? colors.tint : colors.backgroundSelected,
                                borderColor: selected ? colors.tint : 'transparent',
                              },
                            ]}
                          >
                            <Text style={[styles.chipLabel, { color: selected ? '#ffffff' : colors.text }]}>
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Pressable
                      onPress={() => {
                        Haptics.selectionAsync();
                        createAvailability.mutate(
                          { date: iso, shift: NO_DISPONIBLE },
                          { onSuccess: () => setOpenDay(null) },
                        );
                      }}
                      style={[
                        styles.noDisponibleChip,
                        {
                          backgroundColor: entry?.shift === NO_DISPONIBLE ? colors.danger : (isDark ? '#3a1418' : '#fdecee'),
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipLabel,
                          { color: entry?.shift === NO_DISPONIBLE ? '#ffffff' : colors.danger },
                        ]}
                      >
                        No disponible
                      </Text>
                    </Pressable>

                    {entry ? (
                      <Pressable
                        onPress={() => {
                          Haptics.selectionAsync();
                          deleteAvailability.mutate(entry.id, { onSuccess: () => setOpenDay(null) });
                        }}
                        style={styles.clearButton}
                      >
                        <Text style={[styles.clearLabel, { color: colors.textSecondary }]}>Quitar declaración</Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}
              </AuroraCard>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontFamily: FontFamily.bold, marginTop: 8 },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, marginTop: 4 },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  navButton: { width: 40, height: 40, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { fontSize: 17, fontFamily: FontFamily.bold },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayNumber: { fontSize: 17, fontFamily: FontFamily.bold, width: 24 },
  weekday: { fontSize: 13, fontFamily: FontFamily.medium },
  sectionLabel: {
    fontSize: 11,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  chipLabel: { fontSize: 13, fontFamily: FontFamily.semiBold, textAlign: 'center' },
  noDisponibleChip: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  clearButton: { alignItems: 'center', paddingVertical: 6 },
  clearLabel: { fontSize: 12, fontFamily: FontFamily.semiBold, textDecorationLine: 'underline' },
});
