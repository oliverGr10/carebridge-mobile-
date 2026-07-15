import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AuroraAlert } from '@/components/ui/aurora-alert';
import { Radius, Shadows } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PickedImage = { uri: string; fileName?: string | null; mimeType?: string | null };


export function AvatarPicker({
  photoUrl,
  fallbackIcon,
  size = 56,
  onPick,
  onRemove,
  isUploading = false,
}: {
  photoUrl: string | null | undefined;
  fallbackIcon: keyof typeof Ionicons.glyphMap;
  size?: number;
  onPick: (image: PickedImage) => void;
  onRemove: () => void;
  isUploading?: boolean;
}) {
  const colors = useTheme();
  const [busy, setBusy] = useState(false);

  const pickFrom = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      AuroraAlert.alert(
        'Permiso necesario',
        source === 'camera'
          ? 'Activa el permiso de cámara en Ajustes para tomar una foto.'
          : 'Activa el permiso de fotos en Ajustes para elegir una imagen.',
      );
      return;
    }

    setBusy(true);
    try {
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.7,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.7,
            });

      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      onPick({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.mimeType });
    } finally {
      setBusy(false);
    }
  };

  const openOptions = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const options: { text: string; onPress?: () => void; style?: 'destructive' | 'cancel' }[] = [
      { text: 'Tomar foto', onPress: () => pickFrom('camera') },
      { text: 'Elegir de galería', onPress: () => pickFrom('library') },
    ];
    if (photoUrl) {
      options.push({ text: 'Quitar foto', onPress: onRemove, style: 'destructive' });
    }
    options.push({ text: 'Cancelar', style: 'cancel' });
    AuroraAlert.alert('Foto de perfil', undefined, options);
  };

  const loading = busy || isUploading;

  return (
    <Pressable onPress={openOptions} disabled={loading} accessibilityRole="button" accessibilityLabel="Cambiar foto de perfil">
      <View
        style={[
          styles.avatar,
          Shadows.card,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.tint },
        ]}
      >
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Ionicons name={fallbackIcon} size={size * 0.5} color="#ffffff" />
        )}
        {loading ? (
          <View style={[StyleSheet.absoluteFill, styles.overlay]}>
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : null}
      </View>
      <View style={[styles.badge, { backgroundColor: colors.accent, borderColor: colors.background }]}>
        <Ionicons name="camera" size={12} color="#ffffff" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  overlay: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.35)' },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
});
