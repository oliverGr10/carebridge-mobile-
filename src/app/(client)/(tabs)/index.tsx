import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { AuroraCard } from '@/components/ui/aurora-card';
import { BannerCarousel } from '@/components/ui/banner-carousel';
import { NotificationBell } from '@/components/ui/notification-bell';
import { Screen } from '@/components/ui/screen';
import { OrderCardSkeleton } from '@/components/ui/skeleton';
import { orderDisplayStatus, StatusBadge } from '@/components/ui/status-badge';
import { Brand, FontFamily, Radius } from '@/constants/theme';
import { useNextOrder, useOrders } from '@/features/orders/hooks';
import { usePatients } from '@/features/patients/hooks';
import { useProfile } from '@/features/profile/hooks';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/lib/session';

const dateFormatter = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Lima',
});
const timeFormatter = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});
const yearMonthFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: '2-digit',
});

const NON_SPEND_STATUSES = new Set(['cancelado', 'rechazado']);

export default function ClientHomeScreen() {
  const colors = useTheme();
  const user = useSessionStore((s) => s.user);
  const { next, isPending } = useNextOrder();
  const { data: ordersData } = useOrders();
  const { data: patients } = usePatients();
  const { data: profile } = useProfile();

  const thisMonth = yearMonthFormatter.format(new Date());
  const ordersThisMonth = (ordersData?.items ?? []).filter(
    (o) => yearMonthFormatter.format(new Date(o.created_at)) === thisMonth,
  );
  const spentThisMonth = ordersThisMonth
    .filter((o) => !NON_SPEND_STATUSES.has(o.status))
    .reduce((sum, o) => sum + o.total, 0);

  const firstName = user?.name?.split(' ')[0] ?? 'cliente';

  return (
    <Screen tabBarInset>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.header}>
        <Pressable
          onPress={() => router.push('/(client)/(tabs)/profile')}
          accessibilityRole="button"
          accessibilityLabel="Ir a mi perfil"
          style={[styles.avatar, { backgroundColor: colors.tint }]}
        >
          {profile?.photo_url ? (
            <Image source={{ uri: profile.photo_url }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Ionicons name="person" size={20} color="#ffffff" />
          )}
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.greeting, { color: colors.text }]}>Hola, {firstName} 👋</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Bienvenido de vuelta</Text>
        </View>
        <NotificationBell onPress={() => router.push('/(client)/notifications')} />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(450).delay(30)}>
        <BannerCarousel />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(500).delay(60)}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Próxima cita</Text>

        {isPending ? (
          <OrderCardSkeleton />
        ) : next ? (
          <AuroraCard
            onPress={() => router.push({ pathname: '/(client)/order/[id]', params: { id: next.id } })}
            style={{ gap: 14 }}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.orderTitle, { color: colors.text }]} numberOfLines={1}>
                {next.service_type_name}
              </Text>
              <StatusBadge {...orderDisplayStatus(next.status)} />
            </View>

            {next.next_appointment_at ? (
              <View style={[styles.dateChip, { backgroundColor: colors.backgroundSelected }]}>
                <View style={[styles.dateChipIcon, { backgroundColor: colors.tint }]}>
                  <Ionicons name="calendar" size={14} color="#ffffff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dateChipDay, { color: colors.text }]}>
                    {capitalize(dateFormatter.format(new Date(next.next_appointment_at)))}
                  </Text>
                  <Text style={[styles.dateChipTime, { color: colors.tint }]}>
                    {timeFormatter.format(new Date(next.next_appointment_at))}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                Estamos buscando personal disponible para tu servicio.
              </Text>
            )}

            <View style={[styles.metaGroup, { borderTopColor: colors.backgroundSelected }]}>
              <View style={styles.row}>
                <Ionicons name="person-outline" size={15} color={colors.textSecondary} />
                <Text style={[styles.meta, { color: colors.textSecondary }]}>{next.patient_name}</Text>
              </View>

              {next.assigned_staff_names[0] ? (
                <View style={styles.row}>
                  <Ionicons name="medkit-outline" size={15} color={colors.textSecondary} />
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    {next.assigned_staff_names[0]}
                  </Text>
                </View>
              ) : null}

              <View style={styles.row}>
                <Ionicons name="location-outline" size={15} color={colors.textSecondary} />
                <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
                  {next.address}
                </Text>
              </View>
            </View>
          </AuroraCard>
        ) : (
          <AuroraCard style={{ gap: 8 }}>
            <Text style={[styles.orderTitle, { color: colors.text }]}>No tienes servicios programados</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Pide un nuevo servicio y te avisaremos apenas asignemos personal.
            </Text>
          </AuroraCard>
        )}
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(500).delay(120)} style={styles.quickAccessWrap}>
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Resumen del mes</Text>
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.tint }]}>{ordersThisMonth.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Servicios</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.tint }]}>{patients?.length ?? 0}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pacientes</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.tint }]} numberOfLines={1} adjustsFontSizeToFit>
              S/ {spentThisMonth.toFixed(0)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Gastado</Text>
          </View>
        </View>
      </Animated.View>
    </Screen>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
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
  sectionLabel: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 10,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  orderTitle: { fontSize: 18, fontFamily: FontFamily.bold, flexShrink: 1 },
  meta: { fontSize: 14, fontFamily: FontFamily.regular, flexShrink: 1 },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: Radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dateChipIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipDay: { fontSize: 14, fontFamily: FontFamily.semiBold },
  dateChipTime: { fontSize: 15, fontFamily: FontFamily.bold, marginTop: 1 },
  metaGroup: { gap: 10, borderTopWidth: 1, paddingTop: 12 },
  quickAccessWrap: { marginTop: 28 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 20,
    paddingHorizontal: 8,
    gap: 5,
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  statValue: { fontSize: 24, fontFamily: FontFamily.bold, letterSpacing: -0.3 },
  statLabel: { fontSize: 12, fontFamily: FontFamily.medium },
});
