import type { ServiceLevel } from '@/features/catalog/api';
import { apiFetch } from '@/lib/api-client';

export type OrderStatus = 'pendiente' | 'pendiente_asignar_manualmente' | 'asignado' | 'completado' | 'cancelado' | 'rechazado';
export type AppointmentStatus = 'pendiente' | 'asignado' | 'en_progreso' | 'completado' | 'cancelado';

export type Appointment = {
  id: string;
  order_id: string;
  staff_id: string;
  staff_name: string;
  staff_photo_url: string | null;
  scheduled_at: string;
  status: AppointmentStatus;
  check_in_at: string | null;
  check_out_at: string | null;
  rating: number | null;
  rating_comment: string | null;
};

export type StatusHistoryEntry = {
  previous_status: OrderStatus | null;
  new_status: OrderStatus;
  changed_by: string | null;
  reason: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  order_number: number;
  patient_id: string;
  patient_name: string;
  service_name: string;
  service_type_name: string;
  assigned_staff_names: string[];
  next_appointment_at: string | null;
  status: OrderStatus;
  total: number;
  address: string;
  address_reference: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  cancelled_reason: string | null;
  cancelled_at: string | null;
  appointments?: Appointment[];
  status_history?: StatusHistoryEntry[];
  substance_id?: string | null;
  substance_name?: string | null;
  frequency?: string | null;
};

type Paginated<T> = { items: T[]; total: number; page: number; page_size: number };

export type CreateOrderPayload = {
  patient_id: string;
  service_category_id: string;
  service_id: string;
  service_type_id: string;
  level: ServiceLevel;
  address: string;
  substance_id?: string;
  frequency?: string;
};

export function createOrder(payload: CreateOrderPayload) {
  return apiFetch<Order>('/me/orders', { method: 'POST', body: payload });
}

export type Substance = { id: string; name: string };

export function getMySubstances() {
  return apiFetch<Substance[]>('/me/substances');
}

export function getOrders(params: { page?: number; page_size?: number } = {}) {
  const search = new URLSearchParams({
    page: String(params.page ?? 1),
    page_size: String(params.page_size ?? 20),
  });
  return apiFetch<Paginated<Order>>(`/me/orders?${search.toString()}`);
}

export function getOrder(id: string) {
  return apiFetch<Order>(`/me/orders/${id}`);
}

export function cancelOrder(id: string) {
  return apiFetch<Order>(`/me/orders/${id}/cancel`, { method: 'POST' });
}

export function rateAppointment(
  appointmentId: string,
  payload: { rating: number; rating_comment?: string },
) {
  return apiFetch<Appointment>(`/me/appointments/${appointmentId}/rate`, {
    method: 'PATCH',
    body: payload,
  });
}
