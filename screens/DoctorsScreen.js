import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, ActivityIndicator, SafeAreaView, RefreshControl, Platform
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
  muted: '#9CA3AF',
  border: '#E5E7EB',
  green: '#21A038',
};

function getImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${UPLOAD_URL}${path}`;
}

export default function DoctorsScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await apiClient.get('/doctors');
      setDoctors(res.data);
    } catch (e) {
      console.log('doctors error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  if (loading) {
    return <SafeAreaView style={styles.safe}><ActivityIndicator style={{ flex: 1 }} size="large" color={S.green} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={doctors}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={S.green} />}
        ListEmptyComponent={<Text style={styles.empty}>Пока нет врачей</Text>}
        renderItem={({ item }) => {
          const photoUri = getImageUrl(item.photoUrl);
          // Если это скорая помощь (нет имен) — показываем иконку
          const isSpecialty = !item.name || item.name.includes('Скорая') || item.name.includes('Терапевт');
          
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('DoctorDetail', { id: item.id, name: item.name })}
              activeOpacity={0.7}
            >
              <View style={styles.avatarWrap}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name={isSpecialty ? "medkit" : "person"} size={30} color={S.green} />
                  </View>
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.experienceRow}>
                  <Ionicons name="time-outline" size={14} color={S.secondary} />
                  <Text style={styles.experience}>Стаж: {item.experienceYears} лет</Text>
                </View>
              </View>

              <View style={styles.arrowWrap}>
                <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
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
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: S.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    ...Platform.select({ web: { cursor: 'pointer' } })
  },
  avatarWrap: { marginRight: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarPlaceholder: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: S.green + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: 16, fontWeight: '700', color: S.text },
  title: { fontSize: 13, color: S.secondary, marginTop: 2, marginBottom: 6 },
  experienceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  experience: { fontSize: 12, color: S.secondary, fontWeight: '500' },
  arrowWrap: { paddingLeft: 8 },
  empty: { textAlign: 'center', color: S.muted, marginTop: 40, fontStyle: 'italic' },
});