import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { AuroraCard } from '@/components/ui/aurora-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Screen } from '@/components/ui/screen';
import { PatientCardSkeleton, SkeletonList } from '@/components/ui/skeleton';
import { FontFamily, Radius } from '@/constants/theme';
import type { Patient } from '@/features/patients/api';
import { useDeletePatient, usePatients } from '@/features/patients/hooks';
import { useManualRefresh } from '@/hooks/use-manual-refresh';
import { useTheme } from '@/hooks/use-theme';

export default function PatientsScreen() {
  const colors = useTheme();
  const { data: patients, isPending, isError, refetch } = usePatients();
  const { refreshing, onRefresh } = useManualRefresh(refetch);
  const deletePatient = useDeletePatient();

  const confirmDelete = (patient: Patient) => {
    AuroraAlert.alert(
      'Eliminar paciente',
      `¿Seguro que quieres eliminar a ${patient.first_name} ${patient.last_name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => deletePatient.mutate(patient.id),
        },
      ],
    );
  };

  return (
    <Screen onRefresh={onRefresh} refreshing={refreshing}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mis pacientes</Text>
      </View>

      <AuroraButton onPress={() => router.push('/(client)/patient-form')} style={{ marginTop: 20 }}>
        + Nuevo paciente
      </AuroraButton>

      {isPending ? (
        <View style={{ gap: 14, marginTop: 20 }}>
          <SkeletonList render={() => <PatientCardSkeleton />} count={3} />
        </View>
      ) : isError ? (
        <ErrorState message="No se pudo cargar tus pacientes." onRetry={refetch} />
      ) : (patients ?? []).length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Aún no registras pacientes"
          subtitle="Agrega a la persona que recibirá el servicio para poder pedir una cita."
        />
      ) : (
        <View style={{ gap: 14, marginTop: 20 }}>
          {(patients ?? []).map((patient) => (
            <AuroraCard key={patient.id} style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <View style={styles.row}>
                  <Ionicons
                    name={patient.gender === 'femenino' ? 'woman-outline' : 'man-outline'}
                    size={18}
                    color={colors.tint}
                  />
                  <Text style={[styles.name, { color: colors.text }]}>
                    {patient.first_name} {patient.last_name}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <Pressable
                    hitSlop={8}
                    onPress={() => router.push({ pathname: '/(client)/patient-form', params: { id: patient.id } })}
                    accessibilityRole="button"
                    accessibilityLabel={`Editar ${patient.first_name} ${patient.last_name}`}
                    style={[styles.actionButton, { backgroundColor: colors.backgroundSelected }]}
                  >
                    <Ionicons name="pencil-outline" size={16} color={colors.tint} />
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    onPress={() => confirmDelete(patient)}
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar ${patient.first_name} ${patient.last_name}`}
                    style={[styles.actionButton, { backgroundColor: colors.backgroundSelected }]}
                  >
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                {patient.document_type.toUpperCase()} {patient.document_number}
                {patient.phone ? ` · ${patient.phone}` : ''}
              </Text>
            </AuroraCard>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: 20, fontFamily: FontFamily.bold },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 16, fontFamily: FontFamily.semiBold },
  meta: { fontSize: 13, fontFamily: FontFamily.regular },
  actions: { flexDirection: 'row', gap: 16 },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
