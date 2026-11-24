import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet,
  ActivityIndicator, SafeAreaView, Linking, Platform, Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';

const S = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  text: '#1A1A1A',
  secondary: '#6B7280',
  muted: '#9CA3AF',
  border: '#E5E7EB',
  green: '#21A038',
  greenDark: '#1E8E32',
};

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function DoctorDetailScreen({ route }) {
  const { id } = route.params;
  const [doctor, setDoctor] = useState(null);
  const [certModal, setCertModal] = useState(null);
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
    if (Platform.OS === 'web') window.location.href = `tel:${doctor.phone}`;
    else Linking.openURL(`tel:${doctor.phone}`);
  };

  if (loading) {
    return <SafeAreaView style={styles.safe}><ActivityIndicator style={{ flex: 1 }} size="large" color={S.green} /></SafeAreaView>;
  }

  if (!doctor) {
    return <SafeAreaView style={styles.safe}><Text style={styles.error}>Врач не найден</Text></SafeAreaView>;
  }

  const certificates = (doctor.certificates || '').split('\n').filter(Boolean);
  const cases = (doctor.cases || '').split('\n').filter(Boolean);
  const certificateFiles = (doctor.certificateFiles || '').split('\n').filter(Boolean);
  const photoUri = getImageUrl(doctor.photoUrl);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* КАРТОЧКА ПРОФИЛЯ */}
        <View style={styles.profileCard}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={40} color={S.green} />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{doctor.name}</Text>
            <Text style={styles.title}>{doctor.title}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Ionicons name="time-outline" size={14} color={S.greenDark} />
                <Text style={styles.badgeText}>Стаж: {doctor.experienceYears} лет</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ОПИСАНИЕ */}
        {doctor.bio ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>О ВРАЧЕ</Text>
            <Text style={styles.text}>{doctor.bio}</Text>
          </View>
        ) : null}

        {/* ТЕКСТОВЫЕ СЕРТИФИКАТЫ */}
        {certificates.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ОБРАЗОВАНИЕ</Text>
            {certificates.map((c, i) => (
              <View key={i} style={styles.listItem}>
                <Ionicons name="checkmark-circle" size={20} color={S.green} />
                <Text style={styles.listText}>{c}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ФОТО СЕРТИФИКАТОВ */}
        {certificateFiles.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ДОКУМЕНТЫ ({certificateFiles.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 16 }}>
              {certificateFiles.map((f, i) => (
                <TouchableOpacity key={i} onPress={() => setCertModal(f)} style={styles.certWrap} activeOpacity={0.8}>
                  <Image source={{ uri: getImageUrl(f) }} style={styles.certImage} resizeMode="cover" />
                  <View style={styles.certZoom}><Ionicons name="expand" size={14} color="#FFF" /></View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ИНТЕРЕСНЫЕ СЛУЧАИ */}
        {cases.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ПРАКТИКА</Text>
            {cases.map((c, i) => (
              <View key={i} style={styles.caseCard}>
                <Ionicons name="bulb-outline" size={20} color="#F59E0B" />
                <Text style={styles.listText}>{c}</Text>
              </View>
            ))}
          </View>
        )}

        {/* КНОПКА ЗВОНКА */}
        {doctor.phone ? (
          <TouchableOpacity onPress={call} activeOpacity={0.85} style={styles.callWrapper}>
            <LinearGradient colors={[S.green, S.greenDark]} style={styles.callButton}>
              <Ionicons name="call" size={20} color="#FFF" />
              <Text style={styles.callText}>Позвонить врачу</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.disclaimer}>
          Имеются противопоказания. Необходима консультация специалиста.
        </Text>

        {/* МОДАЛКА */}
        <Modal visible={!!certModal} transparent animationType="fade" onRequestClose={() => setCertModal(null)}>
          <View style={styles.modalBg}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setCertModal(null)}>
              <Ionicons name="close" size={32} color="#FFF" />
            </TouchableOpacity>
            {certModal ? <Image source={{ uri: getImageUrl(certModal) }} style={styles.modalImage} resizeMode="contain" /> : null}
          </View>
        </Modal>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: S.bg },
  container: { padding: 16, paddingBottom: 40 },
  error: { textAlign: 'center', color: S.secondary, marginTop: 40 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: S.card, borderRadius: 20, padding: 16, marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: '#F3F4F6',
  },
  avatar: { width: 80, height: 80, borderRadius: 40, marginRight: 16 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: S.green + '15', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  profileInfo: { flex: 1 },
  name: { fontSize: 20, fontWeight: '800', color: S.text, letterSpacing: -0.3 },
  title: { fontSize: 14, color: S.secondary, marginTop: 2, marginBottom: 8 },
  badgeRow: { flexDirection: 'row' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: S.green + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: '600', color: S.greenDark },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: S.secondary, letterSpacing: 0.5, marginBottom: 12 },
  text: { fontSize: 15, color: S.text, lineHeight: 24 },

  listItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  listText: { flex: 1, fontSize: 15, color: S.text, lineHeight: 22 },

  caseCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#FFFBEB', borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#FEF3C7' },

  certWrap: { marginRight: 12, borderRadius: 12, overflow: 'hidden', position: 'relative', borderWidth: 1, borderColor: S.border },
  certImage: { width: 120, height: 90 },
  certZoom: { position: 'absolute', bottom: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },

  callWrapper: { borderRadius: 30, overflow: 'hidden', marginTop: 10, shadowColor: S.green, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  callButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  callText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  disclaimer: { textAlign: 'center', fontSize: 12, color: S.muted, marginTop: 24, marginHorizontal: 16 },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  modalClose: { position: 'absolute', top: 40, right: 20, zIndex: 10, padding: 8 },
  modalImage: { width: '95%', height: '80%' },
});