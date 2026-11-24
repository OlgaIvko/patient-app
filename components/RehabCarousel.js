import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  FlatList, useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme';
import { UPLOAD_URL } from '../api/config';

const SBER_GREEN = '#21A038';

function img(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

// Карточка рехаба: автопрокрутка фото внутри карточки
function RehabCard({ item, width, gap, navigation }) {
  const photos = (item.photos || '').split('\n').filter(Boolean);
  const [photoIndex, setPhotoIndex] = useState(0);
  const hasVideo = !!item.videoUrl;

  useEffect(() => {
    if (photos.length <= 1) return;
    const t = setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    }, 3000);
    return () => clearInterval(t);
  }, [photos.length]);

  const cover = img(photos[photoIndex]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => navigation?.navigate('RehabDetail', { id: item.id, clinic: item })}
      style={[styles.card, { width, marginRight: gap }]}
    >
      {/* Фото — чёткое, без размытия */}
      <View style={styles.imageWrap}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, { backgroundColor: '#E5E7EB' }]} />
        )}

        {/* Счётчик фото */}
        {photos.length > 1 ? (
          <View style={styles.photoBadge}>
            <Ionicons name="images" size={12} color="#FFF" />
            <Text style={styles.photoBadgeText}>{photos.length}</Text>
          </View>
        ) : null}

        {/* Точки-индикаторы фото */}
        {photos.length > 1 ? (
          <View style={styles.photoDots}>
            {photos.map((_, i) => (
              <View key={i} style={[styles.photoDot, i === photoIndex && styles.photoDotActive]} />
            ))}
          </View>
        ) : null}

        {/* Плавный переход к тексту */}
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.85)']}
          locations={[0, 0.75, 1]}
          style={styles.imageFade}
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{item.name}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color="#6B7280" />
          <Text style={styles.meta} numberOfLines={1}>{item.address || 'Москва'}</Text>
        </View>

        <View style={styles.bottomRow}>
          {hasVideo ? (
            <View style={styles.videoPill}>
              <Ionicons name="play" size={12} color="#FFF" />
              <Text style={styles.videoText}>Видео</Text>
            </View>
          ) : <View />}
          <View style={styles.arrow}>
            <Ionicons name="arrow-forward" size={16} color="#FFF" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function RehabCarousel({ rehabs = [], navigation }) {
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);
  const { width } = useWindowDimensions();

  const CARD_W = Math.min(width, 720) - 32 - 24;
  const CARD_GAP = 12;

  useEffect(() => {
    if (rehabs.length <= 1) return;
    const t = setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % rehabs.length;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(t);
  }, [rehabs.length]);

  if (!rehabs.length) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.headRow}>
        <Text style={styles.headTitle}>Видео от экспертов</Text>
        <TouchableOpacity onPress={() => navigation?.navigate('AllRehabs')}>
          <Text style={styles.headLink}>Все →</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={rehabs}
        keyExtractor={(i) => String(i.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_W + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 0 }}
        getItemLayout={(_, i) => ({
          length: CARD_W + CARD_GAP,
          offset: (CARD_W + CARD_GAP) * i,
          index: i,
        })}
        onMomentumScrollEnd={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + CARD_GAP));
          setIndex(i);
        }}
        renderItem={({ item }) => (
          <RehabCard
            item={item}
            width={CARD_W}
            gap={CARD_GAP}
            navigation={navigation}
          />
        )}
      />

      {rehabs.length > 1 ? (
        <View style={styles.dots}>
          {rehabs.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 18 },
  headRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, marginBottom: 10,
  },
  headTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5 },
  headLink: { fontSize: 13, fontWeight: '700', color: SBER_GREEN },

  card: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    ...SHADOWS.card,
  },

  imageWrap: { position: 'relative', width: '100%' },
  image: { width: '100%', height: 190 },
  imageFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 45 },

  photoBadge: {
    position: 'absolute', top: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10,
  },
  photoBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  photoDots: {
    position: 'absolute', bottom: 8, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'center', gap: 4,
  },
  photoDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.5)' },
  photoDotActive: { backgroundColor: '#FFF', width: 14 },

  body: { padding: 14, paddingTop: 4 },
  title: { fontSize: 17, fontWeight: '800', color: '#1A1A1A', letterSpacing: -0.2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  meta: { fontSize: 12, color: '#6B7280', flex: 1 },

  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  videoPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: SBER_GREEN,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16,
  },
  videoText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  arrow: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: SBER_GREEN, alignItems: 'center', justifyContent: 'center',
  },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E0' },
  dotActive: { backgroundColor: SBER_GREEN, width: 18 },
});
