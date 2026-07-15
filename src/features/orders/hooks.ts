import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import {
  cancelOrder,
  createOrder,
  getMySubstances,
  getOrder,
  getOrders,
  rateAppointment,
  type Order,
} from '@/features/orders/api';
import { ApiError, ApiErrorCode } from '@/lib/api-client';

const ORDERS_KEY = ['orders'];

export function useOrders() {
  return useQuery({
    queryKey: ORDERS_KEY,
    queryFn: () => getOrders({ page_size: 50 }),
  });
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => getOrder(id as string),
    enabled: Boolean(id),
  });
}

const OPEN_STATUSES: Order['status'][] = ['pendiente', 'pendiente_asignar_manualmente', 'asignado'];


export function useNextOrder() {
  const listQuery = useOrders();

  const open = (listQuery.data?.items ?? []).filter((o) => OPEN_STATUSES.includes(o.status));
  const next = [...open].sort((a, b) => {
    if (a.next_appointment_at && b.next_appointment_at) {
      return a.next_appointment_at.localeCompare(b.next_appointment_at);
    }
    if (a.next_appointment_at) return -1;
    if (b.next_appointment_at) return 1;
    return a.created_at.localeCompare(b.created_at);
  })[0];

  return { ...listQuery, next: next ?? null };
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useSubstances(enabled: boolean) {
  return useQuery({
    queryKey: ['substances'],
    queryFn: getMySubstances,
    enabled,
  });
}

export function orderErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === ApiErrorCode.NOT_FOUND) {
      return 'El paciente o servicio elegido ya no está disponible.';
    }
    if (error.code === ApiErrorCode.RATE_LIMIT_EXCEEDED) {
      return 'Demasiados intentos. Intenta de nuevo en unos minutos.';
    }

    return error.message;
  }
  return 'No se pudo conectar. Verifica tu conexión e intenta de nuevo.';
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}

export function useRateAppointment(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { appointmentId: string; rating: number; comment?: string }) =>
      rateAppointment(payload.appointmentId, { rating: payload.rating, rating_comment: payload.comment }),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });
}
