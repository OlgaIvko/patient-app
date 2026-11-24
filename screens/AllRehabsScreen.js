import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, ActivityIndicator, SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  green: '#21A038',
};

function img(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function AllRehabsScreen({ navigation }) {
  const [rehabs, setRehabs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await apiClient.get('/clinics?rehab=true');
      setRehabs(res.data || []);
    } catch (e) {
      console.log('rehabs error', e.message);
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
        data={rehabs}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.headerTitle}>Видео</Text>}
        ListEmptyComponent={<Text style={styles.empty}>Пока нет центров</Text>}
        renderItem={({ item }) => {
          const photos = (item.photos || '').split('\n').filter(Boolean);
          const cover = img(photos[0]);
          const hasVideo = !!item.videoUrl;
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('RehabDetail', { id: item.id, clinic: item })}
            >
              <View style={styles.imageWrap}>
                {cover ? (
                  <Image source={{ uri: cover }} style={styles.image} resizeMode="cover" />
                ) : (
                  <View style={[styles.image, { backgroundColor: '#E5E7EB' }]} />
                )}
                {hasVideo ? (
                  <View style={styles.playPill}>
                    <Ionicons name="play" size={12} color="#FFF" />
                    <Text style={styles.playText}>Видео-тур</Text>
                  </View>
                ) : null}
                {photos.length > 1 ? (
                  <View style={styles.photoBadge}>
                    <Ionicons name="images" size={12} color="#FFF" />
                    <Text style={styles.photoBadgeText}>{photos.length}</Text>
                  </View>
                ) : null}
              </View>
              <View style={styles.body}>
                <Text style={styles.title} numberOfLines={2}>{item.name}</Text>
                <View style={styles.metaRow}>
                  <Ionicons name="location-outline" size={13} color="#6B7280" />
                  <Text style={styles.meta} numberOfLines={1}>{item.address || 'Москва'}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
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
  imageWrap: { position: 'relative', height: 200, backgroundColor: '#000' },
  image: { width: '100%', height: '100%' },
  playPill: {
    position: 'absolute', bottom: 10, left: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: S.green, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16,
  },
  playText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  photoBadge: {
    position: 'absolute', top: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10,
  },
  photoBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  body: { padding: 14 },
  title: { fontSize: 17, fontWeight: '800', color: S.text, marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { fontSize: 12, color: '#6B7280', flex: 1 },
  empty: { textAlign: 'center', color: S.secondary, marginTop: 40, fontStyle: 'italic' },
});
