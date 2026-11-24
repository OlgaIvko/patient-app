import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, ActivityIndicator, SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';
import VideoModal from '../components/VideoModal';

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  green: '#21A038',
};

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function ExpertsVideoScreen() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [videoVisible, setVideoVisible] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);

  const load = async () => {
    try {
      // Берем все клиники с videoUrl (или создадим отдельный эндпоинт /experts-videos)
      const res = await apiClient.get('/clinics');
      const withVideo = res.data.filter(c => c.videoUrl || c.isRehab);
      setVideos(withVideo);
    } catch (e) {
      console.log('experts error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  if (loading) {
    return <SafeAreaView style={styles.safe}><ActivityIndicator style={{ flex: 1 }} size="large" color={S.green} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={videos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.headerTitle}>Видео от экспертов</Text>}
        ListEmptyComponent={<Text style={styles.empty}>Пока нет видео</Text>}
        renderItem={({ item }) => {
          const photos = (item.photos || '').split('\n').filter(Boolean);
          const cover = getImageUrl(photos[0]) || getImageUrl(item.photoUrl);
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => { setActiveVideo(item); setVideoVisible(true); }}
            >
              <View style={styles.thumbWrap}>
                {cover ? (
                  <Image source={{ uri: cover }} style={styles.thumb} resizeMode="cover" />
                ) : (
                  <View style={[styles.thumb, { backgroundColor: '#111' }]} />
                )}
                <View style={styles.playCircle}>
                  <Ionicons name="play" size={24} color="#FFF" />
                </View>
              </View>
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>{item.name}</Text>
                {item.description ? <Text style={styles.desc} numberOfLines={2}>{item.description}</Text> : null}
                <View style={styles.badge}>
                  <Ionicons name="medkit" size={12} color={S.green} />
                  <Text style={styles.badgeText}>{item.workingHours || 'Эксперт'}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
      <VideoModal
        visible={videoVisible}
        videoUrl={activeVideo?.videoUrl}
        onClose={() => setVideoVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: S.bg },
  list: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: S.text, marginBottom: 16 },
  card: {
    backgroundColor: S.card, borderRadius: 16, marginBottom: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  thumbWrap: { position: 'relative', height: 200, backgroundColor: '#000' },
  thumb: { width: '100%', height: '100%' },
  playCircle: {
    position: 'absolute', top: '50%', left: '50%', marginTop: -24, marginLeft: -24,
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(33,160,56,0.9)',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { padding: 16 },
  title: { fontSize: 17, fontWeight: '800', color: S.text, marginBottom: 4 },
  desc: { fontSize: 13, color: S.secondary, lineHeight: 18, marginBottom: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: S.green + '15', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, color: S.green, fontWeight: '700' },
  empty: { textAlign: 'center', color: S.secondary, marginTop: 40, fontStyle: 'italic' },
});
