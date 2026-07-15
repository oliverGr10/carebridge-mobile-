import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import { getNotifications, markNotificationRead } from '@/features/notifications/api';

const NOTIFICATIONS_KEY = ['notifications'];


const POLL_INTERVAL = 20_000;

export function useNotifications() {
  return useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: () => getNotifications(),
    refetchInterval: POLL_INTERVAL,
  });
}

export function useUnreadNotificationsCount() {
  const query = useQuery({
    queryKey: [...NOTIFICATIONS_KEY, 'unread'],
    queryFn: () => getNotifications({ unreadOnly: true }),
    staleTime: 10_000,
    refetchInterval: POLL_INTERVAL,
  });
  return query.data?.length ?? 0;
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      Haptics.selectionAsync();
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });
}
