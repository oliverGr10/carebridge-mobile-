import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { deleteDevice, registerDevice, type DevicePlatform } from '@/features/devices/api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Notificaciones ICN',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0077b6',
  });
}

async function getNativeDeviceToken(): Promise<string | null> {
  try {
    const { data } = await Notifications.getDevicePushTokenAsync();
    return data as string;
  } catch (error) {
    console.warn('[push] getDevicePushTokenAsync falló:', error);
    return null;
  }
}

export async function registerPushToken() {
  if (!Device.isDevice) return;

  try {
    await ensureAndroidChannel();

    const { status: current } = await Notifications.getPermissionsAsync();
    const status = current === 'granted' ? current : (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') {
      console.warn('[push] permiso de notificaciones no concedido:', status);
      return;
    }

    const token = await getNativeDeviceToken();
    if (!token) return;

    const platform: DevicePlatform = Platform.OS === 'ios' ? 'ios' : 'android';
    await registerDevice(token, platform);
    console.log('[push] device token registrado:', token.slice(0, 12) + '…');
  } catch (error) {
    console.warn('[push] registerPushToken falló:', error);
  }
}

export async function unregisterPushToken() {
  try {
    const token = await getNativeDeviceToken();
    if (!token) return;
    await deleteDevice(token);
  } catch {
    // Silencioso: si falla, el token queda huérfano en el backend hasta el próximo login/registro.
  }
}
