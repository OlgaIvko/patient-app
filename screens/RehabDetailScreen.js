import React, { useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet,
  SafeAreaView, Platform, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../theme';
import { UPLOAD_URL } from '../api/config';
import VideoModal from '../components/VideoModal';

function img(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function RehabDetailScreen({ route, navigation }) {
  const { clinic } = route.params || {};
  const [activePhoto, setActivePhoto] = useState(0);
  const [videoVisible, setVideoVisible] = useState(false);

  if (!clinic) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>Центр не найден</Text>
      </SafeAreaView>
    );
  }

  const photos = (clinic.photos || '').split('\n').filter(Boolean);
  const hasVideo = !!clinic.videoUrl;

  const call = () => {
    if (!clinic.phone) return;
    if (Platform.OS === 'web') window.location.href = `tel:${clinic.phone}`;
    else Linking.openURL(`tel:${clinic.phone}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* ==================== ВИДЕО-ПРЕВЬЮ С ▶️ ==================== */}
        {hasVideo ? (
          <TouchableOpacity
            style={styles.videoWrap}
            activeOpacity={0.9}
            onPress={() => setVideoVisible(true)}
          >
            {photos[0] ? (
              <Image source={{ uri: img(photos[0]) }} style={styles.videoPreview} resizeMode="cover" />
            ) : (
              <View style={[styles.videoPreview, { backgroundColor: '#111' }]} />
            )}
            <View style={styles.playOverlay}>
              <View style={styles.playCircle}>
                <Ionicons name="play" size={36} color="#FFF" />
              </View>
              <Text style={styles.playText}>Смотреть видео</Text>
            </View>
          </TouchableOpacity>
        ) : null}

        {/* ==================== НАЗВАНИЕ / АДРЕС ==================== */}
        <View style={styles.head}>
          <Text style={styles.title}>{clinic.name}</Text>
          {clinic.address ? (
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={14} color="#6B7280" />
              <Text style={styles.meta}>{clinic.address}</Text>
            </View>
          ) : null}
          {clinic.workingHours ? (
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={14} color="#6B7280" />
              <Text style={styles.meta}>{clinic.workingHours}</Text>
            </View>
          ) : null}
        </View>

        {/* ==================== ГАЛЕРЕЯ ==================== */}
        {photos.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ФОТО ({photos.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {photos.map((p, i) => (
                <TouchableOpacity key={i} onPress={() => setActivePhoto(i)} style={styles.photoWrap}>
                  <Image source={{ uri: img(p) }} style={styles.photo} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            {photos[activePhoto] ? (
              <Image source={{ uri: img(photos[activePhoto]) }} style={styles.bigPhoto} resizeMode="cover" />
            ) : null}
          </View>
        ) : null}

        {/* ==================== ОПИСАНИЕ ==================== */}
        {clinic.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>О ЦЕНТРЕ</Text>
            <Text style={styles.description}>{clinic.description}</Text>
          </View>
        ) : null}

        {/* ==================== КНОПКА ЗВОНКА ==================== */}
        {clinic.phone ? (
          <TouchableOpacity onPress={call} activeOpacity={0.85} style={styles.callWrap}>
            <LinearGradient colors={['#21A038', '#1E8E32']} style={styles.callBtn}>
              <Ionicons name="call" size={20} color="#FFF" />
              <Text style={styles.callText}>Позвонить в центр</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.disclaimer}>
          Имеются противопоказания. Необходима консультация специалиста.
        </Text>
      </ScrollView>

      <VideoModal
        visible={videoVisible}
        videoUrl={clinic.videoUrl}
        onClose={() => setVideoVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { paddingBottom: 40 },
  empty: { textAlign: 'center', color: '#8E8E93', marginTop: 40 },

  // Превью видео с ▶️
  videoWrap: { width: '100%', height: 240, backgroundColor: '#000', position: 'relative' },
  videoPreview: { width: '100%', height: 240 },
  playOverlay: {
    position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  playCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(33,160,56,0.95)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  playText: { color: '#FFF', fontSize: 14, fontWeight: '700' },

  head: { paddingHorizontal: 16, paddingTop: 16 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text, letterSpacing: -0.3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  meta: { fontSize: 13, color: '#6B7280', flex: 1 },

  section: { marginTop: 20, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6B7280', letterSpacing: 0.5, marginBottom: 10 },
  description: { fontSize: 15, color: COLORS.text, lineHeight: 22 },

  photoWrap: { marginRight: 10, borderRadius: 12, overflow: 'hidden' },
  photo: { width: 120, height: 90 },
  bigPhoto: { width: '100%', height: 200, borderRadius: 16, marginTop: 12 },

  callWrap: { marginHorizontal: 16, marginTop: 24, borderRadius: 30, overflow: 'hidden', ...SHADOWS.button },
  callBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  callText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  disclaimer: { textAlign: 'center', fontSize: 11, color: '#9CA3AF', marginTop: 24, marginHorizontal: 16 },
});
