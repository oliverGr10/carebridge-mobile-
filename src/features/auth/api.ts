import { apiFetch } from '@/lib/api-client';
import type { Role } from '@/lib/session';

type LoginPayload = {
  email: string;
  password: string;
};

type LoginResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  role: Role;
  id: string;
  name: string;
};

export function loginClient(payload: LoginPayload) {
  return apiFetch<LoginResponse>('/auth/client/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function loginStaff(payload: LoginPayload) {
  return apiFetch<LoginResponse>('/auth/staff/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function registerDevice(token: string) {
  return apiFetch('/me/devices', {
    method: 'POST',
    body: { platform: 'expo', token },
  });
}

type MessageResponse = { message: string };

export function forgotPasswordClient(email: string) {
  return apiFetch<MessageResponse>('/auth/client/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  });
}

export function forgotPasswordStaff(email: string) {
  return apiFetch<MessageResponse>('/auth/staff/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  });
}

export function resetPassword(payload: { token: string; newPassword: string }) {
  return apiFetch<MessageResponse>('/auth/reset-password', {
    method: 'POST',
    body: { token: payload.token, new_password: payload.newPassword },
    auth: false,
  });
}

export type RegisterClientPayload = {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  document_type: 'dni' | 'pasaporte' | 'ruc';
  document_number: string;
  gender: 'masculino' | 'femenino';
  birth_date: string;
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
  consent_given: boolean;
};

export function registerClient(payload: RegisterClientPayload) {
  return apiFetch<LoginResponse>('/auth/client/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}
