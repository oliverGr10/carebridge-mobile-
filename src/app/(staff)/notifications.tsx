import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AuroraCard } from '@/components/ui/aurora-card';
import { BackButton } from '@/components/ui/back-button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { NotificationTypeIcon } from '@/components/ui/notification-icon';
import { Screen } from '@/components/ui/screen';
import { NotificationCardSkeleton, SkeletonList } from '@/components/ui/skeleton';
import { FontFamily } from '@/constants/theme';
import { getOrder } from '@/features/orders/api';
import type { NotificationItem } from '@/features/notifications/api';
import { useMarkNotificationRead, useNotifications } from '@/features/notifications/hooks';
import { useManualRefresh } from '@/hooks/use-manual-refresh';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/lib/session';

const dateTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
});

export default function StaffNotificationsScreen() {
  const colors = useTheme();
  const user = useSessionStore((s) => s.user);
  const { data: notifications, isPending, isError, refetch } = useNotifications();
  const { refreshing, onRefresh } = useManualRefresh(refetch);
  const markRead = useMarkNotificationRead();

  const handlePress = async (item: NotificationItem) => {
    if (!item.is_read) markRead.mutate(item.recipient_id);
    if (!item.related_order_id) return;

    try {
      const order = await getOrder(item.related_order_id);
      const appointment =
        order.appointments?.find((a) => a.staff_id === user?.id) ?? order.appointments?.[0];
      if (appointment) {
        router.push({ pathname: '/(staff)/appointment/[id]', params: { id: appointment.id } });
      }
    } catch {
      // La notificación ya quedó marcada como leída; si la orden no carga, el usuario se queda aquí.
    }
  };

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <View style={styles.header}>
        <BackButton />
        <Text style={[styles.title, { color: colors.text }]}>Notificaciones</Text>
      </View>

      {isPending ? (
        <View style={{ gap: 14, marginTop: 20 }}>
          <SkeletonList render={() => <NotificationCardSkeleton />} count={4} />
        </View>
      ) : isError ? (
        <ErrorState message="No se pudo cargar tus notificaciones." onRetry={refetch} />
      ) : (notifications ?? []).length === 0 ? (
        <EmptyState icon="notifications-outline" title="No tienes notificaciones" />
      ) : (
        <View style={{ gap: 12, marginTop: 20 }}>
          {(notifications ?? []).map((item) => (
            <AuroraCard key={item.recipient_id} onPress={() => handlePress(item)} style={styles.card}>
              <NotificationTypeIcon type={item.type} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.notifTitle, { color: colors.text }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {!item.is_read ? <View style={[styles.dot, { backgroundColor: colors.tint }]} /> : null}
                </View>
                <Text style={[styles.message, { color: colors.textSecondary }]}>{item.message}</Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {dateTimeFormatter.format(new Date(item.created_at))}
                </Text>
              </View>
            </AuroraCard>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: 20, fontFamily: FontFamily.bold },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  notifTitle: { fontSize: 15, fontFamily: FontFamily.semiBold, flexShrink: 1 },
  message: { fontSize: 13, fontFamily: FontFamily.regular },
  date: { fontSize: 11, fontFamily: FontFamily.medium },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
