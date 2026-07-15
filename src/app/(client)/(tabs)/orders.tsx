import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AuroraCard } from '@/components/ui/aurora-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Screen } from '@/components/ui/screen';
import { OrderCardSkeleton, SkeletonList } from '@/components/ui/skeleton';
import { orderDisplayStatus, StatusBadge } from '@/components/ui/status-badge';
import { FontFamily } from '@/constants/theme';
import { useOrders } from '@/features/orders/hooks';
import { useManualRefresh } from '@/hooks/use-manual-refresh';
import { useTheme } from '@/hooks/use-theme';

const dateTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});

export default function OrdersScreen() {
  const colors = useTheme();
  const { data, isPending, isError, refetch } = useOrders();
  const { refreshing, onRefresh } = useManualRefresh(refetch);
  const orders = data?.items ?? [];

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mis servicios</Text>
      </View>

      {isPending ? (
        <View style={{ gap: 14, marginTop: 20 }}>
          <SkeletonList render={() => <OrderCardSkeleton />} count={3} />
        </View>
      ) : isError ? (
        <ErrorState message="No se pudo cargar tus servicios." onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon="medkit-outline"
          title="Aún no tienes servicios"
          subtitle="Cuando pidas uno, aparecerá aquí con su estado en vivo."
          actionLabel="Pedir un servicio"
          onAction={() => router.push('/(client)/new-order')}
        />
      ) : (
        <View style={{ gap: 14, marginTop: 20 }}>
          {orders.map((order) => {
            const status = orderDisplayStatus(order.status);
            return (
              <AuroraCard
                key={order.id}
                onPress={() => router.push({ pathname: '/(client)/order/[id]', params: { id: order.id } })}
                style={{ gap: 10 }}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.orderTitle, { color: colors.text }]}>
                    {order.service_type_name}
                  </Text>
                  <StatusBadge {...status} />
                </View>
                <View style={styles.row}>
                  <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>{order.patient_name}</Text>
                </View>
                <View style={styles.row}>
                  <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
                    {order.address}
                  </Text>
                </View>
                {order.next_appointment_at ? (
                  <View style={styles.row}>
                    <Ionicons name="calendar-outline" size={16} color={colors.tint} />
                    <Text style={[styles.meta, { color: colors.text }]}>
                      {dateTimeFormatter.format(new Date(order.next_appointment_at))}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.rowBetween}>
                  <Text style={[styles.orderNumber, { color: colors.textSecondary }]}>
                    Orden #{order.order_number}
                  </Text>
                  <Text style={[styles.total, { color: colors.tint }]}>S/ {order.total.toFixed(2)}</Text>
                </View>
              </AuroraCard>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: 20, fontFamily: FontFamily.bold },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderTitle: { fontSize: 16, fontFamily: FontFamily.semiBold, flexShrink: 1 },
  orderNumber: { fontSize: 12, fontFamily: FontFamily.medium },
  meta: { fontSize: 13, fontFamily: FontFamily.regular, flexShrink: 1 },
  total: { fontSize: 14, fontFamily: FontFamily.bold },
});
