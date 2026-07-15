import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AccountActionsCard } from '@/components/ui/account-actions';
import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { ErrorBox } from '@/components/ui/error-box';
import { AuroraCard } from '@/components/ui/aurora-card';
import { AvatarPicker } from '@/components/ui/avatar-picker';
import { Input } from '@/components/ui/input';
import { SavedBadge } from '@/components/ui/saved-badge';
import { Screen } from '@/components/ui/screen';
import { ProfileFormSkeleton, RateCardSkeleton } from '@/components/ui/skeleton';
import { FontFamily } from '@/constants/theme';
import {
  staffErrorMessage,
  useDeleteStaffProfilePhoto,
  useStaffProfile,
  useUpdateStaffProfile,
  useUploadStaffProfilePhoto,
} from '@/features/staff/hooks';
import { useTheme } from '@/hooks/use-theme';
import { unregisterPushToken } from '@/lib/push';
import { useSessionStore } from '@/lib/session';

export default function StaffProfileScreen() {
  const colors = useTheme();
  const user = useSessionStore((s) => s.user);
  const clearSession = useSessionStore((s) => s.clearSession);

  const { data: profile, isPending } = useStaffProfile();
  const updateProfile = useUpdateStaffProfile();
  const uploadPhoto = useUploadStaffProfilePhoto();
  const deletePhoto = useDeleteStaffProfilePhoto();

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [addressReference, setAddressReference] = useState('');

  useEffect(() => {
    if (!profile) return;
    setPhone(profile.phone ?? '');
    setAddress(profile.address ?? '');
    setAddressReference(profile.address_reference ?? '');
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      address_reference: addressReference.trim() || undefined,
    });
  };

  const handleLogout = () => {
    AuroraAlert.alert('Cerrar sesión', '¿Seguro que quieres cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await unregisterPushToken();
          await clearSession();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <Screen tabBarInset>
      <View style={styles.header}>
        <AvatarPicker
          photoUrl={profile?.photo_url}
          fallbackIcon="medkit"
          onPick={(image) => uploadPhoto.mutate(image)}
          onRemove={() => deletePhoto.mutate()}
          isUploading={uploadPhoto.isPending || deletePhoto.isPending}
        />
        <View>
          <Text style={[styles.name, { color: colors.text }]}>{user?.name ?? 'Personal'}</Text>
          <Text style={[styles.role, { color: colors.textSecondary }]}>{profile?.email ?? 'Cuenta de personal'}</Text>
        </View>
      </View>

      {isPending ? (
        <>
          <RateCardSkeleton />
          <ProfileFormSkeleton fields={3} />
        </>
      ) : (
        <>
          {profile?.current_rate ? (
            <AuroraCard style={{ marginTop: 20, gap: 8 }}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Tarifa vigente</Text>
              <View style={styles.rowBetween}>
                <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>Por hora</Text>
                <Text style={[styles.rateValue, { color: colors.text }]}>
                  S/ {profile.current_rate.hourly_rate.toFixed(2)}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>Por jornada</Text>
                <Text style={[styles.rateValue, { color: colors.text }]}>
                  S/ {profile.current_rate.shift_rate.toFixed(2)}
                </Text>
              </View>
            </AuroraCard>
          ) : null}

          <View style={styles.form}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Datos de contacto</Text>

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
              placeholder="Av. Arequipa 3456, Lince"
              leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
            />

            <Input
              label="Referencia (opcional)"
              value={addressReference}
              onChangeText={setAddressReference}
              placeholder="Frente al parque"
            />

            {updateProfile.isError ? <ErrorBox message={staffErrorMessage(updateProfile.error)} /> : null}
            <SavedBadge visible={updateProfile.isSuccess} />

            <AuroraButton onPress={handleSave} disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Guardando…' : 'Guardar cambios'}
            </AuroraButton>
          </View>
        </>
      )}

      <AccountActionsCard
        onChangePassword={() => router.push('/(staff)/change-password')}
        onLogout={handleLogout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  name: { fontSize: 20, fontFamily: FontFamily.bold },
  role: { fontSize: 13, fontFamily: FontFamily.medium, marginTop: 2 },
  sectionLabel: { fontSize: 12, fontFamily: FontFamily.semiBold, textTransform: 'uppercase', letterSpacing: 0.4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rateLabel: { fontSize: 14, fontFamily: FontFamily.regular },
  rateValue: { fontSize: 14, fontFamily: FontFamily.semiBold },
  form: { gap: 16, marginTop: 20 },
});
