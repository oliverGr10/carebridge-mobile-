import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { AuroraCard } from '@/components/ui/aurora-card';
import { BackButton } from '@/components/ui/back-button';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { OrderDetailSkeleton } from '@/components/ui/skeleton';
import { appointmentDisplayStatus, orderDisplayStatus, StatusBadge } from '@/components/ui/status-badge';
import { FontFamily, Radius } from '@/constants/theme';
import type { Appointment } from '@/features/orders/api';
import { orderErrorMessage, useCancelOrder, useOrder, useRateAppointment } from '@/features/orders/hooks';
import { useTheme } from '@/hooks/use-theme';

const dateTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});

function formatDateTime(iso: string) {
  return dateTimeFormatter.format(new Date(iso));
}

export default function OrderDetailScreen() {
  const colors = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isPending, isError, refetch } = useOrder(id);
  const cancelOrder = useCancelOrder();

  const confirmCancel = () => {
    AuroraAlert.alert('Cancelar servicio', '¿Seguro que quieres cancelar este servicio?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: () =>
          cancelOrder.mutate(id, {
            onError: (error) => AuroraAlert.alert('No se pudo cancelar', orderErrorMessage(error)),
          }),
      },
    ]);
  };

  if (isPending) {
    return (
      <Screen>
        <BackButton />
        <View style={{ marginTop: 20 }}>
          <OrderDetailSkeleton />
        </View>
      </Screen>
    );
  }

  if (isError || !order) {
    return (
      <Screen>
        <BackButton />
        <ErrorState message="No se pudo cargar esta orden." onRetry={refetch} />
      </Screen>
    );
  }

  const appointments = (order.appointments ?? []).filter((a) => a.status !== 'cancelado');
  const mainAppointment = appointments[0];
  const status = mainAppointment ? appointmentDisplayStatus(mainAppointment) : orderDisplayStatus(order.status);

  const hasStarted = (order.appointments ?? []).some((a) => a.check_in_at);
  const canCancel = order.status !== 'cancelado' && order.status !== 'rechazado' && !hasStarted;

  return (
    <Screen>
      <BackButton />

      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{order.service_type_name}</Text>
        <StatusBadge {...status} />
      </View>
      <Text style={[styles.orderNumber, { color: colors.textSecondary }]}>Orden #{order.order_number}</Text>

      <AuroraCard style={{ gap: 10, marginTop: 20 }}>
        <Row icon="person-outline" colors={colors} label={order.patient_name} />
        <Row icon="location-outline" colors={colors} label={order.address} />
        <Row icon="cash-outline" colors={colors} label={`S/ ${order.total.toFixed(2)}`} />
      </AuroraCard>

      {mainAppointment ? (
        <AppointmentSection appointment={mainAppointment} orderId={order.id} />
      ) : (
        <AuroraCard style={{ marginTop: 16 }}>
          <Text style={{ color: colors.textSecondary, fontFamily: FontFamily.regular, fontSize: 14 }}>
            Estamos buscando personal disponible para tu servicio.
          </Text>
        </AuroraCard>
      )}

      {order.status_history && order.status_history.length > 0 ? (
        <View style={{ marginTop: 16 }}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Historial</Text>
          <AuroraCard style={{ marginTop: 10, gap: 0 }}>
            {order.status_history.map((entry, index) => (
              <View key={`${entry.created_at}-${index}`} style={styles.timelineRow}>
                <View style={styles.timelineMarkerColumn}>
                  <View style={[styles.timelineDot, { backgroundColor: colors.tint }]} />
                  {index < order.status_history!.length - 1 ? (
                    <View style={[styles.timelineLine, { backgroundColor: colors.backgroundSelected }]} />
                  ) : null}
                </View>
                <View
                  style={[
                    styles.timelineContent,
                    index === order.status_history!.length - 1 && { paddingBottom: 0 },
                  ]}
                >
                  <Text style={[styles.timelineStatus, { color: colors.text }]}>
                    {orderDisplayStatus(entry.new_status).label}
                  </Text>
                  <Text style={[styles.timelineDate, { color: colors.textSecondary }]}>
                    {formatDateTime(entry.created_at)}
                  </Text>
                  {entry.reason ? (
                    <Text style={[styles.timelineReason, { color: colors.textSecondary }]}>{entry.reason}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </AuroraCard>
        </View>
      ) : null}

      {canCancel ? (
        <AuroraButton
          variant="secondary"
          onPress={confirmCancel}
          disabled={cancelOrder.isPending}
          style={{ marginTop: 24, marginBottom: 24, alignSelf: 'stretch' }}
        >
          {cancelOrder.isPending ? 'Cancelando…' : 'Cancelar servicio'}
        </AuroraButton>
      ) : null}
    </Screen>
  );
}

function Row({ icon, label, colors }: { icon: keyof typeof Ionicons.glyphMap; label: string; colors: ReturnType<typeof useTheme> }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={16} color={colors.textSecondary} />
      <Text style={[styles.rowLabel, { color: colors.text }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

function VisitStat({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.visitStat}>
      <View style={styles.visitStatHeader}>
        <Ionicons name={icon} size={14} color={colors.tint} />
        <Text style={[styles.visitStatLabel, { color: colors.textSecondary }]}>{label}</Text>
      </View>
      <Text style={[styles.visitStatValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

function AppointmentSection({ appointment, orderId }: { appointment: Appointment; orderId: string }) {
  const colors = useTheme();
  const rateAppointment = useRateAppointment(orderId);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const isCompleted = Boolean(appointment.check_out_at);
  const alreadyRated = appointment.rating !== null;

  return (
    <AuroraCard style={{ gap: 14, marginTop: 16 }}>
      <View style={styles.staffRow}>
        <View style={[styles.staffAvatar, { backgroundColor: colors.backgroundSelected }]}>
          {appointment.staff_photo_url ? (
            <Image source={{ uri: appointment.staff_photo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Ionicons name="medkit" size={20} color={colors.tint} />
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Enfermera / técnico asignado</Text>
          <Text style={[styles.staffName, { color: colors.text }]}>{appointment.staff_name}</Text>
        </View>
      </View>

      <Row icon="calendar-outline" colors={colors} label={formatDateTime(appointment.scheduled_at)} />

      {appointment.check_in_at || appointment.check_out_at ? (
        <View style={[styles.visitRow, { borderColor: colors.backgroundSelected }]}>
          <VisitStat
            icon="log-in-outline"
            label="Llegada"
            value={appointment.check_in_at ? formatDateTime(appointment.check_in_at) : '—'}
            colors={colors}
          />
          <View style={[styles.visitDivider, { backgroundColor: colors.backgroundSelected }]} />
          <VisitStat
            icon="log-out-outline"
            label="Salida"
            value={appointment.check_out_at ? formatDateTime(appointment.check_out_at) : '—'}
            colors={colors}
          />
        </View>
      ) : null}

      {isCompleted ? (
        alreadyRated ? (
          <View style={{ gap: 6, marginTop: 6 }}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Tu calificación</Text>
            <View style={styles.starsRow} accessibilityLabel={`${appointment.rating ?? 0} de 5 estrellas`}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Ionicons
                  key={value}
                  name={value <= (appointment.rating ?? 0) ? 'star' : 'star-outline'}
                  size={20}
                  color={colors.tint}
                />
              ))}
            </View>
            {appointment.rating_comment ? (
              <Text style={{ color: colors.textSecondary, fontFamily: FontFamily.regular, fontSize: 13 }}>
                {appointment.rating_comment}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: 10, marginTop: 6 }}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Califica tu atención</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Pressable
                  key={value}
                  hitSlop={6}
                  onPress={() => setRating(value)}
                  accessibilityRole="button"
                  accessibilityLabel={`${value} de 5 estrellas`}
                  accessibilityState={{ selected: value <= rating }}
                >
                  <Ionicons name={value <= rating ? 'star' : 'star-outline'} size={28} color={colors.tint} />
                </Pressable>
              ))}
            </View>
            <Input label="Comentario (opcional)" value={comment} onChangeText={setComment} multiline />
            <AuroraButton
              disabled={rating === 0 || rateAppointment.isPending}
              onPress={() =>
                rateAppointment.mutate({ appointmentId: appointment.id, rating, comment: comment.trim() || undefined })
              }
            >
              {rateAppointment.isPending ? 'Enviando…' : 'Enviar calificación'}
            </AuroraButton>
          </View>
        )
      ) : null}
    </AuroraCard>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: { fontSize: 20, fontFamily: FontFamily.bold, flexShrink: 1 },
  orderNumber: { fontSize: 13, fontFamily: FontFamily.medium, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowLabel: { fontSize: 14, fontFamily: FontFamily.regular, flexShrink: 1 },
  sectionLabel: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  staffRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  staffAvatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  staffName: { fontSize: 16, fontFamily: FontFamily.bold, marginTop: 2 },
  visitRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  visitStat: { flex: 1, gap: 4 },
  visitStatHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  visitStatLabel: {
    fontSize: 11,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  visitStatValue: { fontSize: 14, fontFamily: FontFamily.semiBold },
  visitDivider: { width: 1, marginHorizontal: 14 },
  starsRow: { flexDirection: 'row', gap: 6 },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineMarkerColumn: { alignItems: 'center', width: 12 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  timelineLine: { width: 2, flex: 1, marginTop: 2 },
  timelineContent: { flex: 1, paddingBottom: 18 },
  timelineStatus: { fontSize: 14, fontFamily: FontFamily.semiBold },
  timelineDate: { fontSize: 12, fontFamily: FontFamily.regular, marginTop: 2 },
  timelineReason: { fontSize: 12, fontFamily: FontFamily.regular, marginTop: 2 },
});
