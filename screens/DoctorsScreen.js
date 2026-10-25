import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, ActivityIndicator, SafeAreaView, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '../api/client';
import { UPLOAD_URL } from '../api/config';
import { COLORS } from '../theme';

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
      console.log('👨‍⚕️ doctors from API:', res.data.length);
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
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator style={{ flex: 1 }} size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={doctors}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />
        }
        ListEmptyComponent={<Text style={styles.empty}>Пока нет врачей</Text>}
        renderItem={({ item }) => {
          const photoUri = getImageUrl(item.photoUrl);
          console.log('🖼 doctor:', item.name, '| photoUrl:', item.photoUrl, '| uri:', photoUri);

          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('DoctorDetail', { id: item.id, name: item.name })}
              activeOpacity={0.7}
            >
              <View style={styles.avatarWrap}>
               {photoUri ? (
  <Image
    source={{ uri: photoUri }}
    style={styles.avatar}
    onError={(e) => console.log('❌ avatar error:', photoUri, e.nativeEvent?.error)}
  />
) : (
  <View style={styles.avatarPlaceholder}>
    <Text style={styles.avatarText}>
      {item.name?.charAt(0).toUpperCase() || '?'}
    </Text>
  </View>
)}
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.experience}>Стаж: {item.experienceYears} лет</Text>

                <TouchableOpacity
                  style={styles.moreButton}
                  onPress={() => navigation.navigate('DoctorDetail', { id: item.id, name: item.name })}
                >
                  <Text style={styles.moreText}>Подробнее</Text>
                  <Ionicons name="chevron-forward" size={16} color="#0A84FF" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  avatarWrap: { marginRight: 14 },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  avatarPlaceholder: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#0A84FF',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#FFF', fontSize: 28, fontWeight: '700' },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  title: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  experience: { fontSize: 12, color: '#0A84FF', marginTop: 4, fontWeight: '600' },
  moreButton: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 8, alignSelf: 'flex-start', gap: 4,
  },
  moreText: { color: '#0A84FF', fontSize: 14, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#8E8E93', marginTop: 40, fontStyle: 'italic' },
});
