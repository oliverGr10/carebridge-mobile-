import { apiFetch } from '@/lib/api-client';

export type ClientProfile = {
  id: string;
  client_type: 'persona_natural' | 'empresa';
  email: string;
  phone: string;
  landline: string | null;
  display_name: string;
  address: string;
  address_reference: string | null;
  latitude: number | null;
  longitude: number | null;
  photo_url: string | null;
};

export type UpdateProfilePayload = {
  phone?: string;
  landline?: string;
  address?: string;
  address_reference?: string;
};

export function getProfile() {
  return apiFetch<ClientProfile>('/me/profile');
}

export function updateProfile(payload: UpdateProfilePayload) {
  return apiFetch<ClientProfile>('/me/profile', { method: 'PATCH', body: payload });
}

export function uploadProfilePhoto(image: { uri: string; fileName?: string | null; mimeType?: string | null }) {
  const form = new FormData();
  form.append('file', {
    uri: image.uri,
    name: image.fileName ?? 'photo.jpg',
    type: image.mimeType ?? 'image/jpeg',
  } as unknown as Blob);
  return apiFetch<ClientProfile>('/me/profile/photo', { method: 'POST', body: form });
}

export function deleteProfilePhoto() {
  return apiFetch<ClientProfile>('/me/profile/photo', { method: 'DELETE' });
}
