import { apiFetch } from '@/lib/api-client';

export type PatientDocumentType = 'dni' | 'pasaporte';
export type PatientGender = 'femenino' | 'masculino';

export type Patient = {
  id: string;
  client_id: string;
  first_name: string;
  last_name: string;
  document_type: PatientDocumentType;
  document_number: string;
  phone: string | null;
  email: string | null;
  gender: PatientGender;
  birth_date: string;
  address: string | null;
  address_reference: string | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  is_active: boolean;
};

export type CreatePatientPayload = {
  first_name: string;
  last_name: string;
  document_type: PatientDocumentType;
  document_number: string;
  gender: PatientGender;
  birth_date: string;
  phone?: string;
  address?: string;
  notes?: string;
};

export type UpdatePatientPayload = Partial<CreatePatientPayload>;

export function getPatients() {
  return apiFetch<Patient[]>('/me/patients');
}

export function createPatient(payload: CreatePatientPayload) {
  return apiFetch<Patient>('/me/patients', { method: 'POST', body: payload });
}

export function updatePatient(id: string, payload: UpdatePatientPayload) {
  return apiFetch<Patient>(`/me/patients/${id}`, { method: 'PATCH', body: payload });
}

export function deletePatient(id: string) {
  return apiFetch<null>(`/me/patients/${id}`, { method: 'DELETE' });
}
