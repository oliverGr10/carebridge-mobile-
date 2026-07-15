import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuroraCard } from '@/components/ui/aurora-card';
import { FontFamily } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

function ActionRow({
  icon,
  label,
  danger = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const colors = useTheme();
  const color = danger ? colors.danger : colors.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.tint} />
      <Text style={[styles.rowLabel, { color }]}>{label}</Text>
      {!danger ? <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} /> : null}
    </Pressable>
  );
}

export function AccountActionsCard({
  onChangePassword,
  onLogout,
}: {
  onChangePassword: () => void;
  onLogout: () => void;
}) {
  const colors = useTheme();
  const scheme = useColorScheme();
  const dividerColor = scheme === 'dark' ? 'rgba(124,231,249,0.12)' : 'rgba(0,119,182,0.08)';

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Cuenta</Text>
      <AuroraCard style={styles.card}>
        <ActionRow icon="lock-closed-outline" label="Cambiar contraseña" onPress={onChangePassword} />
        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <ActionRow icon="log-out-outline" label="Cerrar sesión" danger onPress={onLogout} />
      </AuroraCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 32, gap: 10 },
  sectionLabel: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  card: { padding: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  rowPressed: { opacity: 0.7 },
  rowLabel: { flex: 1, fontSize: 15, fontFamily: FontFamily.semiBold },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 12 },
});
