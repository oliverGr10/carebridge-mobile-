import type { Ionicons } from '@expo/vector-icons';

import { apiFetch } from '@/lib/api-client';


export type NotificationEventType =
  | 'nueva_orden'
  | 'cancelacion_orden'
  | 'servicio_aprobado'
  | 'servicio_finalizado'
  | 'asignamiento_manual'
  | 'inicio_jornada'
  | 'termino_jornada'
  | 'nuevo_servicio'
  | 'recordatorio_cliente'
  | 'recordatorio_personal'
  | 'personal_no_disponible'
  | 'nuevo_contacto'
  | 'cancelacion_cita_personal';

export const NOTIFICATION_TYPE_ICON: Record<NotificationEventType, keyof typeof Ionicons.glyphMap> = {
  nueva_orden: 'medkit-outline',
  cancelacion_orden: 'close-circle-outline',
  servicio_aprobado: 'checkmark-circle-outline',
  servicio_finalizado: 'checkmark-done-outline',
  asignamiento_manual: 'person-add-outline',
  inicio_jornada: 'play-circle-outline',
  termino_jornada: 'stop-circle-outline',
  nuevo_servicio: 'medkit-outline',
  recordatorio_cliente: 'alarm-outline',
  recordatorio_personal: 'alarm-outline',
  personal_no_disponible: 'person-remove-outline',
  nuevo_contacto: 'chatbubble-ellipses-outline',
  cancelacion_cita_personal: 'close-circle-outline',
};

export type NotificationItem = {
  recipient_id: string;
  notification_id: string;
  title: string;
  message: string;
  type: string;
  related_order_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
};

export function getNotifications(params: { unreadOnly?: boolean } = {}) {
  const search = params.unreadOnly ? '?unread_only=true' : '';
  return apiFetch<NotificationItem[]>(`/me/notifications${search}`);
}

export function markNotificationRead(recipientId: string) {
  return apiFetch<null>(`/me/notifications/read/${recipientId}`, { method: 'PATCH' });
}
