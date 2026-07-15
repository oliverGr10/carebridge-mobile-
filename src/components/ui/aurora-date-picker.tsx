import { useEffect, useMemo, useRef } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, useColorScheme, View, type ListRenderItem } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { AuroraButton } from '@/components/ui/aurora-button';
import { Colors, FontFamily, Radius } from '@/constants/theme';

const ITEM_HEIGHT = 44;
const VISIBLE_ROWS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;

const YEARS_BACK = 100;

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

type Props = {
  visible: boolean;
  value: Date | null;
  maximumDate?: Date;
  onConfirm: (date: Date) => void;
  onClose: () => void;
  title?: string;
};

export function AuroraDatePicker({ visible, value, maximumDate, onConfirm, onClose, title }: Props) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const max = maximumDate ?? new Date();

  const defaultDate = useMemo(() => new Date(max.getFullYear() - 60, 0, 1), [max]);
  const base = value ?? defaultDate;

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = max.getFullYear() - YEARS_BACK; y <= max.getFullYear(); y++) list.push(y);
    return list;
  }, [max]);

  const dayRef = useRef<FlatList<number>>(null);
  const monthRef = useRef<FlatList<number>>(null);
  const yearRef = useRef<FlatList<number>>(null);

  const dayIndexRef = useRef(base.getDate() - 1);
  const monthIndexRef = useRef(base.getMonth());
  const yearIndexRef = useRef(years.indexOf(base.getFullYear()));

  const days = useMemo(
    () => Array.from({ length: daysInMonth(base.getFullYear(), base.getMonth()) }, (_, i) => i + 1),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible],
  );

  useEffect(() => {
    if (!visible) return;
    dayIndexRef.current = base.getDate() - 1;
    monthIndexRef.current = base.getMonth();
    yearIndexRef.current = Math.max(0, years.indexOf(base.getFullYear()));

    requestAnimationFrame(() => {
      dayRef.current?.scrollToOffset({ offset: dayIndexRef.current * ITEM_HEIGHT, animated: false });
      monthRef.current?.scrollToOffset({ offset: monthIndexRef.current * ITEM_HEIGHT, animated: false });
      yearRef.current?.scrollToOffset({ offset: yearIndexRef.current * ITEM_HEIGHT, animated: false });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  const commit = () => {
    const year = years[yearIndexRef.current] ?? base.getFullYear();
    const month = monthIndexRef.current;
    const day = Math.min(dayIndexRef.current + 1, daysInMonth(year, month));
    onConfirm(new Date(year, month, day));
  };

  const renderWheel = <T,>(
    listRef: React.RefObject<FlatList<T> | null>,
    data: T[],
    indexRef: { current: number },
    formatItem: (item: T) => string,
  ) => {
    const renderItem: ListRenderItem<T> = ({ item, index }) => (
      <View style={styles.wheelItem}>
        <Text
          style={[
            styles.wheelItemText,
            { color: index === indexRef.current ? colors.text : colors.textSecondary },
          ]}
        >
          {formatItem(item)}
        </Text>
      </View>
    );

    return (
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(item) => String(item)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        getItemLayout={(_, index) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index })}
        contentContainerStyle={{ paddingVertical: (WHEEL_HEIGHT - ITEM_HEIGHT) / 2 }}
        style={{ height: WHEEL_HEIGHT }}
        onMomentumScrollEnd={(e) => {
          indexRef.current = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
        }}
      />
    );
  };

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(150)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          entering={SlideInDown.duration(260)}
          exiting={SlideOutDown.duration(200)}
          style={[styles.sheet, { backgroundColor: colors.backgroundElement }]}
        >
          <View style={styles.handle} />

          <View style={{ gap: 4 }}>
            <Text style={[styles.title, { color: colors.text }]}>{title ?? 'Selecciona una fecha'}</Text>

            <View style={[styles.wheelsRow, { height: WHEEL_HEIGHT }]}>
              <View
                pointerEvents="none"
                style={[
                  styles.centerHighlight,
                  { top: (WHEEL_HEIGHT - ITEM_HEIGHT) / 2, backgroundColor: colors.backgroundSelected },
                ]}
              />
              <View style={styles.wheelCol}>{renderWheel(dayRef, days, dayIndexRef, (d) => String(d))}</View>
              <View style={[styles.wheelCol, { flex: 1.6 }]}>
                {renderWheel(monthRef, MONTHS.map((_, i) => i), monthIndexRef, (m) => MONTHS[m])}
              </View>
              <View style={styles.wheelCol}>{renderWheel(yearRef, years, yearIndexRef, (y) => String(y))}</View>
            </View>
          </View>

          <View style={{ gap: 10 }}>
            <AuroraButton onPress={commit}>Confirmar</AuroraButton>
            <Pressable onPress={onClose} style={styles.cancelButton}>
              <Text style={[styles.cancelLabel, { color: colors.textSecondary }]}>Cancelar</Text>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(11,22,27,0.45)',
  },
  sheet: {
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    paddingTop: 10,
    paddingBottom: 28,
    paddingHorizontal: 20,
    gap: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(120,140,150,0.35)',
    marginBottom: 4,
  },
  title: { fontSize: 16, fontFamily: FontFamily.bold, textAlign: 'center' },
  wheelsRow: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  wheelCol: { flex: 1, height: '100%' },
  centerHighlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    borderRadius: Radius.sm,
  },
  wheelItem: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  wheelItemText: { fontSize: 16, fontFamily: FontFamily.semiBold },
  cancelButton: { alignItems: 'center', paddingVertical: 4 },
  cancelLabel: { fontSize: 14, fontFamily: FontFamily.semiBold },
});
