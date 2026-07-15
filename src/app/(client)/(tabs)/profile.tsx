import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AccountActionsCard } from '@/components/ui/account-actions';
import { AuroraAlert } from '@/components/ui/aurora-alert';
import { AuroraButton } from '@/components/ui/aurora-button';
import { AvatarPicker } from '@/components/ui/avatar-picker';
import { ErrorBox } from '@/components/ui/error-box';
import { Input } from '@/components/ui/input';
import { SavedBadge } from '@/components/ui/saved-badge';
import { Screen } from '@/components/ui/screen';
import { ProfileFormSkeleton } from '@/components/ui/skeleton';
import { FontFamily } from '@/constants/theme';
import {
  profileErrorMessage,
  useDeleteProfilePhoto,
  useProfile,
  useUpdateProfile,
  useUploadProfilePhoto,
} from '@/features/profile/hooks';
import { useTheme } from '@/hooks/use-theme';
import { unregisterPushToken } from '@/lib/push';
import { useSessionStore } from '@/lib/session';

export default function ProfileScreen() {
  const colors = useTheme();
  const user = useSessionStore((s) => s.user);
  const clearSession = useSessionStore((s) => s.clearSession);

  const { data: profile, isPending } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadPhoto = useUploadProfilePhoto();
  const deletePhoto = useDeleteProfilePhoto();

  const [phone, setPhone] = useState('');
  const [landline, setLandline] = useState('');
  const [address, setAddress] = useState('');
  const [addressReference, setAddressReference] = useState('');

  useEffect(() => {
    if (!profile) return;
    setPhone(profile.phone ?? '');
    setLandline(profile.landline ?? '');
    setAddress(profile.address ?? '');
    setAddressReference(profile.address_reference ?? '');
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({
      phone: phone.trim() || undefined,
      landline: landline.trim() || undefined,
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
          fallbackIcon="person"
          onPick={(image) => uploadPhoto.mutate(image)}
          onRemove={() => deletePhoto.mutate()}
          isUploading={uploadPhoto.isPending || deletePhoto.isPending}
        />
        <View>
          <Text style={[styles.name, { color: colors.text }]}>{user?.name ?? 'Cliente'}</Text>
          <Text style={[styles.role, { color: colors.textSecondary }]}>{profile?.email ?? 'Cuenta de cliente'}</Text>
        </View>
      </View>

      {isPending ? (
        <ProfileFormSkeleton />
      ) : (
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
            label="Teléfono fijo (opcional)"
            value={landline}
            onChangeText={setLandline}
            keyboardType="phone-pad"
            placeholder="014567890"
            leftIcon={<Ionicons name="call-outline" size={20} color={colors.textSecondary} />}
          />

          <Input
            label="Dirección"
            value={address}
            onChangeText={setAddress}
            placeholder="Av. Brasil 2345, Jesús María"
            leftIcon={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
          />

          <Input
            label="Referencia (opcional)"
            value={addressReference}
            onChangeText={setAddressReference}
            placeholder="Frente al parque"
          />

          {updateProfile.isError ? <ErrorBox message={profileErrorMessage(updateProfile.error)} /> : null}
          <SavedBadge visible={updateProfile.isSuccess} />

          <AuroraButton onPress={handleSave} disabled={updateProfile.isPending}>
            {updateProfile.isPending ? 'Guardando…' : 'Guardar cambios'}
          </AuroraButton>
        </View>
      )}

      <AccountActionsCard
        onChangePassword={() => router.push('/(client)/change-password')}
        onLogout={handleLogout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  name: { fontSize: 20, fontFamily: FontFamily.bold },
  role: { fontSize: 13, fontFamily: FontFamily.medium, marginTop: 2 },
  form: { gap: 16, marginTop: 24 },
  sectionLabel: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
