import { apiFetch } from '@/lib/api-client';

export type DevicePlatform = 'android' | 'ios' | 'web';

export type DeviceToken = {
  id: string;
  token: string;
  platform: DevicePlatform;
};

export function registerDevice(token: string, platform: DevicePlatform) {
  return apiFetch<DeviceToken>('/me/devices', {
    method: 'POST',
    body: { token, platform },
  });
}

export function deleteDevice(token: string) {
  return apiFetch<void>(`/me/devices/${encodeURIComponent(token)}`, { method: 'DELETE' });
}
