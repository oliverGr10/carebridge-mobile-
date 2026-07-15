import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuroraCard } from '@/components/ui/aurora-card';
import { Screen } from '@/components/ui/screen';
import { PayrollSkeleton } from '@/components/ui/skeleton';
import { FontFamily, Radius } from '@/constants/theme';
import { useMyPayroll } from '@/features/staff/hooks';
import { useManualRefresh } from '@/hooks/use-manual-refresh';
import { useTheme } from '@/hooks/use-theme';

const monthFormatter = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'America/Lima' });

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function PayrollScreen() {
  const colors = useTheme();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: payroll, isPending, refetch } = useMyPayroll(year, month);
  const { refreshing, onRefresh } = useManualRefresh(refetch);

  const goPrevMonth = () => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <Screen tabBarInset onRefresh={onRefresh} refreshing={refreshing}>
      <Text style={[styles.title, { color: colors.text }]}>Mi planilla</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Solo lectura — calculada por el sistema.</Text>

      <View style={styles.monthNav}>
        <Pressable
          onPress={goPrevMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
          style={[styles.navButton, { backgroundColor: colors.backgroundElement }]}
        >
          <Ionicons name="chevron-back" size={18} color={colors.text} />
        </Pressable>
        <Text style={[styles.monthLabel, { color: colors.text }]}>
          {capitalize(monthFormatter.format(new Date(year, month - 1, 1)))}
        </Text>
        <Pressable
          onPress={goNextMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Mes siguiente"
          style={[styles.navButton, { backgroundColor: colors.backgroundElement }]}
        >
          <Ionicons name="chevron-forward" size={18} color={colors.text} />
        </Pressable>
      </View>

      {isPending ? (
        <PayrollSkeleton />
      ) : payroll ? (
        <View style={{ gap: 14, marginTop: 20 }}>
          <AuroraCard style={{ alignItems: 'center', gap: 4 }}>
            <Text style={[styles.netLabel, { color: colors.textSecondary }]}>Neto a recibir</Text>
            <Text style={[styles.netAmount, { color: colors.tint }]}>S/ {payroll.net_amount.toFixed(2)}</Text>
            {payroll.period.is_closed ? (
              <Text style={[styles.closedTag, { color: colors.success }]}>Período cerrado</Text>
            ) : null}
          </AuroraCard>

          <AuroraCard style={{ gap: 10 }}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Jornadas</Text>
            <StatRow label="Jornadas totales" value={String(payroll.total_shifts)} colors={colors} />
            <StatRow label="Jornadas domingo" value={String(payroll.sunday_shifts)} colors={colors} />
            <StatRow label="Jornadas en feriado" value={String(payroll.holiday_shifts)} colors={colors} />
            <StatRow label="Jornadas extra" value={String(payroll.extra_shifts)} colors={colors} />
            <StatRow label="Descuentos (jornadas)" value={String(payroll.discount_shifts)} colors={colors} />
            <StatRow label="Procedimientos realizados" value={String(payroll.procedures_count)} colors={colors} />
          </AuroraCard>

          <AuroraCard style={{ gap: 10 }}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Desglose</Text>
            <StatRow label="Regular" value={`S/ ${payroll.regular_amount.toFixed(2)}`} colors={colors} />
            <StatRow label="Domingo" value={`S/ ${payroll.sunday_amount.toFixed(2)}`} colors={colors} />
            <StatRow label="Feriados" value={`S/ ${payroll.holiday_amount.toFixed(2)}`} colors={colors} />
            <StatRow label="Procedimientos" value={`S/ ${payroll.procedures_amount.toFixed(2)}`} colors={colors} />
            <StatRow label="Bruto" value={`S/ ${payroll.gross_amount.toFixed(2)}`} colors={colors} />
            <StatRow label="Deducciones" value={`- S/ ${payroll.deductions.toFixed(2)}`} colors={colors} negative />
          </AuroraCard>

          {payroll.notes ? (
            <AuroraCard>
              <Text style={{ color: colors.textSecondary, fontFamily: FontFamily.regular, fontSize: 13 }}>
                {payroll.notes}
              </Text>
            </AuroraCard>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

function StatRow({
  label,
  value,
  colors,
  negative = false,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>;
  negative?: boolean;
}) {
  return (
    <View style={styles.statRow}>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.statValue, { color: negative ? colors.danger : colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontFamily: FontFamily.bold, marginTop: 8 },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, marginTop: 4 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 },
  navButton: { width: 36, height: 36, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { fontSize: 16, fontFamily: FontFamily.semiBold },
  netLabel: { fontSize: 13, fontFamily: FontFamily.medium },
  netAmount: { fontSize: 32, fontFamily: FontFamily.bold },
  closedTag: { fontSize: 12, fontFamily: FontFamily.semiBold, marginTop: 4 },
  sectionLabel: { fontSize: 12, fontFamily: FontFamily.semiBold, textTransform: 'uppercase', letterSpacing: 0.4 },
  statRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statLabel: { fontSize: 14, fontFamily: FontFamily.regular },
  statValue: { fontSize: 14, fontFamily: FontFamily.semiBold },
});
