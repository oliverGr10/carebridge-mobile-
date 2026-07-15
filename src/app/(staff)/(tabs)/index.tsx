import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { AuroraCard } from '@/components/ui/aurora-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { NotificationBell } from '@/components/ui/notification-bell';
import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { OrderCardSkeleton, SkeletonList } from '@/components/ui/skeleton';
import { appointmentDisplayStatus, StatusBadge } from '@/components/ui/status-badge';
import { FontFamily, Radius } from '@/constants/theme';
import { useMyAppointments, useStaffProfile } from '@/features/staff/hooks';
import { useManualRefresh } from '@/hooks/use-manual-refresh';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/lib/session';

type ViewMode = 'hoy' | 'semana';

const VIEW_OPTIONS: { label: string; value: ViewMode }[] = [
  { label: 'Hoy', value: 'hoy' },
  { label: 'Esta semana', value: 'semana' },
];

const timeFormatter = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});
const dayFormatter = new Intl.DateTimeFormat('es-PE', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  timeZone: 'America/Lima',
});

const limaISODateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function toISODate(date: Date) {
  return limaISODateFormatter.format(date);
}

function getRange(mode: ViewMode) {
  const today = new Date();
  if (mode === 'hoy') {
    const iso = toISODate(today);
    return { date_from: iso, date_to: iso };
  }
  const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay(); // lunes=1..domingo=7
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { date_from: toISODate(monday), date_to: toISODate(sunday) };
}

export default function AgendaScreen() {
  const colors = useTheme();
  const user = useSessionStore((s) => s.user);
  const { data: profile } = useStaffProfile();
  const [mode, setMode] = useState<ViewMode>('hoy');

  const range = getRange(mode);
  const { data: appointments, isPending, isError, refetch } = useMyAppointments(range);
  const { refreshing, onRefresh } = useManualRefresh(refetch);

  const sorted = [...(appointments ?? [])].sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const firstName = user?.name?.split(' ')[0] ?? 'enfermera';

  return (
    <Screen tabBarInset onRefresh={onRefresh} refreshing={refreshing}>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.header}>
        <Pressable
          onPress={() => router.push('/(staff)/(tabs)/profile')}
          accessibilityRole="button"
          accessibilityLabel="Ir a mi perfil"
          style={[styles.avatar, { backgroundColor: colors.tint }]}
        >
          {profile?.photo_url ? (
            <Image source={{ uri: profile.photo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Ionicons name="medkit" size={20} color="#ffffff" />
          )}
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.greeting, { color: colors.text }]}>Hola, {firstName} 👋</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Tu agenda de atención</Text>
        </View>
        <NotificationBell onPress={() => router.push('/(staff)/notifications')} />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(500).delay(60)}>
        <SegmentedControl options={VIEW_OPTIONS} value={mode} onChange={setMode} trackColor={colors.backgroundSelected} />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(500).delay(120)} style={{ marginTop: 20, gap: 14 }}>
        {isPending ? (
          <SkeletonList render={() => <OrderCardSkeleton />} count={3} />
        ) : isError ? (
          <ErrorState message="No se pudo cargar tu agenda." onRetry={refetch} />
        ) : sorted.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title={mode === 'hoy' ? 'No tienes citas hoy' : 'No tienes citas esta semana'}
            subtitle={mode === 'hoy' ? 'Revisa si tienes algo programado más adelante.' : undefined}
            actionLabel={mode === 'hoy' ? 'Ver la semana' : undefined}
            onAction={mode === 'hoy' ? () => setMode('semana') : undefined}
          />
        ) : (
          sorted.map((appointment) => {
            const status = appointmentDisplayStatus(appointment);
            return (
              <AuroraCard
                key={appointment.id}
                onPress={() => router.push({ pathname: '/(staff)/appointment/[id]', params: { id: appointment.id } })}
                style={{ gap: 10 }}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.patientName, { color: colors.text }]}>{appointment.patient_name}</Text>
                  <StatusBadge {...status} />
                </View>
                <View style={styles.row}>
                  <Ionicons name="calendar-outline" size={16} color={colors.tint} />
                  <Text style={[styles.meta, { color: colors.text }]}>
                    {mode === 'semana' ? `${dayFormatter.format(new Date(appointment.scheduled_at))} · ` : ''}
                    {timeFormatter.format(new Date(appointment.scheduled_at))}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>{appointment.client_name}</Text>
                </View>
                <View style={styles.row}>
                  <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
                    {appointment.address}
                  </Text>
                </View>
              </AuroraCard>
            );
          })
        )}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerText: { flex: 1, marginLeft: 12 },
  greeting: { fontSize: 22, fontFamily: FontFamily.bold },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, marginTop: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  patientName: { fontSize: 16, fontFamily: FontFamily.bold, flexShrink: 1 },
  meta: { fontSize: 14, fontFamily: FontFamily.regular, flexShrink: 1 },
});
