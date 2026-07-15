import type { AppointmentStatus } from '@/features/orders/api';
import { apiFetch } from '@/lib/api-client';

export type ShiftType =
  | 'manana'
  | 'tarde'
  | 'noche'
  | 'manana_tarde'
  | 'manana_tarde_noche'
  | 'tarde_noche'
  | 'noche_manana'
  | 'no_disponible';

export type StaffAppointment = {
  id: string;
  order_id: string;
  client_name: string;
  patient_name: string;
  address: string;
  scheduled_at: string;
  status: AppointmentStatus;
  check_in_at: string | null;
  check_out_at: string | null;
  rating: number | null;
  rating_comment: string | null;
  substance_name: string | null;
  frequency: string | null;
};

export type Shift = {
  id: string;
  staff_id: string;
  client_id: string;
  date: string;
  shift: ShiftType;
};

export type AvailabilityEntry = {
  id: string;
  staff_id: string;
  date: string;
  shift: ShiftType;
};

export type PayrollEntry = {
  id: string | null;
  period: { id: string | null; year: number; month: number; is_closed: boolean };
  staff_id: string;
  total_shifts: number;
  sunday_shifts: number;
  holiday_shifts: number;
  procedures_count: number;
  extra_shifts: number;
  discount_shifts: number;
  gross_amount: number;
  deductions: number;
  net_amount: number;
  regular_amount: number;
  sunday_amount: number;
  holiday_amount: number;
  procedures_amount: number;
  notes: string | null;
};

export type StaffProfile = {
  id: string;
  profession: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  levels: string[];
  is_active: boolean;
  document_type: string;
  document_number: string;
  gender: string;
  birth_date: string;
  address: string | null;
  address_reference: string | null;
  work_experience: string | null;
  education: string | null;
  cv_url: string | null;
  photo_url: string | null;
  origin: string;
  bank_account: { bank_name: string; account_last4: string; cci_last4: string } | null;
  current_rate: {
    hourly_rate: number;
    shift_rate: number;
    sunday_surcharge_percent: number;
    effective_from: string;
  } | null;
};

export function getMyAppointments(params: { date_from?: string; date_to?: string } = {}) {
  const search = new URLSearchParams();
  if (params.date_from) search.set('date_from', params.date_from);
  if (params.date_to) search.set('date_to', params.date_to);
  const query = search.toString();
  return apiFetch<StaffAppointment[]>(`/me/appointments${query ? `?${query}` : ''}`);
}

export function getAppointment(id: string) {
  return apiFetch<StaffAppointment>(`/me/appointments/${id}`);
}

export function checkIn(id: string) {
  return apiFetch<StaffAppointment>(`/me/appointments/${id}/check-in`, { method: 'POST' });
}

export function checkOut(id: string) {
  return apiFetch<StaffAppointment>(`/me/appointments/${id}/check-out`, { method: 'POST' });
}

export function cancelAppointment(id: string) {
  return apiFetch<StaffAppointment>(`/me/appointments/${id}/cancel`, { method: 'POST' });
}

export function getMyShifts() {
  return apiFetch<Shift[]>('/me/shifts');
}

export function getMyAvailability(year: number, month: number) {
  return apiFetch<AvailabilityEntry[]>(`/me/availability?year=${year}&month=${month}`);
}

export function createAvailability(date: string, shift: ShiftType) {
  return apiFetch<AvailabilityEntry>('/me/availability', { method: 'POST', body: { date, shift } });
}

export function deleteAvailability(id: string) {
  return apiFetch<null>(`/me/availability/${id}`, { method: 'DELETE' });
}

export function getMyPayroll(year: number, month: number) {
  return apiFetch<PayrollEntry>(`/me/payroll?year=${year}&month=${month}`);
}

export function getStaffProfile() {
  return apiFetch<StaffProfile>('/me/profile');
}

export type UpdateStaffProfilePayload = {
  phone?: string;
  address?: string;
  address_reference?: string;
};

export function updateStaffProfile(payload: UpdateStaffProfilePayload) {
  return apiFetch<StaffProfile>('/me/profile', { method: 'PATCH', body: payload });
}

/** `uri`/`fileName`/`mimeType` vienen directo del resultado de expo-image-picker. */
export function uploadStaffProfilePhoto(image: {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}) {
  const form = new FormData();
  form.append('file', {
    uri: image.uri,
    name: image.fileName ?? 'photo.jpg',
    type: image.mimeType ?? 'image/jpeg',
  } as unknown as Blob);
  return apiFetch<StaffProfile>('/me/profile/photo', { method: 'POST', body: form });
}

export function deleteStaffProfilePhoto() {
  return apiFetch<StaffProfile>('/me/profile/photo', { method: 'DELETE' });
}
