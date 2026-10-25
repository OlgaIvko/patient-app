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

export default function DoctorDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get(`/doctors/${id}`);
        setDoctor(res.data);
      } catch (e) {
        console.log('doctor detail error', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const call = () => {
    if (!doctor?.phone) return;
    if (Platform.OS === 'web') {
      window.location.href = `tel:${doctor.phone}`;
    } else if (Platform.OS === 'ios') {
      Linking.openURL(`tel://${doctor.phone}`).catch(() => {
        Linking.openURL(`telprompt://${doctor.phone}`).catch(() => {});
      });
    } else {
      Linking.openURL(`tel:${doctor.phone}`);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  if (!doctor) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.error}>Врач не найден</Text>
      </SafeAreaView>
    );
  }

  const certificates = (doctor.certificates || '').split('\n').filter(Boolean);
  const cases = (doctor.cases || '').split('\n').filter(Boolean);
  const photoUri = getImageUrl(doctor.photoUrl);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* ==================== ФОТО НА ВСЮ ШИРИНУ ==================== */}
        <View style={styles.photoWrapper}>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photo}
              resizeMode="cover"
              onError={(e) => console.log('❌ doctor photo error:', photoUri, e.nativeEvent?.error)}
            />
          ) : (
            <LinearGradient colors={COLORS.darkGradient} style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>
                {doctor.name?.charAt(0).toUpperCase() || '?'}
              </Text>
            </LinearGradient>
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.85)']}
            style={styles.photoOverlay}
          />
        </View>

        {/* ==================== ИМЯ И СПЕЦИАЛИЗАЦИЯ ==================== */}
        <View style={styles.nameBlock}>
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.title}>{doctor.title}</Text>
        </View>

        {/* ==================== СТАЖ / СЕРТИФИКАТ ==================== */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#0A84FF" />
            <Text style={styles.infoLabel}>Стаж</Text>
            <Text style={styles.infoValue}>{doctor.experienceYears} лет</Text>
          </View>
          {doctor.certificate ? (
            <View style={styles.infoRow}>
              <Ionicons name="ribbon-outline" size={20} color="#0A84FF" />
              <Text style={styles.infoLabel}>Сертификат</Text>
              <Text style={styles.infoValue}>{doctor.certificate}</Text>
            </View>
          ) : null}
        </View>

        {/* ==================== ОПИСАНИЕ ==================== */}
        {doctor.bio ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>О ВРАЧЕ</Text>
            <Text style={styles.bio}>{doctor.bio}</Text>
          </View>
        ) : null}

        {/* ==================== СЕРТИФИКАТЫ ==================== */}
        {certificates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>СЕРТИФИКАТЫ И ОБРАЗОВАНИЕ</Text>
            {certificates.map((c, i) => (
              <View key={i} style={styles.listItem}>
                <Ionicons name="checkmark-circle" size={18} color="#34C759" />
                <Text style={styles.listText}>{c}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ==================== ИНТЕРЕСНЫЕ СЛУЧАИ ==================== */}
        {cases.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ИНТЕРЕСНЫЕ СЛУЧАИ</Text>
            {cases.map((c, i) => (
              <View key={i} style={styles.caseCard}>
                <Ionicons name="bulb-outline" size={18} color="#FF9500" />
                <Text style={styles.caseText}>{c}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ==================== КНОПКА ЗВОНКА ==================== */}
        <TouchableOpacity onPress={call} activeOpacity={0.8} style={styles.callWrapper}>
          <LinearGradient colors={['#34C759', '#28A745']} style={styles.callButton}>
            <Ionicons name="call" size={22} color="#FFF" />
            <Text style={styles.callText}>Позвонить врачу</Text>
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

  photoWrapper: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.9,
    position: 'relative',
    backgroundColor: '#1E293B',
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    width: '100%', height: '100%',
    alignItems: 'center', justifyContent: 'center',
  },
  photoPlaceholderText: {
    color: '#FFF', fontSize: 120, fontWeight: '700', opacity: 0.6,
  },
  photoOverlay: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%',
  },

  nameBlock: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  name: { fontSize: 26, fontWeight: '700', color: COLORS.text, letterSpacing: -0.3 },
  title: { fontSize: 15, color: '#8E8E93', marginTop: 4 },

  infoCard: {
    marginHorizontal: 16, marginTop: 16,
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#E5E5EA',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10,
  },
  infoLabel: { fontSize: 14, color: '#8E8E93', flex: 1 },
  infoValue: { fontSize: 14, color: COLORS.text, fontWeight: '600' },

  section: { marginHorizontal: 16, marginTop: 24 },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: '#8E8E93',
    letterSpacing: 0.5, marginBottom: 10,
  },
  bio: { fontSize: 15, color: COLORS.text, lineHeight: 22 },

  listItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  listText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },

  caseCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#FFF7ED', borderRadius: 12, padding: 12, marginBottom: 8,
  },
  caseText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },

  callWrapper: { marginHorizontal: 16, marginTop: 24, borderRadius: 16, overflow: 'hidden' },
  callButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, gap: 10,
  },
  callText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  disclaimer: {
    textAlign: 'center', fontSize: 11, color: '#8E8E93',
    marginTop: 24, marginHorizontal: 16,
  },
});
