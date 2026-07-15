import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, useColorScheme, View } from 'react-native';

import type { Tone } from '@/components/ui/status-badge';
import { Colors } from '@/constants/theme';
import { NOTIFICATION_TYPE_ICON, type NotificationEventType } from '@/features/notifications/api';

const NOTIFICATION_TYPE_TONE: Record<NotificationEventType, Tone> = {
  nueva_orden: 'info',
  cancelacion_orden: 'danger',
  servicio_aprobado: 'success',
  servicio_finalizado: 'success',
  asignamiento_manual: 'info',
  inicio_jornada: 'success',
  termino_jornada: 'neutral',
  nuevo_servicio: 'info',
  recordatorio_cliente: 'neutral',
  recordatorio_personal: 'neutral',
  personal_no_disponible: 'danger',
  nuevo_contacto: 'info',
  cancelacion_cita_personal: 'danger',
};

export function NotificationTypeIcon({ type, size = 36 }: { type: string; size?: number }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];
  const tone = NOTIFICATION_TYPE_TONE[type as NotificationEventType] ?? 'neutral';

  const palette: Record<Tone, { bg: string; fg: string }> = {
    neutral: { bg: isDark ? '#132a33' : colors.backgroundSelected, fg: colors.textSecondary },
    info: { bg: isDark ? '#0e3543' : '#e3f3fb', fg: colors.tint },
    success: { bg: isDark ? '#123a2e' : '#e4f7ef', fg: colors.success },
    danger: { bg: isDark ? '#3a1418' : '#fdecee', fg: colors.danger },
  };
  const { bg, fg } = palette[tone];

  return (
    <View
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
    >
      <Ionicons
        name={NOTIFICATION_TYPE_ICON[type as NotificationEventType] ?? 'notifications-outline'}
        size={size * 0.5}
        color={fg}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
