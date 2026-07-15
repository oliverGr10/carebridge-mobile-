import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors, FontFamily, Radius } from '@/constants/theme';
import type { AppointmentStatus, OrderStatus } from '@/features/orders/api';

type AppointmentLike = {
  status: AppointmentStatus;
  check_in_at: string | null;
  check_out_at: string | null;
};

export type Tone = 'neutral' | 'info' | 'success' | 'danger';

const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  pendiente: { label: 'Buscando personal', tone: 'neutral' },
  pendiente_asignar_manualmente: { label: 'Buscando personal', tone: 'neutral' },
  asignado: { label: 'Asignado', tone: 'info' },
  completado: { label: 'Completado', tone: 'success' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
  rechazado: { label: 'Rechazado', tone: 'danger' },
};

export function appointmentDisplayStatus(appointment: AppointmentLike): { label: string; tone: Tone } {
  if (appointment.status === 'cancelado') return { label: 'Cancelada', tone: 'danger' };
  if (appointment.check_out_at) return { label: 'Completada', tone: 'success' };
  if (appointment.check_in_at) return { label: 'En curso', tone: 'info' };
  return { label: 'Asignada', tone: 'info' };
}

export function orderDisplayStatus(status: OrderStatus) {
  return ORDER_STATUS[status];
}

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const palette: Record<Tone, { bg: string; fg: string }> = {
    neutral: { bg: isDark ? '#132a33' : colors.backgroundSelected, fg: colors.textSecondary },
    info: { bg: isDark ? '#0e3543' : '#e3f3fb', fg: colors.tint },
    success: { bg: isDark ? '#123a2e' : '#e4f7ef', fg: colors.success },
    danger: { bg: isDark ? '#3a1418' : '#fdecee', fg: colors.danger },
  };

  const { bg, fg } = palette[tone];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  label: { fontSize: 12, fontFamily: FontFamily.semiBold },
});
