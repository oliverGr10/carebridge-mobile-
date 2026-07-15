import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { AuroraCard } from '@/components/ui/aurora-card';
import { BackButton } from '@/components/ui/back-button';
import { ErrorState } from '@/components/ui/error-state';
import { Screen } from '@/components/ui/screen';
import { OrderDetailSkeleton } from '@/components/ui/skeleton';
import { appointmentDisplayStatus, StatusBadge } from '@/components/ui/status-badge';
import { FontFamily } from '@/constants/theme';
import {
  staffErrorMessage,
  useAppointment,
  useCancelAppointment,
  useCheckIn,
  useCheckOut,
} from '@/features/staff/hooks';
import { useTheme } from '@/hooks/use-theme';

const dateTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});
const timeFormatter = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'America/Lima',
});

export default function AppointmentDetailScreen() {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: appointment, isPending, isError, refetch } = useAppointment(id);

  const checkIn = useCheckIn();
  const checkOut = useCheckOut();
  const cancelAppointment = useCancelAppointment();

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

  if (isError || !appointment) {
    return (
      <Screen>
        <BackButton />
        <ErrorState message="No se pudo cargar esta cita." onRetry={refetch} />
      </Screen>
    );
  }

  const status = appointmentDisplayStatus(appointment);

  const handleCheckIn = () => {
    AuroraAlert.alert('Confirmar llegada', `¿Confirmas que estás iniciando la atención de ${appointment.patient_name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: () =>
          checkIn.mutate(appointment.id, {
            onError: (error) => AuroraAlert.alert('No se pudo registrar', staffErrorMessage(error)),
          }),
      },
    ]);
  };

  const handleCheckOut = () => {
    AuroraAlert.alert('Confirmar salida', `¿Confirmas que terminaste la atención de ${appointment.patient_name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: () =>
          checkOut.mutate(appointment.id, {
            onError: (error) => AuroraAlert.alert('No se pudo registrar', staffErrorMessage(error)),
          }),
      },
    ]);
  };

  const handleCancel = () => {
    AuroraAlert.alert(
      'Cancelar cita',
      `¿Seguro que quieres cancelar la atención de ${appointment.patient_name}? Esta acción no se puede deshacer.`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Sí, cancelar',
          style: 'destructive',
          onPress: () =>
            cancelAppointment.mutate(appointment.id, {
              onError: (error) => AuroraAlert.alert('No se pudo cancelar', staffErrorMessage(error)),
            }),
        },
      ],
    );
  };

  const openInMaps = () => {
    Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(appointment.address)}`);
  };

  const showFooterAction = !appointment.check_in_at || !appointment.check_out_at;
  const canCancel = appointment.status !== 'completado' && appointment.status !== 'cancelado';

  return (
    <View style={styles.root}>
      <Screen>
        <BackButton />

        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{appointment.patient_name}</Text>
          <StatusBadge {...status} />
        </View>

        <AuroraCard style={{ gap: 10, marginTop: 20 }}>
          <Row icon="business-outline" colors={colors} label={appointment.client_name} />
          <Pressable
            onPress={openInMaps}
            accessibilityRole="button"
            accessibilityLabel={`Abrir ${appointment.address} en Maps`}
            style={styles.row}
          >
            <Ionicons name="navigate-outline" size={16} color={colors.tint} />
            <Text style={[styles.rowLabel, styles.rowLink, { color: colors.tint }]} numberOfLines={2}>
              {appointment.address}
            </Text>
          </Pressable>
          <Row icon="calendar-outline" colors={colors} label={dateTimeFormatter.format(new Date(appointment.scheduled_at))} />
          {appointment.substance_name ? (
            <Row
              icon="medical-outline"
              colors={colors}
              label={
                appointment.frequency
                  ? `${appointment.substance_name} — ${appointment.frequency}`
                  : appointment.substance_name
              }
            />
          ) : null}
        </AuroraCard>

        <AuroraCard style={{ gap: 12, marginTop: 16 }}>
          {appointment.check_in_at || appointment.check_out_at ? (
            <View style={[styles.visitRow, { borderColor: colors.backgroundSelected }]}>
              <VisitStat
                icon="log-in-outline"
                label="Llegada"
                value={appointment.check_in_at ? timeFormatter.format(new Date(appointment.check_in_at)) : '—'}
                colors={colors}
              />
              <View style={[styles.visitDivider, { backgroundColor: colors.backgroundSelected }]} />
              <VisitStat
                icon="log-out-outline"
                label="Salida"
                value={appointment.check_out_at ? timeFormatter.format(new Date(appointment.check_out_at)) : '—'}
                colors={colors}
              />
            </View>
          ) : (
            <Text style={{ color: colors.textSecondary, fontFamily: FontFamily.regular, fontSize: 13 }}>
              Aún no registras llegada a esta cita.
            </Text>
          )}

          {appointment.check_in_at && appointment.check_out_at ? (
            appointment.rating ? (
              <View style={{ gap: 6 }}>
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Calificación del cliente</Text>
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
              <Text style={{ color: colors.textSecondary, fontFamily: FontFamily.regular, fontSize: 13 }}>
                Servicio completado. Esperando la calificación del cliente.
              </Text>
            )
          ) : null}
        </AuroraCard>

        {showFooterAction ? <View style={{ height: canCancel ? 130 : 88 }} /> : null}
      </Screen>

      {showFooterAction ? (
        <View
          style={[
            styles.footer,
            { backgroundColor: colors.backgroundElement, paddingBottom: insets.bottom + 14 },
          ]}
        >
          {!appointment.check_in_at ? (
            <AuroraButton onPress={handleCheckIn} disabled={checkIn.isPending} style={styles.footerButton}>
              {checkIn.isPending ? 'Registrando…' : 'Registrar llegada'}
            </AuroraButton>
          ) : (
            <AuroraButton onPress={handleCheckOut} disabled={checkOut.isPending} style={styles.footerButton}>
              {checkOut.isPending ? 'Registrando…' : 'Registrar salida'}
            </AuroraButton>
          )}
          {canCancel ? (
            <Pressable onPress={handleCancel} disabled={cancelAppointment.isPending} style={styles.cancelLink}>
              <Text style={[styles.cancelLinkLabel, { color: colors.danger }]}>
                {cancelAppointment.isPending ? 'Cancelando…' : 'Cancelar cita'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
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

function Row({
  icon,
  label,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  colors: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={16} color={colors.textSecondary} />
      <Text style={[styles.rowLabel, { color: colors.text }]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 20, fontFamily: FontFamily.bold, flexShrink: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  rowLabel: { fontSize: 14, fontFamily: FontFamily.regular, flexShrink: 1 },
  rowLink: { fontFamily: FontFamily.semiBold, textDecorationLine: 'underline' },
  sectionLabel: { fontSize: 12, fontFamily: FontFamily.semiBold, textTransform: 'uppercase', letterSpacing: 0.4 },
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
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 14,
    shadowColor: '#0b161b',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  footerButton: { alignSelf: 'stretch' },
  cancelLink: { alignItems: 'center', paddingTop: 12 },
  cancelLinkLabel: { fontSize: 14, fontFamily: FontFamily.semiBold },
});
