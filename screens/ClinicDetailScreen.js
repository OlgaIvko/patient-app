import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet,
  ActivityIndicator, SafeAreaView, Linking, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';
import { COLORS } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function ClinicDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [services, setServices] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get(`/clinics/${id}`);
        console.log('🏥 clinic detail:', res.data);
        setClinic(res.data);
      } catch (e) {
        console.log('clinic detail error', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);
  useEffect(() => {
  (async () => {
    try {
      const res = await apiClient.get(`/clinics/${id}`);
      setClinic(res.data);
    } catch (e) {
      console.log('clinic detail error', e.message);
    } finally {
      setLoading(false);
    }

    // ← ДОБАВИТЬ: загрузка услуг
    try {
      const svcRes = await apiClient.get(`/services?clinic_id=${id}`);
      setServices(svcRes.data);
      console.log('🛠 services:', svcRes.data.length);
    } catch (e) {
      console.log('services error', e.message);
    }
  })();
}, [id]);

  const call = () => {
    if (!clinic?.phone) return;
    if (Platform.OS === 'web') {
      window.location.href = `tel:${clinic.phone}`;
    } else if (Platform.OS === 'ios') {
      Linking.openURL(`tel://${clinic.phone}`).catch(() => {
        Linking.openURL(`telprompt://${clinic.phone}`).catch(() => {});
      });
    } else {
      Linking.openURL(`tel:${clinic.phone}`);
    }
  };

  const openSite = () => {
    if (!clinic?.siteUrl) return;
    if (Platform.OS === 'web') {
      window.open(clinic.siteUrl, '_blank');
    } else {
      Linking.openURL(clinic.siteUrl);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  if (!clinic) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Клиника не найдена</Text>
      </SafeAreaView>
    );
  }

  const photos = (clinic.photos || '').split('\n').filter(Boolean);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* ==================== ГЛАВНОЕ ФОТО ==================== */}
        {photos.length > 0 ? (
          <View>
            <Image
              source={{ uri: getImageUrl(photos[activePhoto]) }}
              style={styles.mainPhoto}
              resizeMode="cover"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbs}
            >
              {photos.map((p, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setActivePhoto(i)}
                  style={[styles.thumbWrap, activePhoto === i && styles.thumbActive]}
                >
                  <Image source={{ uri: getImageUrl(p) }} style={styles.thumb} resizeMode="cover" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <LinearGradient colors={COLORS.darkGradient} style={styles.mainPhotoPlaceholder}>
            <Ionicons name="business" size={64} color="#FFF" />
          </LinearGradient>
        )}

        {/* ==================== ИМЯ И АДРЕС ==================== */}
        <View style={styles.nameBlock}>
          <Text style={styles.name}>{clinic.name}</Text>
          {clinic.address ? (
            <Text style={styles.meta}>📍 {clinic.address}</Text>
          ) : null}
          {clinic.workingHours ? (
            <Text style={styles.meta}>🕐 {clinic.workingHours}</Text>
          ) : null}
        </View>

        {/* ==================== СКИДКА ==================== */}
        <View style={styles.discountCard}>
          <Ionicons name="pricetag" size={22} color="#34C759" />
          <View style={{ flex: 1 }}>
            <Text style={styles.discountTitle}>Скидка 10% через приложение</Text>
            <Text style={styles.discountSub}>Код APP10 применяется автоматически</Text>
          </View>
        </View>

        {/* ==================== ОПИСАНИЕ ==================== */}
        {clinic.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>О КЛИНИКЕ</Text>
            <Text style={styles.bio}>{clinic.description}</Text>
          </View>
        ) : null}

        {services.length > 0 && (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>УСЛУГИ И ЦЕНЫ</Text>
    {services.map((s) => (
      <View key={s.id} style={styles.serviceRow}>
        <View style={styles.serviceIcon}>
          <Ionicons name={s.icon || 'medkit-outline'} size={20} color={COLORS.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.serviceTitle}>{s.title}</Text>
          {s.description ? (
            <Text style={styles.serviceDesc} numberOfLines={2}>{s.description}</Text>
          ) : null}
        </View>
        <Text style={styles.servicePrice}>{s.price}</Text>
      </View>
    ))}

    <View style={styles.discountNote}>
      <Ionicons name="pricetag" size={16} color="#34C759" />
      <Text style={styles.discountNoteText}>
        Скидка 10% через приложение (код APP10) применяется автоматически
      </Text>
    </View>
  </View>
)}

        {/* ==================== КНОПКИ ==================== */}
        {clinic.siteUrl ? (
          <TouchableOpacity onPress={openSite} activeOpacity={0.8} style={styles.buttonWrapper}>
            <LinearGradient colors={['#0A84FF', '#0066CC']} style={styles.button}>
              <Ionicons name="globe-outline" size={22} color="#FFF" />
              <Text style={styles.buttonText}>Перейти на сайт</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity onPress={call} activeOpacity={0.8} style={styles.buttonWrapper}>
          <LinearGradient colors={['#34C759', '#28A745']} style={styles.button}>
            <Ionicons name="call" size={22} color="#FFF" />
            <Text style={styles.buttonText}>Позвонить в клинику</Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Имеются противопоказания. Необходима консультация специалиста.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { paddingBottom: 40 },
  error: { textAlign: 'center', color: '#8E8E93', marginTop: 40 },

  mainPhoto: { width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.7, backgroundColor: '#1E293B' },
  mainPhotoPlaceholder: {
    width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.7,
    alignItems: 'center', justifyContent: 'center',
  },
  thumbs: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  thumbWrap: {
    width: 80, height: 60, borderRadius: 8, overflow: 'hidden',
    borderWidth: 2, borderColor: 'transparent',
  },
  thumbActive: { borderColor: '#0A84FF' },
  thumb: { width: '100%', height: '100%' },

  nameBlock: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  name: { fontSize: 24, fontWeight: '700', color: COLORS.text, letterSpacing: -0.3 },
  meta: { fontSize: 14, color: '#8E8E93', marginTop: 6 },

  discountCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginTop: 12, marginBottom: 8,
    backgroundColor: '#F0FDF4', borderRadius: 16, padding: 14, gap: 12,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  discountTitle: { fontSize: 15, fontWeight: '700', color: '#166534' },
  discountSub: { fontSize: 12, color: '#15803D', marginTop: 2 },

  section: { marginHorizontal: 16, marginTop: 16 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: '#8E8E93',
    letterSpacing: 0.5, marginBottom: 10,
  },
  bio: { fontSize: 15, color: COLORS.text, lineHeight: 22 },

  buttonWrapper: { marginHorizontal: 16, marginTop: 12, borderRadius: 16, overflow: 'hidden' },
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 10,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  disclaimer: {
    textAlign: 'center', fontSize: 11, color: '#8E8E93',
    marginTop: 24, marginHorizontal: 16,
  },
  serviceRow: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  borderRadius: 12,
  padding: 12,
  marginBottom: 8,
  borderWidth: 1,
  borderColor: '#E5E5EA',
},
serviceIcon: {
  width: 40, height: 40, borderRadius: 20,
  backgroundColor: 'rgba(10,132,255,0.1)',
  alignItems: 'center', justifyContent: 'center',
  marginRight: 10,
},
serviceTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
serviceDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
servicePrice: { fontSize: 16, fontWeight: '700', color: COLORS.accent, marginLeft: 8 },
discountNote: {
  flexDirection: 'row', alignItems: 'center', gap: 6,
  marginTop: 12, padding: 10,
  backgroundColor: '#F0FDF4', borderRadius: 10,
},
discountNoteText: { flex: 1, fontSize: 12, color: '#166534' },
});
