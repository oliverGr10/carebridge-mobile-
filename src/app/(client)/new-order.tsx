import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AuroraButton } from '@/components/ui/aurora-button';
import { ErrorBox } from '@/components/ui/error-box';
import { AuroraCard } from '@/components/ui/aurora-card';
import { BackButton } from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { WizardSkeleton } from '@/components/ui/skeleton';
import { FontFamily, Radius } from '@/constants/theme';
import { useCatalog } from '@/features/catalog/hooks';
import { orderErrorMessage, useCreateOrder, useSubstances } from '@/features/orders/hooks';
import { usePatients } from '@/features/patients/hooks';
import { useTheme } from '@/hooks/use-theme';

function formatPrice(price: number | null): string {
  return price === null ? 'A cotizar' : `S/ ${price.toFixed(2)}`;
}

export default function NewOrderScreen() {
  const colors = useTheme();
  const { data: patients, isPending: patientsPending } = usePatients();
  const { data: categories, isPending: catalogPending } = useCatalog();
  const createOrder = useCreateOrder();

  const [patientId, setPatientId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [serviceTypeId, setServiceTypeId] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [substanceId, setSubstanceId] = useState<string | null>(null);
  const [frequency, setFrequency] = useState('');

  const selectedCategory = categories?.find((c) => c.id === categoryId) ?? null;
  const selectedService = selectedCategory?.services.find((s) => s.id === serviceId) ?? null;
  const selectedServiceType = selectedService?.service_types.find((t) => t.id === serviceTypeId) ?? null;
  const selectedPatient = patients?.find((p) => p.id === patientId) ?? null;
  const requiresSubstance = selectedServiceType?.requires_substance ?? false;
  const { data: substances, isPending: substancesPending } = useSubstances(requiresSubstance);

  const canSubmit =
    patientId !== null &&
    selectedServiceType !== null &&
    address.trim().length > 0 &&
    (!requiresSubstance || substanceId !== null) &&
    !createOrder.isPending;

  const handleSubmit = () => {
    if (!patientId || !selectedCategory || !selectedService || !selectedServiceType) return;
    createOrder.mutate(
      {
        patient_id: patientId,
        service_category_id: selectedCategory.id,
        service_id: selectedService.id,
        service_type_id: selectedServiceType.id,
        level: selectedServiceType.level,
        address: address.trim(),
        substance_id: requiresSubstance && substanceId ? substanceId : undefined,
        frequency: requiresSubstance && frequency.trim() ? frequency.trim() : undefined,
      },
      {
        onSuccess: () => router.replace('/(client)/(tabs)/orders'),
      },
    );
  };

  const isLoading = patientsPending || catalogPending;

  return (
    <Screen>
      <BackButton />
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Nuevo servicio</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Elige paciente, servicio y dirección. El total se calcula automáticamente.
        </Text>
      </View>

      {isLoading ? (
        <View style={{ marginTop: 8 }}>
          <WizardSkeleton />
        </View>
      ) : (
        <View style={{ gap: 24 }}>
          <Section title="1. Paciente" colors={colors}>
            {(patients ?? []).length === 0 ? (
              <EmptyLink
                colors={colors}
                text="Aún no tienes pacientes registrados."
                actionLabel="Agregar paciente"
                onPress={() => router.push('/(client)/patient-form')}
              />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {(patients ?? []).map((patient) => (
                  <Chip
                    key={patient.id}
                    label={`${patient.first_name} ${patient.last_name}`}
                    active={patient.id === patientId}
                    colors={colors}
                    onPress={() => setPatientId(patient.id)}
                  />
                ))}
              </ScrollView>
            )}
          </Section>

          <Section title="2. Categoría" colors={colors}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {(categories ?? []).map((category) => (
                <Chip
                  key={category.id}
                  label={category.name}
                  active={category.id === categoryId}
                  colors={colors}
                  onPress={() => {
                    setCategoryId(category.id);
                    setServiceId(null);
                    setServiceTypeId(null);
                  }}
                />
              ))}
            </ScrollView>
          </Section>

          {selectedCategory ? (
            <Section title="3. Servicio" colors={colors}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {selectedCategory.services.map((service) => (
                  <Chip
                    key={service.id}
                    label={service.name}
                    active={service.id === serviceId}
                    colors={colors}
                    onPress={() => {
                      setServiceId(service.id);
                      setServiceTypeId(null);
                    }}
                  />
                ))}
              </ScrollView>
            </Section>
          ) : null}

          {selectedService ? (
            <Section title="4. Tipo de atención" colors={colors}>
              <View style={{ gap: 10 }}>
                {selectedService.service_types.map((type) => (
                  <AuroraCard
                    key={type.id}
                    onPress={() => setServiceTypeId(type.id)}
                    style={[
                      styles.typeCard,
                      type.id === serviceTypeId && { borderColor: colors.tint, borderWidth: 2 },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={[styles.typeName, { color: colors.text }]}>{type.name}</Text>
                      <Text style={[styles.typePrice, { color: colors.tint }]}>{formatPrice(type.price)}</Text>
                    </View>
                    {type.description ? (
                      <Text style={[styles.typeDescription, { color: colors.textSecondary }]}>
                        {type.description}
                      </Text>
                    ) : null}
                  </AuroraCard>
                ))}
              </View>
            </Section>
          ) : null}

          {requiresSubstance ? (
            <Section title="5. Sustancia a administrar" colors={colors}>
              <View style={{ gap: 10 }}>
                <Text style={[styles.typeDescription, { color: colors.textSecondary }]}>
                  Este tipo de atención requiere indicar qué sustancia se va a aplicar.
                </Text>
                {substancesPending ? (
                  <Text style={{ color: colors.textSecondary }}>Cargando sustancias…</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                    {(substances ?? []).map((substance) => (
                      <Chip
                        key={substance.id}
                        label={substance.name}
                        active={substance.id === substanceId}
                        colors={colors}
                        onPress={() => setSubstanceId(substance.id)}
                      />
                    ))}
                  </ScrollView>
                )}
                <Input
                  label="Frecuencia (opcional)"
                  value={frequency}
                  onChangeText={setFrequency}
                  placeholder="Ej. cada 8 horas"
                  leftIcon={<Ionicons name="time-outline" size={20} color={colors.textSecondary} />}
                />
              </View>
            </Section>
          ) : null}

          <Section title={requiresSubstance ? '6. Dirección' : '5. Dirección'} colors={colors}>
            <Input
              label="Dirección de atención"
              value={address}
              onChangeText={setAddress}
              placeholder="Av. Brasil 2345, Jesús María"
              leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
            />
          </Section>

          {selectedPatient && selectedServiceType ? (
            <AuroraCard style={{ gap: 6 }}>
              <Text style={[styles.summaryTitle, { color: colors.textSecondary }]}>Resumen</Text>
              <Text style={[styles.summaryLine, { color: colors.text }]}>
                {selectedServiceType.name} · {selectedPatient.first_name} {selectedPatient.last_name}
              </Text>
              <Text style={[styles.summaryTotal, { color: colors.tint }]}>
                Total: {formatPrice(selectedServiceType.price)}
              </Text>
            </AuroraCard>
          ) : null}

          {createOrder.isError ? <ErrorBox message={orderErrorMessage(createOrder.error)} /> : null}

          <AuroraButton onPress={handleSubmit} disabled={!canSubmit} style={{ marginBottom: 24 }}>
            {createOrder.isPending ? 'Confirmando…' : 'Confirmar servicio'}
          </AuroraButton>
        </View>
      )}
    </Screen>
  );
}

function Section({
  title,
  colors,
  children,
}: {
  title: string;
  colors: ReturnType<typeof useTheme>;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{title}</Text>
      {children}
    </View>
  );
}

function Chip({
  label,
  active,
  colors,
  onPress,
}: {
  label: string;
  active: boolean;
  colors: ReturnType<typeof useTheme>;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.tint : colors.backgroundElement,
          borderColor: active ? colors.tint : 'transparent',
        },
      ]}
    >
      <Text style={[styles.chipLabel, { color: active ? '#ffffff' : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

function EmptyLink({
  colors,
  text,
  actionLabel,
  onPress,
}: {
  colors: ReturnType<typeof useTheme>;
  text: string;
  actionLabel: string;
  onPress: () => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 14, fontFamily: FontFamily.regular, color: colors.textSecondary }}>{text}</Text>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        style={styles.emptyLinkButton}
      >
        <Text style={{ fontSize: 14, fontFamily: FontFamily.bold, color: colors.tint }}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: 20, marginBottom: 24, gap: 6 },
  title: { fontSize: 22, fontFamily: FontFamily.bold },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular },
  sectionLabel: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipRow: { gap: 10, paddingRight: 8 },
  emptyLinkButton: { minHeight: 44, justifyContent: 'center' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1.5,
  },
  chipLabel: { fontSize: 14, fontFamily: FontFamily.semiBold },
  typeCard: { gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  typeName: { fontSize: 15, fontFamily: FontFamily.semiBold, flexShrink: 1 },
  typePrice: { fontSize: 15, fontFamily: FontFamily.bold },
  typeDescription: { fontSize: 13, fontFamily: FontFamily.regular },
  summaryTitle: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  summaryLine: { fontSize: 15, fontFamily: FontFamily.semiBold },
  summaryTotal: { fontSize: 18, fontFamily: FontFamily.bold, marginTop: 4 },
});
