import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import Eye from '@/../assets/icons/ic_eye.svg';
import EyeClose from '@/../assets/icons/ic_eye_close.svg';
import { AuroraButton } from '@/components/ui/aurora-button';
import { AuroraDatePicker } from '@/components/ui/aurora-date-picker';
import { BackButton } from '@/components/ui/back-button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Colors, FontFamily, Radius, Shadows } from '@/constants/theme';
import { authErrorMessage, useRegisterClient } from '@/features/auth/hooks';

type DocumentType = 'dni' | 'pasaporte' | 'ruc';
type Gender = 'femenino' | 'masculino';
type LocationState = 'idle' | 'loading' | 'granted' | 'denied';

const DOCUMENT_OPTIONS: { label: string; value: DocumentType }[] = [
  { label: 'DNI', value: 'dni' },
  { label: 'Pasaporte', value: 'pasaporte' },
  { label: 'RUC', value: 'ruc' },
];

const GENDER_OPTIONS: { label: string; value: Gender }[] = [
  { label: 'Femenino', value: 'femenino' },
  { label: 'Masculino', value: 'masculino' },
];

function formatDate(date: Date) {
  return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
}

function toISODate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default function RegisterScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [documentType, setDocumentType] = useState<DocumentType>('dni');
  const [documentNumber, setDocumentNumber] = useState('');
  const [gender, setGender] = useState<Gender>('femenino');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent] = useState(false);

  const [locationStatus, setLocationStatus] = useState<LocationState>('idle');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const registerClient = useRegisterClient();

  const requestLocation = async () => {
    setLocationStatus('loading');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationStatus('denied');
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      setLocationStatus('granted');
    } catch {
      setLocationStatus('denied');
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  const openDatePicker = () => setShowDatePicker(true);

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const tooShort = password.length > 0 && password.length < 8;

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    documentNumber.trim().length > 0 &&
    birthDate !== null &&
    phone.trim().length > 0 &&
    address.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 8 &&
    !mismatch &&
    consent &&
    coords !== null;

  const handleSubmit = () => {
    if (!birthDate || !coords) return;
    registerClient.mutate(
      {
        email: email.trim(),
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        document_type: documentType,
        document_number: documentNumber.trim(),
        gender,
        birth_date: toISODate(birthDate),
        phone: phone.trim(),
        address: address.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
        consent_given: consent,
      },
      {
        onSuccess: () => router.replace('/(client)/(tabs)'),
      },
    );
  };

  return (
    <Screen>
      <BackButton />

      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <Text style={[styles.title, { color: colors.tint }]}>Crea tu cuenta</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Regístrate para pedir atención de enfermería en casa.
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(550).delay(80)}
        style={[
          styles.card,
          Shadows.card,
          { backgroundColor: colors.backgroundElement, borderColor: isDark ? '#123244' : '#eef5f9' },
        ]}
      >
        <View style={styles.form}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Datos personales</Text>

          <View style={styles.row}>
            <View style={styles.half}>
              <Input label="Nombres" value={firstName} onChangeText={setFirstName} placeholder="María" />
            </View>
            <View style={styles.half}>
              <Input label="Apellidos" value={lastName} onChangeText={setLastName} placeholder="Torres" />
            </View>
          </View>

          <SegmentedControl
            options={DOCUMENT_OPTIONS}
            value={documentType}
            onChange={setDocumentType}
            trackColor={isDark ? '#0e2732' : colors.backgroundSelected}
          />

          <Input
            label="Número de documento"
            value={documentNumber}
            onChangeText={setDocumentNumber}
            keyboardType="number-pad"
            placeholder="12345678"
          />

          <SegmentedControl
            options={GENDER_OPTIONS}
            value={gender}
            onChange={setGender}
            trackColor={isDark ? '#0e2732' : colors.backgroundSelected}
          />

          <View>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Fecha de nacimiento</Text>
            <Pressable
              onPress={openDatePicker}
              style={[styles.dateField, { backgroundColor: colors.background }]}
            >
              <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
              <Text
                style={[
                  styles.dateText,
                  { color: birthDate ? colors.text : colors.textSecondary },
                ]}
              >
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
            label="Teléfono"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="999888777"
            leftIcon={<Ionicons name="call-outline" size={20} color={colors.textSecondary} />}
          />

          <Input
            label="Dirección"
            value={address}
            onChangeText={setAddress}
            placeholder="Av. Siempre Viva 123, Lima"
            leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
          />

          <LocationHint status={locationStatus} onRetry={requestLocation} />

          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Cuenta</Text>

          <Input
            label="Correo electrónico"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="tucorreo@ejemplo.com"
            leftIcon={<Ionicons name="mail-outline" size={20} color={colors.textSecondary} />}
          />

          <Input
            label="Contraseña"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            placeholder="Mínimo 8 caracteres"
            error={tooShort ? 'Debe tener al menos 8 caracteres.' : undefined}
            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
            rightAdornment={
              <Pressable
                hitSlop={10}
                onPress={() => setShowPassword((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? (
                  <EyeClose width={20} height={20} color={colors.textSecondary} />
                ) : (
                  <Eye width={20} height={20} color={colors.textSecondary} />
                )}
              </Pressable>
            }
          />

          <Input
            label="Confirmar contraseña"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repite la contraseña"
            error={mismatch ? 'Las contraseñas no coinciden.' : undefined}
            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />}
          />

          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setConsent((v) => !v);
            }}
            style={styles.consentRow}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consent }}
          >
            <View
              style={[
                styles.checkbox,
                { borderColor: colors.tint },
                consent && { backgroundColor: colors.tint },
              ]}
            >
              {consent ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
            </View>
            <Text style={[styles.consentText, { color: colors.textSecondary }]}>
              Acepto el tratamiento de mis datos personales según la Política de Privacidad de ICN.
            </Text>
          </Pressable>

          {registerClient.isError ? (
            <View style={[styles.errorBox, { backgroundColor: isDark ? '#3a1418' : '#fdecee' }]}>
              <Text style={[styles.formError, { color: colors.danger }]}>
                {authErrorMessage(registerClient.error)}
              </Text>
            </View>
          ) : null}

          <AuroraButton
            onPress={handleSubmit}
            disabled={!canSubmit || registerClient.isPending}
            style={styles.submit}
          >
            {registerClient.isPending ? 'Creando cuenta…' : 'Crear cuenta'}
          </AuroraButton>
        </View>
      </Animated.View>

      <Pressable hitSlop={8} onPress={() => router.back()} style={styles.back}>
        <Text style={[styles.backText, { color: colors.textSecondary }]}>
          ¿Ya tienes cuenta?{' '}
          <Text style={{ color: colors.tint, fontFamily: FontFamily.bold }}>Inicia sesión</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

function LocationHint({ status, onRetry }: { status: LocationState; onRetry: () => void }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  if (status === 'granted') {
    return (
      <View style={styles.locationHint}>
        <Ionicons name="checkmark-circle" size={16} color={colors.success} />
        <Text style={[styles.locationText, { color: colors.success }]}>Ubicación detectada</Text>
      </View>
    );
  }

  if (status === 'denied') {
    return (
      <Pressable onPress={onRetry} style={styles.locationHint}>
        <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
        <Text style={[styles.locationText, { color: colors.danger }]}>
          No pudimos acceder a tu ubicación. Toca para reintentar.
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.locationHint}>
      <Ionicons name="navigate-outline" size={16} color={colors.textSecondary} />
      <Text style={[styles.locationText, { color: colors.textSecondary }]}>Detectando ubicación…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: 12, marginBottom: 32, gap: 10 },
  title: { fontSize: 24, fontFamily: FontFamily.bold, textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: FontFamily.regular, textAlign: 'center', paddingHorizontal: 16 },
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 22,
    gap: 24,
  },
  form: { gap: 16 },
  sectionLabel: { fontSize: 12, fontFamily: FontFamily.semiBold, textTransform: 'uppercase', letterSpacing: 0.5 },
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
  locationHint: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  locationText: { fontSize: 13, fontFamily: FontFamily.medium, flexShrink: 1 },
  consentRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  consentText: { flex: 1, fontSize: 13, fontFamily: FontFamily.regular, lineHeight: 19 },
  errorBox: { borderRadius: Radius.sm, paddingVertical: 10, paddingHorizontal: 14 },
  formError: { fontSize: 13, fontFamily: FontFamily.medium, textAlign: 'center' },
  submit: { marginTop: 6, alignSelf: 'stretch' },
  back: { alignSelf: 'center', marginTop: 24, marginBottom: 8 },
  backText: { fontSize: 14, fontFamily: FontFamily.regular },
});
