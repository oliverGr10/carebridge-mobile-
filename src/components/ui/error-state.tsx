import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AuroraButton } from '@/components/ui/aurora-button';
import { FontFamily, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';


export function ErrorState({
  message = 'No se pudo cargar. Revisa tu conexión e intenta de nuevo.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const colors = useTheme();

  return (
    <View style={styles.wrap}>
      <View style={[styles.iconCircle, { backgroundColor: colors.backgroundSelected }]}>
        <Ionicons name="cloud-offline-outline" size={28} color={colors.textSecondary} />
      </View>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry ? (
        <AuroraButton variant="secondary" onPress={onRetry} style={styles.button}>
          Reintentar
        </AuroraButton>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 14, paddingVertical: 32 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', paddingHorizontal: 24 },
  button: { marginTop: 4 },
});
