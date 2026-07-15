import { Text, View } from 'react-native';

import { BackButton } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import { FontFamily } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function ComingSoon({
  title,
  description,
  showBack = true,
}: {
  title: string;
  description: string;
  showBack?: boolean;
}) {
  const colors = useTheme();

  return (
    <Screen>
      {showBack ? <BackButton /> : null}
      <View style={{ gap: 10, marginTop: showBack ? 40 : 12 }}>
        <Text style={{ fontSize: 22, fontFamily: FontFamily.bold, color: colors.text }}>{title}</Text>
        <Text style={{ fontSize: 15, fontFamily: FontFamily.regular, color: colors.textSecondary }}>
          {description}
        </Text>
      </View>
    </Screen>
  );
}
