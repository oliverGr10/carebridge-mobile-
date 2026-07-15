import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Brand, Radius } from '@/constants/theme';
import type { Banner } from '@/features/banners/api';
import { useAppBanners } from '@/features/banners/hooks';

const HEIGHT = 176;
const AUTOPLAY_INTERVAL = 4500;

export function BannerCarousel() {
  const { data: banners } = useAppBanners();
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<Banner>>(null);

  const count = banners?.length ?? 0;

  useEffect(() => {
    if (count <= 1 || containerWidth === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % count;
        listRef.current?.scrollToOffset({ offset: next * containerWidth, animated: true });
        return next;
      });
    }, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [count, containerWidth]);

  if (!banners || banners.length === 0) return null;

  const onLayout = (event: LayoutChangeEvent) => setContainerWidth(event.nativeEvent.layout.width);

  const onMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!containerWidth) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / containerWidth);
    setActiveIndex(index);
  };

  const handlePress = (banner: Banner) => {
    if (banner.link_url) router.push(banner.link_url as Href);
  };

  const goTo = (index: number) => {
    setActiveIndex(index);
    listRef.current?.scrollToOffset({ offset: index * containerWidth, animated: true });
  };

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {containerWidth > 0 ? (
        <FlatList
          ref={listRef}
          data={banners}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          getItemLayout={(_, index) => ({ length: containerWidth, offset: containerWidth * index, index })}
          renderItem={({ item: banner }) => (
            <Pressable
              onPress={() => handlePress(banner)}
              disabled={!banner.link_url}
              style={[styles.card, { width: containerWidth }]}
            >
              <Image
                source={{ uri: banner.image_url }}
                style={styles.image}
                contentFit="cover"
                contentPosition="top"
              />
              <LinearGradient
                colors={[
                  'rgba(11,22,27,0.12)',
                  'rgba(11,22,27,0)',
                  'rgba(11,22,27,0.1)',
                  'rgba(11,22,27,0.65)',
                ]}
                locations={[0, 0.28, 0.55, 1]}
                style={StyleSheet.absoluteFill}
              />
              {banner.title ? (
                <View style={styles.titleWrap}>
                  <View style={styles.eyebrow}>
                    <Text style={styles.eyebrowText}>PROMOCIÓN</Text>
                  </View>
                  <Text style={styles.title} numberOfLines={2}>
                    {banner.title}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          )}
        />
      ) : null}

      {count > 1 ? (
        <View style={styles.dots}>
          {banners.map((banner, index) => (
            <Pressable
              key={banner.id}
              hitSlop={8}
              onPress={() => goTo(index)}
              accessibilityRole="button"
              accessibilityLabel={`Banner ${index + 1} de ${count}`}
              accessibilityState={{ selected: index === activeIndex }}
            >
              <View style={[styles.dot, index === activeIndex && styles.dotActive]} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 24 },
  card: {
    height: HEIGHT,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    shadowColor: Brand.blueDark,
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  image: { width: '100%', height: '100%' },
  titleWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    gap: 6,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  eyebrowText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 10 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#c6d9e4',
  },
  dotActive: {
    width: 18,
    backgroundColor: Brand.blue,
  },
});
