import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors, FontFamily, Radius } from '@/constants/theme';

export function ErrorBox({ message }: { message: string }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  return (
    <View style={[styles.box, { backgroundColor: isDark ? '#3a1418' : '#fdecee' }]}>
      <Text style={[styles.text, { color: colors.danger }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: Radius.sm, paddingVertical: 10, paddingHorizontal: 14 },
  text: { fontSize: 13, fontFamily: FontFamily.medium, textAlign: 'center' },
});
