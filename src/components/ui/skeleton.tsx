import { LinearGradient } from 'expo-linear-gradient';
import { Fragment, useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, useColorScheme, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AuroraCard } from '@/components/ui/aurora-card';
import { Radius } from '@/constants/theme';

const STRIP_WIDTH_RATIO = 0.55;


export function Skeleton({
  width = '100%',
  height = 16,
  radius = Radius.sm,
}: {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
}) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const [boxWidth, setBoxWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1, false);
  }, [progress]);

  const stripWidth = boxWidth * STRIP_WIDTH_RATIO;

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -stripWidth + progress.value * (boxWidth + stripWidth) }],
  }));

  const onLayout = (event: LayoutChangeEvent) => setBoxWidth(event.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.base,
        { width, height, borderRadius: radius, backgroundColor: isDark ? '#123244' : '#e6eef3' },
      ]}
    >
      {boxWidth > 0 ? (
        <Animated.View style={[StyleSheet.absoluteFill, { width: stripWidth }, shimmerStyle]}>
          <LinearGradient
            colors={
              isDark
                ? ['rgba(124,231,249,0)', 'rgba(124,231,249,0.16)', 'rgba(124,231,249,0)']
                : ['rgba(255,255,255,0)', 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0)']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}


export function OrderCardSkeleton() {
  return (
    <AuroraCard style={styles.cardGap}>
      <View style={styles.rowBetween}>
        <Skeleton width="55%" height={17} />
        <Skeleton width={70} height={22} radius={Radius.pill} />
      </View>
      <Skeleton width="70%" height={13} />
      <Skeleton width="85%" height={13} />
      <View style={styles.rowBetween}>
        <Skeleton width={70} height={12} />
        <Skeleton width={50} height={14} />
      </View>
    </AuroraCard>
  );
}


export function PatientCardSkeleton() {
  return (
    <AuroraCard style={styles.cardGap}>
      <View style={styles.rowBetween}>
        <Skeleton width="60%" height={16} />
        <View style={styles.row}>
          <Skeleton width={32} height={32} radius={Radius.sm} />
          <Skeleton width={32} height={32} radius={Radius.sm} />
        </View>
      </View>
      <Skeleton width="45%" height={13} />
    </AuroraCard>
  );
}

export function OrderDetailSkeleton() {
  return (
    <View style={{ gap: 16 }}>
      <View style={styles.rowBetween}>
        <Skeleton width="60%" height={20} />
        <Skeleton width={80} height={22} radius={Radius.pill} />
      </View>
      <Skeleton width={90} height={13} />
      <AuroraCard style={styles.cardGap}>
        <Skeleton width="70%" height={14} />
        <Skeleton width="85%" height={14} />
        <Skeleton width="40%" height={14} />
      </AuroraCard>
      <AuroraCard style={styles.cardGap}>
        <Skeleton width="50%" height={12} />
        <Skeleton width="65%" height={14} />
        <Skeleton width="55%" height={14} />
      </AuroraCard>
    </View>
  );
}

export function NotificationCardSkeleton() {
  return (
    <AuroraCard style={styles.cardGap}>
      <View style={styles.rowBetween}>
        <Skeleton width="65%" height={15} />
        <Skeleton width={8} height={8} radius={4} />
      </View>
      <Skeleton width="90%" height={13} />
      <Skeleton width={80} height={11} />
    </AuroraCard>
  );
}

export function ChipRowSkeleton() {
  return (
    <View style={styles.row}>
      <Skeleton width={90} height={38} radius={Radius.pill} />
      <Skeleton width={110} height={38} radius={Radius.pill} />
      <Skeleton width={80} height={38} radius={Radius.pill} />
    </View>
  );
}

export function WizardSkeleton() {
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 10 }}>
        <Skeleton width={110} height={12} />
        <ChipRowSkeleton />
      </View>
      <View style={{ gap: 10 }}>
        <Skeleton width={90} height={12} />
        <ChipRowSkeleton />
      </View>
    </View>
  );
}

export function RateCardSkeleton() {
  return (
    <AuroraCard style={{ marginTop: 20, gap: 8 }}>
      <Skeleton width={100} height={12} />
      <View style={styles.rowBetween}>
        <Skeleton width={70} height={13} />
        <Skeleton width={60} height={13} />
      </View>
      <View style={styles.rowBetween}>
        <Skeleton width={80} height={13} />
        <Skeleton width={60} height={13} />
      </View>
    </AuroraCard>
  );
}

export function StatRowSkeleton() {
  return (
    <View style={styles.rowBetween}>
      <Skeleton width="55%" height={13} />
      <Skeleton width={60} height={13} />
    </View>
  );
}

export function PayrollSkeleton() {
  return (
    <View style={{ gap: 14, marginTop: 20 }}>
      <AuroraCard style={{ alignItems: 'center', gap: 8 }}>
        <Skeleton width={100} height={12} />
        <Skeleton width={140} height={30} />
      </AuroraCard>
      <AuroraCard style={{ gap: 10 }}>
        <Skeleton width={80} height={12} />
        <SkeletonList count={5} render={() => <StatRowSkeleton />} />
      </AuroraCard>
      <AuroraCard style={{ gap: 10 }}>
        <Skeleton width={80} height={12} />
        <SkeletonList count={5} render={() => <StatRowSkeleton />} />
      </AuroraCard>
    </View>
  );
}

export function DayRowSkeleton() {
  return (
    <AuroraCard style={{ gap: 10 }}>
      <View style={styles.rowBetween}>
        <View style={styles.row}>
          <Skeleton width={22} height={16} />
          <Skeleton width={32} height={13} />
        </View>
        <Skeleton width={90} height={13} />
      </View>
    </AuroraCard>
  );
}

export function FormFieldSkeleton({ labelWidth = 90 }: { labelWidth?: number | `${number}%` }) {
  return (
    <View style={{ gap: 8 }}>
      <Skeleton width={labelWidth} height={11} />
      <Skeleton width="100%" height={48} radius={Radius.md} />
    </View>
  );
}

export function ProfileFormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <View style={{ gap: 16, marginTop: 24 }}>
      <Skeleton width={140} height={12} />
      <SkeletonList count={fields} render={() => <FormFieldSkeleton />} />
      <Skeleton width="100%" height={52} radius={Radius.pill} />
    </View>
  );
}

export function SkeletonList({ render, count = 3 }: { render: () => React.ReactElement; count?: number }) {
  return (
    <Fragment>
      {Array.from({ length: count }).map((_, index) => (
        <Fragment key={index}>{render()}</Fragment>
      ))}
    </Fragment>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  cardGap: { gap: 10 },
  row: { flexDirection: 'row', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
