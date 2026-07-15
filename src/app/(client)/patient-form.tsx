import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuroraButton } from '@/components/ui/aurora-button';
import { AuroraDatePicker } from '@/components/ui/aurora-date-picker';
import { ErrorBox } from '@/components/ui/error-box';
import { BackButton } from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { FontFamily, Radius } from '@/constants/theme';
import type { PatientDocumentType, PatientGender } from '@/features/patients/api';
import { patientErrorMessage, useCreatePatient, usePatients, useUpdatePatient } from '@/features/patients/hooks';
import { useTheme } from '@/hooks/use-theme';

const DOCUMENT_OPTIONS: { label: string; value: PatientDocumentType }[] = [
  { label: 'DNI', value: 'dni' },
  { label: 'Pasaporte', value: 'pasaporte' },
];

const GENDER_OPTIONS: { label: string; value: PatientGender }[] = [
  { label: 'Femenino', value: 'femenino' },
  { label: 'Masculino', value: 'masculino' },
];

function formatDate(date: Date) {
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
}

function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function parseISODate(value: string | null | undefined) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export default function PatientFormScreen() {
  const colors = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const { data: patients } = usePatients();
  const existing = useMemo(() => patients?.find((p) => p.id === id), [patients, id]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [documentType, setDocumentType] = useState<PatientDocumentType>('dni');
  const [documentNumber, setDocumentNumber] = useState('');
  const [gender, setGender] = useState<PatientGender>('femenino');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!existing) return;
    setFirstName(existing.first_name);
    setLastName(existing.last_name);
    setDocumentType(existing.document_type);
    setDocumentNumber(existing.document_number);
    setGender(existing.gender);
    setPhone(existing.phone ?? '');
    setBirthDate(parseISODate(existing.birth_date));
    setAddress(existing.address ?? '');
    setNotes(existing.notes ?? '');
  }, [existing]);

  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();
  const mutation = isEditing ? updatePatient : createPatient;

  const openDatePicker = () => setShowDatePicker(true);

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    documentNumber.trim().length > 0 &&
    birthDate !== null;

  const handleSubmit = () => {
    if (!birthDate) return;

    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      document_type: documentType,
      document_number: documentNumber.trim(),
      gender,
      birth_date: toISODate(birthDate),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (isEditing) {
      if (!id) return;
      updatePatient.mutate({ id, payload }, { onSuccess: () => router.back() });
      return;
    }

    createPatient.mutate(payload, { onSuccess: () => router.back() });
  };

  return (
    <Screen>
      <BackButton />

      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isEditing ? 'Editar paciente' : 'Nuevo paciente'}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isEditing
            ? 'Actualiza los datos de contacto e identidad.'
            : 'Registra a la persona que recibirá el servicio.'}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Nombres" value={firstName} onChangeText={setFirstName} placeholder="Carmen" />
          </View>
          <View style={styles.half}>
            <Input label="Apellidos" value={lastName} onChangeText={setLastName} placeholder="Vega" />
          </View>
        </View>

        <SegmentedControl
          options={DOCUMENT_OPTIONS}
          value={documentType}
          onChange={setDocumentType}
          trackColor={colors.backgroundSelected}
        />

        <Input
          label="Número de documento"
          value={documentNumber}
          onChangeText={setDocumentNumber}
          keyboardType="number-pad"
          placeholder="08765432"
        />

        <SegmentedControl
          options={GENDER_OPTIONS}
          value={gender}
          onChange={setGender}
          trackColor={colors.backgroundSelected}
        />

        <Input
          label="Teléfono (opcional)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="998877665"
          leftIcon={<Ionicons name="call-outline" size={20} color={colors.textSecondary} />}
        />

        <View>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Fecha de nacimiento</Text>
          <Pressable onPress={openDatePicker} style={[styles.dateField, { backgroundColor: colors.backgroundElement }]}>
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.dateText, { color: birthDate ? colors.text : colors.textSecondary }]}>
              {birthDate ? formatDate(birthDate) : 'Selecciona una fecha'}
            </Text>
          </Pressable>
        </View>

        <AuroraDatePicker
          visible={showDatePicker}
          value={birthDate}
          maximumDate={new Date()}
          title="Fecha de nacimiento"
          onConfirm={(date) => {
            setBirthDate(date);
            setShowDatePicker(false);
          }}
          onClose={() => setShowDatePicker(false)}
        />

        <Input
          label="Dirección (opcional)"
          value={address}
          onChangeText={setAddress}
          placeholder="Av. Brasil 2345, Jesús María"
          leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
        />

        <Input
          label="Notas (opcional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Requiere cuidado post-operatorio"
          multiline
        />

        {mutation.isError ? <ErrorBox message={patientErrorMessage(mutation.error)} /> : null}

        <AuroraButton onPress={handleSubmit} disabled={!canSubmit || mutation.isPending} style={styles.submit}>
          {mutation.isPending ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Agregar paciente'}
        </AuroraButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: 20, marginBottom: 24, gap: 6 },
  title: { fontSize: 22, fontFamily: FontFamily.bold },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular },
  form: { gap: 16 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 13, fontFamily: FontFamily.medium, marginBottom: 7 },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
  },
  dateText: { fontSize: 16, fontFamily: FontFamily.regular },
  submit: { marginTop: 6, alignSelf: 'stretch' },
});
